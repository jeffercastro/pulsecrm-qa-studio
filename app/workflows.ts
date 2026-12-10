/**
 * PulseCRM Workflows & Automation Rules Engine
 * ============================================
 * Pure, deterministic rule condition evaluator and template interpolator
 * used by the SQLite CRM store on `client_created` and `client_updated` events.
 */
import type { Client, ClientStatus } from './store.ts';

export type AutomationTrigger = 'client_created' | 'client_updated';
export type AutomationConditionType = 'deal_gte' | 'deal_lte' | 'status_eq' | 'industry_eq' | 'always';
export type AutomationActionType = 'set_status' | 'add_note' | 'promote_vip_and_note';

export interface AutomationRule {
  id: number;
  name: string;
  triggerEvent: AutomationTrigger;
  conditionType: AutomationConditionType;
  conditionValue: string;
  actionType: AutomationActionType;
  actionValue: string;
  enabled: boolean;
  runCount: number;
  createdAt: string;
}

export interface AutomationRun {
  id: number;
  ruleId: number;
  ruleName: string;
  clientId: number;
  clientName: string;
  triggerEvent: AutomationTrigger;
  actionSummary: string;
  createdAt: string;
}

export const VALID_TRIGGERS: AutomationTrigger[] = ['client_created', 'client_updated'];
export const VALID_CONDITIONS: AutomationConditionType[] = ['deal_gte', 'deal_lte', 'status_eq', 'industry_eq', 'always'];
export const VALID_ACTIONS: AutomationActionType[] = ['set_status', 'add_note', 'promote_vip_and_note'];

export function matchesAutomationCondition(
  client: Pick<Client, 'dealValue' | 'status' | 'industry'>,
  conditionType: AutomationConditionType,
  conditionValue: string
): boolean {
  switch (conditionType) {
    case 'always':
      return true;
    case 'deal_gte': {
      const threshold = Number(conditionValue);
      return Number.isFinite(threshold) && Number(client.dealValue) >= threshold;
    }
    case 'deal_lte': {
      const threshold = Number(conditionValue);
      return Number.isFinite(threshold) && Number(client.dealValue) <= threshold;
    }
    case 'status_eq':
      return client.status.toLowerCase() === conditionValue.trim().toLowerCase();
    case 'industry_eq':
      return (client.industry || '').trim().toLowerCase() === conditionValue.trim().toLowerCase();
    default:
      return false;
  }
}

export function interpolateWorkflowTemplate(
  template: string,
  client: Pick<Client, 'name' | 'company' | 'industry' | 'status' | 'dealValue'>
): string {
  const formattedDeal = '$' + Number(client.dealValue || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  return template
    .replace(/\{\{\s*name\s*\}\}/gi, client.name)
    .replace(/\{\{\s*company\s*\}\}/gi, client.company)
    .replace(/\{\{\s*industry\s*\}\}/gi, client.industry)
    .replace(/\{\{\s*status\s*\}\}/gi, client.status.toUpperCase())
    .replace(/\{\{\s*dealValue\s*\}\}/gi, formattedDeal);
}

export function isValidTargetStatus(val: string): val is ClientStatus {
  return ['lead', 'active', 'vip', 'inactive'].includes(val);
}
