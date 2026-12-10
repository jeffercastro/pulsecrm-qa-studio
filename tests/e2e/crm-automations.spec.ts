import { test, expect } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';
import { LoginPage } from '../pages/login.page.ts';
import { CrmDashboardPage } from '../pages/crm.page.ts';

test.describe('PulseCRM — Workflows & Automation Rules Engine', () => {
  test('AUTO-01: Create custom rule, trigger live VIP auto-promotion & note on high-value client, verify run log, and clean up', async ({
    page,
  }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);
    const crmPage = new CrmDashboardPage(page, healer);

    const uniqueEmail = `auto.${Date.now()}@solisenergy.io`;
    const customRuleName = `Alerta Energía ${Date.now()}`;

    await loginPage.goto('v1');
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);

    // 1. Open Automations Studio and verify seeded default rules
    await page.click('[data-testid="vtab-automations"]');
    await expect(page.locator('[data-testid="automations-view"]')).toBeVisible();
    await expect(page.locator('[data-testid="automation-rules-grid"]')).toContainText('Auto-promoción VIP');

    // 2. Create a custom automation rule for industry = Energía
    await page.click('[data-testid="btn-new-rule"]');
    await expect(page.locator('[data-testid="rule-modal"]')).toHaveClass(/open/);
    await page.fill('[data-testid="rule-name-input"]', customRuleName);
    await page.selectOption('[data-testid="rule-trigger-select"]', 'client_created');
    await page.selectOption('[data-testid="rule-cond-type"]', 'industry_eq');
    await page.fill('[data-testid="rule-cond-val"]', 'Energía');
    await page.selectOption('[data-testid="rule-action-type"]', 'add_note');
    await page.fill('[data-testid="rule-action-val"]', 'Especialista de Energía asignado a {{company}} ({{dealValue}}).');
    await page.click('[data-testid="btn-save-rule"]');

    const customCard = page.locator('.rule-card', { hasText: customRuleName }).first();
    await expect(customCard).toBeVisible();

    // 3. Register a high-value ($75,000) Energía client as "lead" -> should auto-promote to VIP + attach 2 automated notes!
    await page.click('#vtab-table');
    await crmPage.openNewClientModal();
    await crmPage.fillAndSaveClient({
      name: 'Tomás AutoWorkflow',
      email: uniqueEmail,
      phone: '+57 318 900 1122',
      company: 'Solis Energy',
      industry: 'Energía',
      status: 'lead',
      dealValue: '75000',
    });

    await crmPage.searchClients(uniqueEmail);
    const row = page.locator('#clients-tbody tr', { hasText: uniqueEmail }).first();
    await expect(row).toBeVisible();
    // Auto-promoted from lead -> vip!
    await expect(row).toContainText('vip');
    await expect(row).toContainText('Notas (2)');

    // Verify automated notes inside the detail drawer
    await row.locator('button', { hasText: 'Notas' }).click();
    await expect(page.locator('#notes-list')).toContainText('Especialista de Energía asignado a Solis Energy ($75,000).');
    await expect(page.locator('#notes-list')).toContainText('Cuenta promovida automáticamente a VIP');
    await page.click('#notes-modal button:has-text("Cerrar")');

    // 4. Verify live execution history in Automations Studio
    await page.click('[data-testid="vtab-automations"]');
    const runsTable = page.locator('[data-testid="automation-runs-tbody"]');
    await expect(runsTable).toContainText(customRuleName);
    await expect(runsTable).toContainText('Tomás AutoWorkflow');

    // 5. Toggle pause & delete custom rule + delete test client
    await customCard.locator('.switch-btn').click();
    await expect(customCard).toHaveClass(/paused/);
    await customCard.locator('button', { hasText: '🗑️' }).click();
    await expect(page.locator('[data-testid="automation-rules-grid"]')).not.toContainText(customRuleName);

    await page.click('#vtab-table');
    await row.locator('button', { hasText: '🗑️' }).click();
    await expect(page.locator('#clients-tbody')).toContainText('No se encontraron clientes.');
  });
});
