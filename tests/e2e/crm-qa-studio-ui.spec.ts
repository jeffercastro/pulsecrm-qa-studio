import { test, expect } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';
import { LoginPage } from '../pages/login.page.ts';

test.describe('PulseCRM — Integrated Live QA Studio View', () => {
  test('QA-STUDIO-01: Open QA Studio in sidebar, run live API benchmark, verify reports & traversal guard', async ({
    page,
    request,
  }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);

    await loginPage.goto('v1');
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);

    // 1. Open QA Studio tab in sidebar
    await page.click('[data-testid="vtab-qa"]');
    await expect(page.locator('[data-testid="qa-studio-view"]')).toBeVisible();
    await expect(page.locator('[data-testid="qa-kpis-grid"]')).toContainText('Self-Healing');
    await expect(page.locator('[data-testid="qa-kpis-grid"]')).toContainText('Performance SLA');

    // 2. Run live API Performance Benchmark directly from UI button
    await page.click('[data-testid="btn-run-perf-live"]');
    await expect(page.locator('[data-testid="qa-perf-tbody"]')).toContainText('/api/clients', { timeout: 15000 });
    await expect(page.locator('[data-testid="qa-perf-tbody"]')).toContainText('PASS');

    // 3. Verify live static QA assets & path traversal protection
    const dashResp = await request.get('/qa-assets/index.html');
    expect(dashResp.status()).toBe(200);
    expect(await dashResp.text()).toContain('PulseCRM — Executive QA Dashboard');

    const traversalResp = await request.get('/qa-assets/..%2F..%2Fpackage.json');
    expect([403, 404]).toContain(traversalResp.status());
  });
});
