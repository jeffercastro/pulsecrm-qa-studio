import * as fs from 'fs';
import * as path from 'path';
import { test, expect } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';
import { LoginPage } from '../pages/login.page.ts';

interface A11yAuditPageResult {
  page: string;
  theme: string;
  unlabeledInputs: number;
  unnamedButtons: number;
  imagesWithoutAlt: number;
  horizontalOverflowPx: number;
  hasLangAttr: boolean;
  passed: boolean;
}

async function auditPageA11y(page: any, pageLabel: string, theme: string): Promise<A11yAuditPageResult> {
  const res = await page.evaluate(() => {
    const isVisible = (el: Element) => {
      const h = el as HTMLElement;
      const st = window.getComputedStyle(h);
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
      const r = h.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };

    const inputs = Array.from(document.querySelectorAll('input:not([type="hidden"]), select, textarea')).filter(isVisible);
    const unlabeledInputs = inputs.filter((el) => {
      const id = el.getAttribute('id');
      const hasForLabel = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
      const hasAria = Boolean(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby'));
      const hasParentLabel = Boolean(el.closest('label'));
      return !hasForLabel && !hasAria && !hasParentLabel;
    }).length;

    const buttons = Array.from(document.querySelectorAll('button')).filter(isVisible);
    const unnamedButtons = buttons.filter((btn) => {
      const text = (btn.textContent || '').trim();
      const aria = (btn.getAttribute('aria-label') || '').trim();
      return !text && !aria;
    }).length;

    const images = Array.from(document.querySelectorAll('img')).filter(isVisible);
    const imagesWithoutAlt = images.filter((img) => !(img.getAttribute('alt') || '').trim()).length;

    const horizontalOverflowPx = Math.max(
      0,
      Math.round(document.documentElement.scrollWidth - document.documentElement.clientWidth)
    );
    const hasLangAttr = Boolean((document.documentElement.getAttribute('lang') || '').trim());

    return { unlabeledInputs, unnamedButtons, imagesWithoutAlt, horizontalOverflowPx, hasLangAttr };
  });

  const passed =
    res.unlabeledInputs === 0 &&
    res.unnamedButtons === 0 &&
    res.imagesWithoutAlt === 0 &&
    res.horizontalOverflowPx === 0 &&
    res.hasLangAttr;

  return { page: pageLabel, theme, ...res, passed };
}

test.describe('PulseCRM — Visual Regression & Accessibility (a11y) Suite', () => {
  test('VIS-01: Capture Light, Dark, and Mobile visual evidence with zero horizontal overflow', async ({ page }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);
    const shotsDir = path.resolve(process.cwd(), 'qa-reports/visual-snapshots');
    fs.mkdirSync(shotsDir, { recursive: true });

    // 1. Desktop Dark & Light Login
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginPage.goto('v1');
    await page.click('[data-testid="theme-toggle-dark"]');
    await page.screenshot({ path: path.join(shotsDir, 'login-dark-desktop.png'), animations: 'disabled' });
    const darkOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(darkOverflow).toBeLessThanOrEqual(0);

    await page.click('[data-testid="theme-toggle-light"]');
    await page.screenshot({ path: path.join(shotsDir, 'login-light-desktop.png'), animations: 'disabled' });

    // 2. Mobile Login (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(mobileOverflow).toBeLessThanOrEqual(0);
    await page.screenshot({ path: path.join(shotsDir, 'login-light-mobile.png'), animations: 'disabled' });

    // 3. Desktop Dashboard Light & Dark
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);
    await page.screenshot({ path: path.join(shotsDir, 'dashboard-light-desktop.png'), animations: 'disabled' });

    await page.click('[data-testid="theme-toggle-dark"]');
    await page.screenshot({ path: path.join(shotsDir, 'dashboard-dark-desktop.png'), animations: 'disabled' });

    const dashOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(dashOverflow).toBeLessThanOrEqual(0);
  });

  test('A11Y-01: Automated WCAG landmarks, labels, alt-text, and keyboard navigation audit', async ({ page }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);
    const results: A11yAuditPageResult[] = [];

    await page.setViewportSize({ width: 1280, height: 800 });
    await loginPage.goto('v1');
    await page.click('[data-testid="theme-toggle-dark"]');
    results.push(await auditPageA11y(page, '/login', 'dark'));

    await page.click('[data-testid="theme-toggle-light"]');
    results.push(await auditPageA11y(page, '/login', 'light'));

    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);

    // Verify semantic landmarks
    await expect(page.locator('aside.sidebar')).toBeVisible();
    await expect(page.locator('nav[aria-label]')).toBeVisible();
    await expect(page.locator('main.main-area')).toBeVisible();

    results.push(await auditPageA11y(page, '/app (Clientes)', 'light'));

    await page.click('[data-testid="theme-toggle-dark"]');
    results.push(await auditPageA11y(page, '/app (Clientes)', 'dark'));

    // Verify keyboard Command Palette accessibility (Ctrl+K -> Escape)
    await page.keyboard.press('Control+k');
    await expect(page.locator('[data-testid="command-palette"]')).toHaveClass(/open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-testid="command-palette"]')).not.toHaveClass(/open/);

    // Persist a11y report for the Unified QA Dashboard
    const outDir = path.resolve(process.cwd(), 'qa-reports');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, 'a11y-report.json'),
      JSON.stringify({ timestamp: new Date().toISOString(), allPassed: results.every((r) => r.passed), results }, null, 2),
      'utf-8'
    );

    for (const r of results) {
      expect(r.unlabeledInputs, `${r.page} (${r.theme}) unlabeled inputs`).toBe(0);
      expect(r.unnamedButtons, `${r.page} (${r.theme}) unnamed buttons`).toBe(0);
      expect(r.imagesWithoutAlt, `${r.page} (${r.theme}) images without alt`).toBe(0);
      expect(r.horizontalOverflowPx, `${r.page} (${r.theme}) horizontal overflow`).toBe(0);
      expect(r.hasLangAttr).toBe(true);
    }
  });
});
