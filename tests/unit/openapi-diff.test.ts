import test from 'node:test';
import assert from 'node:assert/strict';
import { diffOpenApiSpecs } from '../../src/qa/openapi-diff.ts';

test('diffOpenApiSpecs detects removed paths, new required request fields, and removed response fields', () => {
  const baseline = {
    paths: {
      '/api/clients': {
        get: {
          responses: {
            '200': {
              content: { 'application/json': { schema: { properties: { count: {}, items: {} } } } },
            },
          },
        },
        post: {
          requestBody: {
            content: { 'application/json': { schema: { required: ['name', 'email'] } } },
          },
        },
      },
      '/health': { get: {} },
    },
  };

  const broken = {
    paths: {
      '/api/clients': {
        get: {
          responses: {
            '200': {
              content: { 'application/json': { schema: { properties: { count: {} } } } },
            },
          },
        },
        post: {
          requestBody: {
            content: { 'application/json': { schema: { required: ['name', 'email', 'taxId'] } } },
          },
        },
      },
      '/api/new-feature': { get: {} },
    },
  };

  const diff = diffOpenApiSpecs(baseline, broken);
  assert.equal(diff.breakingChanges.length, 3);
  assert.ok(diff.breakingChanges.some((c) => c.includes('REMOVED_PATH: /health')));
  assert.ok(diff.breakingChanges.some((c) => c.includes('NEW_REQUIRED_REQUEST_FIELD')));
  assert.ok(diff.breakingChanges.some((c) => c.includes('REMOVED_RESPONSE_FIELD')));
  assert.deepEqual(diff.nonBreakingChanges, ['ADDED_PATH: /api/new-feature']);
});
