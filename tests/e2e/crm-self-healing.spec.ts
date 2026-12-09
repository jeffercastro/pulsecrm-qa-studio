import * as fs from 'fs';
import * as path from 'path';
import { test, expect } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';
import { LoginPage } from '../pages/login.page.ts';
import { CrmDashboardPage } from '../pages/crm.page.ts';

/**
 * Self-Healing Locators Verification Suite (UI v2 Refactor)
 * ==========================================================
 * Runs the EXACT same Page Objects (built for v1 selectors) against `?ui_version=v2`,
 * where frontend developers renamed all `data-testid` and `#id` attributes.
 * Proves the Self-Healing Engine dynamically recovers every broken locator,
 * completes the full CRM E2E lifecycle, and generates `healing-reports/self-healing-report.html`.
 */
test.describe('PulseCRM — Self-Healing Locators Engine (Refactored UI v2)', () => {
  test('HEAL-01: Auto-heals all broken v1 selectors on refactored v2 UI and generates patch report', async ({
    page,
  }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo, { primaryTimeoutMs: 700, minConfidence: 55 });
    const loginPage = new LoginPage(page, healer);
    const crmPage = new CrmDashboardPage(page, healer);

    const uniqueEmail = `healed.${Date.now()}@autofix.io`;

    // 1. Login on UI v2 (all 3 login selectors are broken in v2!)
    await loginPage.goto('v2');
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app\?ui_version=v2/);

    // 2. Open New Client modal & create client (all 9 form/button selectors are broken in v2!)
    await crmPage.openNewClientModal();
    await crmPage.fillAndSaveClient({
      name: 'Diego SelfHealed',
      email: uniqueEmail,
      phone: '+57 319 555 4433',
      company: 'ResilientQA Labs',
      industry: 'QA Automation',
      status: 'active',
      dealValue: '28000',
    });

    // 3. Search & filter (both search & status select selectors are broken in v2!)
    await crmPage.searchClients('Diego SelfHealed');
    await crmPage.filterByStatus('active');
    const row = page.locator('#clients-tbody tr', { hasText: 'Diego SelfHealed' }).first();
    await expect(row).toBeVisible();
    await expect(row).toContainText('$28,000');

    // 4. Clean up created client & Logout (logout selector is broken in v2!)
    await row.locator('button', { hasText: '🗑️' }).click();
    await crmPage.logout();
    await expect(page).toHaveURL(/\/login\?ui_version=v2/);

    // Verify Self-Healing Engine actually healed the broken selectors and generated the HTML report
    const healedEvents = healer.getEvents();
    console.log(`[SELF-HEALING SUMMARY] Recovered ${healedEvents.length} broken selectors automatically!`);
    expect(healedEvents.length).toBeGreaterThanOrEqual(10);

    const reportPath = path.resolve(process.cwd(), 'healing-reports/self-healing-report.html');
    expect(fs.existsSync(reportPath)).toBe(true);
  });
});
