import { test, expect } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';
import { LoginPage } from '../pages/login.page.ts';
import { CrmDashboardPage } from '../pages/crm.page.ts';

test.describe('PulseCRM E2E — Standard UI v1 Full Lifecycle', () => {
  test('CRM-01: Login, Register Client, Search, Add Note, Delete & Logout (0 healing events)', async ({
    page,
  }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);
    const crmPage = new CrmDashboardPage(page, healer);

    const uniqueEmail = `elena.${Date.now()}@cloudcore.co`;

    // 1. Login
    await loginPage.goto('v1');
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);
    await expect(page.locator('[data-testid="header-user-name"]')).toContainText('Jeffer Admin');

    // 2. Register new client
    await crmPage.openNewClientModal();
    await crmPage.fillAndSaveClient({
      name: 'Elena Vargas',
      email: uniqueEmail,
      phone: '+57 312 555 8899',
      company: 'CloudCore S.A.S.',
      industry: 'Cloud',
      status: 'vip',
      dealValue: '35000',
    });

    // 3. Search and verify new client appears
    await crmPage.searchClients('Elena Vargas');
    const row = page.locator('#clients-tbody tr', { hasText: 'Elena Vargas' }).first();
    await expect(row).toBeVisible();
    await expect(row).toContainText('CloudCore S.A.S.');
    await expect(row).toContainText('$35,000');

    // 4. Add activity note to client
    await row.locator('button', { hasText: 'Notas' }).click();
    await page.fill('[data-testid="note-content-input"]', 'Demo técnica completada con éxito');
    await page.click('[data-testid="btn-add-note"]');
    await expect(page.locator('#notes-list')).toContainText('Demo técnica completada con éxito');
    await page.click('#notes-modal button:has-text("Cerrar")');

    // 5. Delete test client
    await row.locator('button', { hasText: '🗑️' }).click();
    await expect(page.locator('#clients-tbody')).toContainText('No se encontraron clientes.');

    // 6. Logout
    await crmPage.logout();
    await expect(page).toHaveURL(/\/login/);

    // On standard v1 UI, primary selectors work with 0 self-healing events
    expect(healer.getEvents().length).toBe(0);
  });
});
