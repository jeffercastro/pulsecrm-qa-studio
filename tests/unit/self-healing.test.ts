import test from 'node:test';
import assert from 'node:assert/strict';
import {
  levenshteinDistance,
  stringSimilarity,
  scoreCandidate,
  findBestCandidate,
} from '../../src/healing/scoring.ts';
import type { DomCandidate } from '../../src/healing/scoring.ts';

test('levenshteinDistance computes exact edit distance', () => {
  assert.equal(levenshteinDistance('login-email', 'login-email'), 0);
  assert.equal(levenshteinDistance('kitten', 'sitting'), 3);
  assert.equal(stringSimilarity('Guardar Cliente', 'Guardar Cliente'), 1);
  assert.ok(stringSimilarity('login-email', 'user-email') > 0.4);
});

test('findBestCandidate selects the refactored button with high confidence', () => {
  const candidates: DomCandidate[] = [
    {
      tag: 'button',
      type: 'button',
      id: 'cancel-btn',
      name: '',
      dataTestId: 'cancel-modal',
      placeholder: '',
      ariaLabel: 'Cancelar',
      text: 'Cancelar',
      role: '',
      cssPath: '#cancel-btn',
    },
    {
      tag: 'button',
      type: 'submit',
      id: 'submit-customer-btn-v2',
      name: '',
      dataTestId: 'submit-customer-cta-v2',
      placeholder: '',
      ariaLabel: 'Guardar Cliente',
      text: 'Guardar Cliente',
      role: '',
      cssPath: '#submit-customer-btn-v2',
    },
  ];

  const match = findBestCandidate(
    {
      label: 'Save Client Button',
      tag: 'button',
      type: 'submit',
      text: 'Guardar Cliente',
      ariaLabel: 'Guardar Cliente',
      idHint: 'btn-save-client',
    },
    candidates,
    60
  );

  assert.ok(match);
  assert.equal(match.suggestedSelector, '[data-testid="submit-customer-cta-v2"]');
  assert.ok(match.score >= 85, `Expected high confidence >= 85, got ${match.score}`);
});

test('scoreCandidate rejects incompatible HTML tags', () => {
  const inputCandidate: DomCandidate = {
    tag: 'input',
    type: 'text',
    id: 'btn-save-client',
    name: 'save',
    dataTestId: 'btn-save-client',
    placeholder: '',
    ariaLabel: 'Guardar Cliente',
    text: '',
    role: '',
    cssPath: '#btn-save-client',
  };

  const scored = scoreCandidate(
    { label: 'Save Button', tag: 'button', text: 'Guardar Cliente' },
    inputCandidate
  );
  assert.equal(scored.score, 0);
});
