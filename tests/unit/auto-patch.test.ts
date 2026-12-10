import test from 'node:test';
import assert from 'node:assert/strict';
import { selectBestReplacements, applyReplacementsToSource } from '../../src/healing/auto-patch.ts';
import type { HealingEvent } from '../../src/healing/self-healing-engine.ts';

test('selectBestReplacements filters by minConfidence and keeps highest score per selector', () => {
  const events: HealingEvent[] = [
    {
      testTitle: 'T1',
      label: 'Login Email',
      primarySelector: '[data-testid="login-email-input"]',
      healedSelector: '[data-testid="input-user-email-v2"]',
      confidencePct: 88,
      matchedSignals: ['aria-label'],
      url: '/login',
      timestamp: '2026-12-09T00:00:00Z',
    },
    {
      testTitle: 'T2',
      label: 'Low confidence noise',
      primarySelector: '[data-testid="filter-status-select"]',
      healedSelector: '[data-testid="crm-status-select-v2"]',
      confidencePct: 62,
      matchedSignals: ['tag'],
      url: '/app',
      timestamp: '2026-12-09T00:00:00Z',
    },
  ];

  const selected = selectBestReplacements(events, 80);
  assert.equal(selected.length, 1);
  assert.equal(selected[0].healedSelector, '[data-testid="input-user-email-v2"]');
});

test('applyReplacementsToSource builds accurate unified diff and updated content', () => {
  const src = [
    "export class LoginPage {",
    "  async login() {",
    "    await this.healer.fill('[data-testid=\"login-email-input\"]', 'a@b.com', {});",
    "  }",
    "}",
  ].join('\n');

  const plan = applyReplacementsToSource(
    '/repo/tests/pages/login.page.ts',
    src,
    [
      {
        primarySelector: '[data-testid="login-email-input"]',
        healedSelector: '[data-testid="input-user-email-v2"]',
        confidencePct: 92,
        label: 'Login Email Input',
      },
    ],
    '/repo'
  );

  assert.ok(plan);
  assert.equal(plan.replacements.length, 1);
  assert.equal(plan.replacements[0].line, 3);
  assert.ok(plan.updatedContent.includes('[data-testid="input-user-email-v2"]'));
  assert.ok(plan.unifiedDiff.includes('--- a/tests/pages/login.page.ts'));
  assert.ok(plan.unifiedDiff.includes('+[data-testid') || plan.unifiedDiff.includes('[data-testid="input-user-email-v2"]'));
});
