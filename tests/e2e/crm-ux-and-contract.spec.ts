import { test, expect } from '@playwright/test';
import { SelfHealingEngine } from '../../src/healing/self-healing-engine.ts';
import { LoginPage } from '../pages/login.page.ts';
import { CrmDashboardPage } from '../pages/crm.page.ts';

test.describe('PulseCRM — UX Enhancements (Theme, Ctrl+K, Kanban DnD, Analytics) & OpenAPI Contract', () => {
  test('UX-01: Light/Dark theme toggles cleanly and persists across page reloads', async ({ page }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);

    await loginPage.goto('v1');
    await page.click('[data-testid="theme-toggle-light"]');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Switch to dark mode and reload to verify localStorage persistence
    await page.click('[data-testid="theme-toggle-dark"]');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('UX-02: Command Palette (Ctrl+K), Kanban Drag & Drop, and Analytics charts', async ({ page }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);
    const crmPage = new CrmDashboardPage(page, healer);

    const uniqueEmail = `kanban.${Date.now()}@nortestudio.co`;

    await loginPage.goto('v1');
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);

    // 1. Open Command Palette with Ctrl+K and trigger "+ Nuevo Cliente"
    await page.keyboard.press('Control+k');
    await expect(page.locator('[data-testid="command-palette"]')).toHaveClass(/open/);
    await page.fill('[data-testid="command-palette-input"]', 'Nuevo Cliente');
    await page.keyboard.press('Enter');
    await expect(page.locator('#client-modal')).toHaveClass(/open/);

    await crmPage.fillAndSaveClient({
      name: 'Camila KanbanTest',
      email: uniqueEmail,
      phone: '+57 310 482 9104',
      company: 'Norte Studio',
      industry: 'Diseño',
      status: 'lead',
      dealValue: '42000',
    });

    // 2. Switch to Kanban via Ctrl+K and drag card from Lead -> VIP
    await page.keyboard.press('Control+k');
    await page.fill('[data-testid="command-palette-input"]', 'Pipeline Kanban');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="kanban-board"]')).toBeVisible();

    const leadCard = page.locator('[data-kanban-col="lead"] .kanban-card', { hasText: 'Camila KanbanTest' }).first();
    const vipCol = page.locator('[data-kanban-col="vip"]');
    await expect(leadCard).toBeVisible();
    await leadCard.dragTo(vipCol);

    await expect(vipCol).toContainText('Camila KanbanTest');

    // 3. Open Analytics view and verify all 4 charts render real data
    await page.click('[data-testid="vtab-analytics"]');
    await expect(page.locator('[data-testid="analytics-view"]')).toBeVisible();
    await expect(page.locator('[data-testid="chart-pipeline-stage"]')).toContainText('VIP');
    await expect(page.locator('[data-testid="chart-conversion-mix"]')).toContainText('conversión');
    await expect(page.locator('[data-testid="chart-top-accounts"]')).toContainText('Camila KanbanTest');
    await expect(page.locator('[data-testid="chart-by-industry"]')).toContainText('Diseño');

    // 4. Clean up created test client
    await page.click('#vtab-table');
    await crmPage.searchClients(uniqueEmail);
    const row = page.locator('#clients-tbody tr', { hasText: uniqueEmail }).first();
    await row.locator('button', { hasText: '🗑️' }).click();
    await expect(page.locator('#clients-tbody')).toContainText('No se encontraron clientes.');
  });

  test('UX-03: Edit client details and verify CSV export endpoint', async ({ page, request }, testInfo) => {
    const healer = new SelfHealingEngine(page, testInfo);
    const loginPage = new LoginPage(page, healer);
    const crmPage = new CrmDashboardPage(page, healer);

    const uniqueEmail = `edit.${Date.now()}@harborhealth.org`;

    await loginPage.goto('v1');
    await loginPage.login('admin@pulsecrm.io', 'Admin123!');
    await expect(page).toHaveURL(/\/app/);

    await crmPage.openNewClientModal();
    await crmPage.fillAndSaveClient({
      name: 'David EditTest',
      email: uniqueEmail,
      phone: '+57 311 222 3344',
      company: 'Harbor Health',
      industry: 'Salud',
      status: 'lead',
      dealValue: '15000',
    });

    // Edit client
    await crmPage.searchClients(uniqueEmail);
    const row = page.locator('#clients-tbody tr', { hasText: uniqueEmail }).first();
    await row.locator('button', { hasText: 'Editar' }).click();
    await expect(page.locator('#client-modal')).toHaveClass(/open/);
    await page.fill('[data-testid="client-company-input"]', 'Harbor Health Global');
    await page.fill('[data-testid="client-deal-input"]', '55000');
    await page.selectOption('[data-testid="client-status-select"]', 'active');
    await page.click('[data-testid="btn-save-client"]');

    await expect(row).toContainText('Harbor Health Global');
    await expect(row).toContainText('$55,000');
    await expect(row).toContainText('active');

    // Verify CSV export endpoint returns the updated client
    const token = await page.evaluate(() => localStorage.getItem('crm_token'));
    const csvResp = await request.get(`/api/clients/export.csv?search=${encodeURIComponent(uniqueEmail)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(csvResp.status()).toBe(200);
    const csvBody = await csvResp.text();
    expect(csvBody).toContain('David EditTest');
    expect(csvBody).toContain('Harbor Health Global');

    // Clean up
    await row.locator('button', { hasText: '🗑️' }).click();
    await expect(page.locator('#clients-tbody')).toContainText('No se encontraron clientes.');
  });

  test('API-01: OpenAPI 3.0.3 contract and authentication enforcement', async ({ request }) => {
    const specResp = await request.get('/openapi.json');
    expect(specResp.status()).toBe(200);
    const spec = await specResp.json();
    expect(spec.openapi).toMatch(/^3\.0\./);
    expect(spec.paths['/api/auth/login']).toBeDefined();
    expect(spec.paths['/api/clients']).toBeDefined();
    expect(spec.paths['/api/dashboard/stats']).toBeDefined();

    // Unauthenticated protected endpoint must return 401
    const unauthResp = await request.get('/api/clients');
    expect(unauthResp.status()).toBe(401);

    // Authenticated stats response matches contract fields
    const loginResp = await request.post('/api/auth/login', {
      data: { email: 'admin@pulsecrm.io', password: 'Admin123!' },
    });
    expect(loginResp.status()).toBe(200);
    const { token } = await loginResp.json();

    const statsResp = await request.get('/api/dashboard/stats', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(statsResp.status()).toBe(200);
    const stats = await statsResp.json();
    expect(typeof stats.totalClients).toBe('number');
    expect(typeof stats.activeAndVip).toBe('number');
    expect(typeof stats.totalPipelineUsd).toBe('number');
  });
});
