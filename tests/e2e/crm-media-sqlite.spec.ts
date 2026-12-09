import { test, expect } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';
import { LoginPage } from '../pages/login.page.ts';
import { CrmDashboardPage } from '../pages/crm.page.ts';

// Minimal valid 1x1 emerald PNG binary buffer for real file upload testing
const SAMPLE_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

test.describe('PulseCRM v2 — SQLite Persistence, Image Uploads, Kanban & Audit Log', () => {
  test('MEDIA-01: Upload client avatar & gallery image, switch to Kanban, verify SQLite Audit Log', async ({
    page,
  }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);
    const crmPage = new CrmDashboardPage(page, healer);

    const uniqueEmail = `media.${Date.now()}@visualcrm.co`;

    // 1. Login & Create client
    await loginPage.goto('v1');
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);

    await crmPage.openNewClientModal();
    await crmPage.fillAndSaveClient({
      name: 'Lucía MediaTest',
      email: uniqueEmail,
      phone: '+57 301 555 2211',
      company: 'VisualCRM Studio',
      industry: 'Diseño',
      status: 'lead',
      dealValue: '19500',
    });

    // 2. Open Client Detail modal & upload Avatar + Gallery Attachment PNGs
    await crmPage.searchClients(uniqueEmail);
    const row = page.locator('#clients-tbody tr', { hasText: uniqueEmail }).first();
    await expect(row).toBeVisible();
    await row.locator('button', { hasText: 'Notas' }).click();
    await expect(page.locator('#notes-modal')).toHaveClass(/open/);

    await page.setInputFiles('[data-testid="avatar-file-input"]', {
      name: 'lucia-avatar.png',
      mimeType: 'image/png',
      buffer: SAMPLE_PNG_BUFFER,
    });
    await expect(page.locator('#detail-avatar-img')).toBeVisible();

    await page.setInputFiles('[data-testid="attachment-file-input"]', {
      name: 'contrato-firmado.png',
      mimeType: 'image/png',
      buffer: SAMPLE_PNG_BUFFER,
    });
    await expect(page.locator('[data-testid="attachments-gallery"] img').first()).toBeVisible();

    await page.click('#notes-modal button:has-text("Cerrar")');

    // Verify avatar image rendered in the client table row
    await expect(row.locator('img.avatar')).toBeVisible();

    // 3. Switch to Kanban Pipeline and verify client card exists
    await page.click('#vtab-kanban');
    await expect(page.locator('[data-testid="kanban-board"]')).toContainText('Lucía MediaTest');

    // 4. Switch to SQLite Audit Log and verify recorded events
    await page.click('#vtab-audit');
    const auditBody = page.locator('#audit-tbody');
    await expect(auditBody).toContainText('UPLOAD_ATTACHMENT');
    await expect(auditBody).toContainText('UPLOAD_AVATAR');
    await expect(auditBody).toContainText('CREATE_CLIENT');

    // 5. Clean up created test client
    await page.click('#vtab-table');
    await row.locator('button', { hasText: '🗑️' }).click();
    await expect(page.locator('#clients-tbody')).toContainText('No se encontraron clientes.');
  });
});
