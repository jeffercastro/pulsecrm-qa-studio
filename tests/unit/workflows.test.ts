import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesAutomationCondition, interpolateWorkflowTemplate } from '../../app/workflows.ts';

test('matchesAutomationCondition evaluates deal_gte, deal_lte, status_eq, industry_eq, and always', () => {
  const sample = { dealValue: 65000, status: 'lead' as const, industry: 'Fintech' };

  assert.equal(matchesAutomationCondition(sample, 'deal_gte', '60000'), true);
  assert.equal(matchesAutomationCondition(sample, 'deal_gte', '70000'), false);
  assert.equal(matchesAutomationCondition(sample, 'deal_lte', '65000'), true);
  assert.equal(matchesAutomationCondition(sample, 'deal_lte', '50000'), false);
  assert.equal(matchesAutomationCondition(sample, 'status_eq', 'LEAD'), true);
  assert.equal(matchesAutomationCondition(sample, 'status_eq', 'vip'), false);
  assert.equal(matchesAutomationCondition(sample, 'industry_eq', 'fintech'), true);
  assert.equal(matchesAutomationCondition(sample, 'industry_eq', 'Salud'), false);
  assert.equal(matchesAutomationCondition(sample, 'always', ''), true);
});

test('interpolateWorkflowTemplate replaces client tokens cleanly', () => {
  const rendered = interpolateWorkflowTemplate(
    'Bienvenido {{name}} de {{company}} ({{industry}}) · {{status}} · {{dealValue}}',
    {
      name: 'Camila Morales',
      company: 'Norte Studio',
      industry: 'Diseño',
      status: 'vip',
      dealValue: 75000,
    }
  );
  assert.equal(rendered, 'Bienvenido Camila Morales de Norte Studio (Diseño) · VIP · $75,000');
});
