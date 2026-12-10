import * as fs from 'fs';
import * as path from 'path';
import { test, expect } from '@playwright/test';
import { diffOpenApiSpecs } from '../../src/qa/openapi-diff.ts';

test.describe('PulseCRM — API Fuzzing, Negative Security & OpenAPI Breaking-Change Diff', () => {
  test('SEC-01: Negative validation, malformed payloads, SQLi/XSS resilience, and error status codes', async ({
    request,
  }) => {
    // Authenticate
    const loginResp = await request.post('/api/auth/login', {
      data: { email: 'admin@pulsecrm.io', password: 'Admin123!' },
    });
    expect(loginResp.status()).toBe(200);
    const { token } = await loginResp.json();
    const authHeaders = { Authorization: `Bearer ${token}` };

    // 1. Malformed JSON -> 400
    const badJson = await request.post('/api/clients', {
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      data: Buffer.from('{broken_json::'),
    });
    expect(badJson.status()).toBe(400);

    // 2. Fuzz invalid client payloads -> 422
    const invalidPayloads = [
      { name: 'A', email: 'valid@test.co', company: 'Co', status: 'lead', dealValue: 100 },
      { name: 'Valid Name', email: 'not-an-email', company: 'Co', status: 'lead', dealValue: 100 },
      { name: 'Valid Name', email: 'valid@test.co', company: '', status: 'lead', dealValue: 100 },
      { name: 'Valid Name', email: 'valid@test.co', company: 'Co', status: 'super_admin', dealValue: 100 },
      { name: 'Valid Name', email: 'valid@test.co', company: 'Co', status: 'lead', dealValue: -500 },
    ];
    for (const payload of invalidPayloads) {
      const r = await request.post('/api/clients', { headers: authHeaders, data: payload });
      expect(r.status()).toBe(422);
    }

    // 3. Invalid IDs & non-existent resources -> 400 / 404
    expect((await request.get('/api/clients/not-a-number', { headers: authHeaders })).status()).toBe(400);
    expect((await request.get('/api/clients/9999999', { headers: authHeaders })).status()).toBe(404);

    // 4. SQLi search probe must NOT return 500 or bypass filtering
    const sqliResp = await request.get("/api/clients?search=' OR '1'='1' --", { headers: authHeaders });
    expect(sqliResp.status()).toBe(200);
    const sqliData = await sqliResp.json();
    expect(sqliData.items.length).toBe(0);

    // 5. Duplicate client email -> 409 Conflict
    const dupEmail = `fuzz.${Date.now()}@security.io`;
    const first = await request.post('/api/clients', {
      headers: authHeaders,
      data: { name: 'Fuzz User', email: dupEmail, company: 'SecLabs', status: 'lead', dealValue: 5000 },
    });
    expect(first.status()).toBe(201);
    const created = await first.json();

    const second = await request.post('/api/clients', {
      headers: authHeaders,
      data: { name: 'Fuzz Dup', email: dupEmail, company: 'SecLabs', status: 'lead', dealValue: 5000 },
    });
    expect(second.status()).toBe(409);

    // 6. Invalid image upload format -> 422
    const badImg = await request.post(`/api/clients/${created.id}/avatar`, {
      headers: authHeaders,
      data: { filename: 'exploit.svg', dataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' },
    });
    expect(badImg.status()).toBe(422);

    // 7. Invalid automation rule trigger/action -> 422
    const badRule = await request.post('/api/automations', {
      headers: authHeaders,
      data: { name: 'Bad Rule', triggerEvent: 'drop_table', conditionType: 'always', actionType: 'exec_shell' },
    });
    expect(badRule.status()).toBe(422);

    // Clean up
    expect((await request.delete(`/api/clients/${created.id}`, { headers: authHeaders })).status()).toBe(200);
  });

  test('CONTRACT-01: Live /openapi.json has zero breaking changes against baseline snapshot', async ({ request }) => {
    const resp = await request.get('/openapi.json');
    expect(resp.status()).toBe(200);
    const liveSpec = await resp.json();

    const baselinePath = path.resolve(process.cwd(), 'tests/contracts/openapi-baseline.json');
    if (!fs.existsSync(baselinePath)) {
      fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
      fs.writeFileSync(baselinePath, JSON.stringify(liveSpec, null, 2), 'utf-8');
    }

    const baselineSpec = JSON.parse(fs.readFileSync(baselinePath, 'utf-8'));
    const diff = diffOpenApiSpecs(baselineSpec, liveSpec);
    expect(diff.breakingChanges).toEqual([]);
  });
});
