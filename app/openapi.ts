/**
 * PulseCRM OpenAPI 3.0.3 Specification
 * =====================================
 * Enables full compatibility with OpenAPI contract, negative/fuzz,
 * performance, and breaking-change diff testing tools.
 */
export function buildOpenApiSpec(port: number) {
  return {
    openapi: '3.0.3',
    info: {
      title: 'PulseCRM Client Registration API',
      version: '1.0.0',
      description: 'Medium-complexity Client Registration CRM API with Auth, CRUD, Activity Notes, and Dashboard KPIs.',
    },
    servers: [{ url: `http://127.0.0.1:${port}` }],
    paths: {
      '/health': {
        get: {
          tags: ['crm-system'],
          summary: 'Health check',
          operationId: 'getHealth',
          responses: {
            '200': {
              description: 'Healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['status', 'app'],
                    properties: {
                      status: { type: 'string' },
                      app: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['crm-auth'],
          summary: 'Login with email and password',
          operationId: 'loginCrm',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', default: 'admin@pulsecrm.io' },
                    password: { type: 'string', minLength: 6, default: 'Admin123!' },
                  },
                },
              },
            },
          },
          responses: {
            '200': {
              description: 'Authenticated',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['token', 'user'],
                    properties: {
                      token: { type: 'string' },
                      user: { type: 'object' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['crm-auth'],
          summary: 'Get authenticated user profile',
          operationId: 'getCurrentUser',
          responses: {
            '200': {
              description: 'Current user',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['email', 'name', 'role'],
                    properties: {
                      email: { type: 'string' },
                      name: { type: 'string' },
                      role: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/dashboard/stats': {
        get: {
          tags: ['crm-dashboard'],
          summary: 'Get CRM KPIs and pipeline summary',
          operationId: 'getDashboardStats',
          responses: {
            '200': {
              description: 'CRM metrics',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['totalClients', 'totalPipelineUsd'],
                    properties: {
                      totalClients: { type: 'integer' },
                      activeAndVip: { type: 'integer' },
                      totalPipelineUsd: { type: 'number' },
                      avgDealUsd: { type: 'number' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/clients': {
        get: {
          tags: ['crm-clients'],
          summary: 'List and filter clients',
          operationId: 'listClients',
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'status', in: 'query', schema: { type: 'string' } },
          ],
          responses: {
            '200': {
              description: 'Client list',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['count', 'items'],
                    properties: {
                      count: { type: 'integer' },
                      items: { type: 'array', items: { type: 'object' } },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['crm-clients'],
          summary: 'Register a new client',
          operationId: 'createClient',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'company', 'status', 'dealValue'],
                  properties: {
                    name: { type: 'string', minLength: 2, default: 'Carlos QA' },
                    email: { type: 'string', default: 'carlos.qa@example.com' },
                    phone: { type: 'string', default: '+57 300 123 4567' },
                    company: { type: 'string', default: 'QA Corp' },
                    industry: { type: 'string', default: 'Tecnología' },
                    status: { type: 'string', enum: ['lead', 'active', 'vip', 'inactive'], default: 'lead' },
                    dealValue: { type: 'number', minimum: 0, default: 15000 },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'Created client',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['id', 'name', 'email', 'status'],
                    properties: {
                      id: { type: 'integer' },
                      name: { type: 'string' },
                      email: { type: 'string' },
                      status: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/automations': {
        get: {
          tags: ['crm-automations'],
          summary: 'List workflow automation rules and recent execution runs',
          operationId: 'listAutomations',
          responses: {
            '200': {
              description: 'Automation rules and run history',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['rules', 'runs'],
                    properties: {
                      rulesCount: { type: 'integer' },
                      runsCount: { type: 'integer' },
                      rules: { type: 'array', items: { type: 'object' } },
                      runs: { type: 'array', items: { type: 'object' } },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ['crm-automations'],
          summary: 'Create a new workflow automation rule',
          operationId: 'createAutomation',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'triggerEvent', 'conditionType', 'actionType'],
                  properties: {
                    name: { type: 'string' },
                    triggerEvent: { type: 'string', enum: ['client_created', 'client_updated'] },
                    conditionType: { type: 'string', enum: ['deal_gte', 'deal_lte', 'status_eq', 'industry_eq', 'always'] },
                    conditionValue: { type: 'string' },
                    actionType: { type: 'string', enum: ['set_status', 'add_note', 'promote_vip_and_note'] },
                    actionValue: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Created automation rule' },
          },
        },
      },
      '/api/qa/summary': {
        get: {
          tags: ['crm-qa-studio'],
          summary: 'Get live consolidated QA Studio summary (Self-Healing, Performance SLAs, a11y, Visual Snapshots)',
          operationId: 'getQaSummary',
          responses: {
            '200': {
              description: 'Consolidated QA metrics',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['healing', 'openapi', 'visualSnapshots'],
                    properties: {
                      healing: { type: 'object' },
                      perf: { type: 'object' },
                      a11y: { type: 'object' },
                      openapi: { type: 'object' },
                      visualSnapshots: { type: 'array', items: { type: 'object' } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/clients/{id}': {
        get: {
          tags: ['crm-clients'],
          summary: 'Get client by ID',
          operationId: 'getClientById',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            '200': {
              description: 'Client details',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['id', 'name', 'email'],
                    properties: {
                      id: { type: 'integer' },
                      name: { type: 'string' },
                      email: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}
