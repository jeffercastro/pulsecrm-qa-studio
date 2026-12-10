/**
 * PulseCRM Relational SQLite Data Layer & Auth Security
 * ======================================================
 * Powered by Node 22 built-in SQLite (`node:sqlite` DatabaseSync) stored
 * at `data/pulsecrm.db` with foreign keys, cascade deletes, client avatars,
 * image/file attachments, sorting/pagination, and full audit logging.
 */
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  interpolateWorkflowTemplate,
  isValidTargetStatus,
  matchesAutomationCondition,
} from './workflows.ts';
import type {
  AutomationActionType,
  AutomationConditionType,
  AutomationRule,
  AutomationRun,
  AutomationTrigger,
} from './workflows.ts';

export type ClientStatus = 'lead' | 'active' | 'vip' | 'inactive';
export type NoteType = 'call' | 'email' | 'meeting' | 'note';

export interface ClientNote {
  id: number;
  clientId: number;
  type: NoteType;
  content: string;
  author: string;
  createdAt: string;
}

export interface ClientAttachment {
  id: number;
  clientId: number;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  uploadedBy: string;
  createdAt: string;
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  status: ClientStatus;
  dealValue: number;
  avatarUrl: string | null;
  notes: ClientNote[];
  attachments: ClientAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'agent';
  passwordHash: string;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  userEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  detail: string;
  createdAt: string;
}

const TOKEN_SECRET = process.env.CRM_TOKEN_SECRET || 'pulsecrm-local-dev-secret-2026';
const DB_FILE = path.resolve(process.cwd(), 'data/pulsecrm.db');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'data/uploads');
const revokedTokens = new Set<string>();

export function hashPassword(password: string): string {
  const salt = 'pulsecrm_static_salt_v1';
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

export function signToken(user: Pick<User, 'id' | 'email' | 'name' | 'role'>): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      iat: Date.now(),
      exp: Date.now() + 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): { sub: number; email: string; name: string; role: string } | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (sig !== expectedSig) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function revokeToken(token: string): void {
  if (token) revokedTokens.add(token);
}

class CRMDatabase {
  private db: DatabaseSync;

  constructor() {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    this.db = new DatabaseSync(DB_FILE);
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
    this.seedIfEmpty();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL DEFAULT 'agent',
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT DEFAULT '',
        company TEXT NOT NULL,
        industry TEXT DEFAULT 'Tecnología',
        status TEXT NOT NULL DEFAULT 'lead',
        deal_value REAL NOT NULL DEFAULT 0,
        avatar_url TEXT DEFAULT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS client_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id INTEGER NOT NULL,
        type TEXT NOT NULL DEFAULT 'note',
        content TEXT NOT NULL,
        author TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS client_attachments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_id INTEGER NOT NULL,
        filename TEXT NOT NULL,
        original_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        url TEXT NOT NULL,
        uploaded_by TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT NOT NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        detail TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS automation_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        trigger_event TEXT NOT NULL,
        condition_type TEXT NOT NULL,
        condition_value TEXT NOT NULL DEFAULT '',
        action_type TEXT NOT NULL,
        action_value TEXT NOT NULL DEFAULT '',
        enabled INTEGER NOT NULL DEFAULT 1,
        run_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS automation_runs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        rule_id INTEGER NOT NULL,
        rule_name TEXT NOT NULL,
        client_id INTEGER NOT NULL,
        client_name TEXT NOT NULL,
        trigger_event TEXT NOT NULL,
        action_summary TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
    this.seedDefaultAutomationsIfEmpty();
  }

  private seedDefaultAutomationsIfEmpty(): void {
    const row = this.db.prepare('SELECT COUNT(*) as cnt FROM automation_rules').get() as any;
    if (Number(row.cnt) > 0) return;
    const now = new Date().toISOString();
    const ins = this.db.prepare(`
      INSERT INTO automation_rules (name, trigger_event, condition_type, condition_value, action_type, action_value, enabled, run_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?)
    `);
    ins.run(
      'Auto-promoción VIP (Deal ≥ $60k)',
      'client_created',
      'deal_gte',
      '60000',
      'promote_vip_and_note',
      'Cuenta promovida automáticamente a VIP por valor de deal {{dealValue}} en {{company}}.',
      now
    );
    ins.run(
      'Onboarding automático al pasar a VIP',
      'client_updated',
      'status_eq',
      'vip',
      'add_note',
      'Flujo de bienvenida VIP activado automáticamente para {{name}} ({{company}}).',
      now
    );
  }

  private seedIfEmpty(): void {
    const countRow = this.db.prepare('SELECT COUNT(*) as cnt FROM users').get() as any;
    if (Number(countRow.cnt) > 0) return;

    const now = new Date().toISOString();
    const insUser = this.db.prepare(
      'INSERT INTO users (name, email, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    insUser.run('Jeffer Admin', 'admin@pulsecrm.io', 'admin', hashPassword('Admin123!'), now);
    insUser.run('Laura Sales', 'agent@pulsecrm.io', 'agent', hashPassword('Agent123!'), now);

    const insClient = this.db.prepare(`
      INSERT INTO clients (name, email, phone, company, industry, status, deal_value, avatar_url, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
    `);
    const seedClients = [
      ['Camila Rodríguez', 'camila@novatech.co', '+57 310 555 0101', 'NovaTech Solutions', 'Tecnología', 'vip', 48500],
      ['Andrés Morales', 'amorales@finanzasplus.com', '+57 315 555 0142', 'FinanzasPlus S.A.', 'Fintech', 'active', 22000],
      ['Sofía Martínez', 'sofia@healthbridge.io', '+57 300 555 0198', 'HealthBridge Labs', 'Salud', 'lead', 14500],
      ['Mateo Gómez', 'mgomez@logisticaandina.co', '+57 320 555 0177', 'Logística Andina', 'Logística', 'active', 31000],
      ['Valentina Cruz', 'vcruz@retailmax.com', '+57 311 555 0165', 'RetailMax Latam', 'Retail', 'inactive', 8500],
    ];
    for (const c of seedClients) {
      insClient.run(c[0], c[1], c[2], c[3], c[4], c[5], c[6], now, now);
    }

    const insNote = this.db.prepare(
      'INSERT INTO client_notes (client_id, type, content, author, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    insNote.run(1, 'meeting', 'Reunión de renovación anual aprobada para Q1.', 'Jeffer Admin', now);
    insNote.run(2, 'call', 'Solicitó cotización para 15 licencias adicionales.', 'Laura Sales', now);

    this.logAudit('system@pulsecrm.io', 'SEED_DB', 'system', '0', 'Base de datos SQLite inicializada con datos demo.');
  }

  reset(): void {
    this.db.exec(`
      DELETE FROM client_attachments;
      DELETE FROM client_notes;
      DELETE FROM clients;
      DELETE FROM audit_logs;
      DELETE FROM users;
      DELETE FROM sqlite_sequence;
    `);
    this.seedIfEmpty();
  }

  // ─── Users ────────────────────────────────────────────────────────────────

  findUserByEmail(email: string): User | undefined {
    const row = this.db
      .prepare('SELECT id, name, email, role, password_hash, created_at FROM users WHERE LOWER(email) = LOWER(?)')
      .get(email.trim()) as any;
    if (!row) return undefined;
    return {
      id: Number(row.id),
      name: String(row.name),
      email: String(row.email),
      role: row.role as 'admin' | 'agent',
      passwordHash: String(row.password_hash),
      createdAt: String(row.created_at),
    };
  }

  createUser(name: string, email: string, password: string): User {
    const norm = email.trim().toLowerCase();
    if (this.findUserByEmail(norm)) throw new Error('EMAIL_EXISTS');
    const now = new Date().toISOString();
    const res = this.db
      .prepare('INSERT INTO users (name, email, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(name.trim(), norm, 'agent', hashPassword(password), now);
    this.logAudit(norm, 'REGISTER', 'user', String(res.lastInsertRowid), `Nuevo agente registrado: ${name.trim()}`);
    return {
      id: Number(res.lastInsertRowid),
      name: name.trim(),
      email: norm,
      role: 'agent',
      passwordHash: hashPassword(password),
      createdAt: now,
    };
  }

  // ─── Hydration Helpers ────────────────────────────────────────────────────

  private hydrateClient(row: any): Client {
    const cid = Number(row.id);
    const notesRows = this.db
      .prepare('SELECT id, client_id, type, content, author, created_at FROM client_notes WHERE client_id = ? ORDER BY id DESC')
      .all(cid) as any[];
    const attRows = this.db
      .prepare(
        'SELECT id, client_id, filename, original_name, mime_type, size_bytes, url, uploaded_by, created_at FROM client_attachments WHERE client_id = ? ORDER BY id DESC'
      )
      .all(cid) as any[];

    return {
      id: cid,
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone || ''),
      company: String(row.company),
      industry: String(row.industry || 'Tecnología'),
      status: row.status as ClientStatus,
      dealValue: Number(row.deal_value),
      avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
      notes: notesRows.map((n) => ({
        id: Number(n.id),
        clientId: Number(n.client_id),
        type: n.type as NoteType,
        content: String(n.content),
        author: String(n.author),
        createdAt: String(n.created_at),
      })),
      attachments: attRows.map((a) => ({
        id: Number(a.id),
        clientId: Number(a.client_id),
        filename: String(a.filename),
        originalName: String(a.original_name),
        mimeType: String(a.mime_type),
        sizeBytes: Number(a.size_bytes),
        url: String(a.url),
        uploadedBy: String(a.uploaded_by),
        createdAt: String(a.created_at),
      })),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  // ─── Clients CRUD & Querying ──────────────────────────────────────────────

  listClients(
    filters: { search?: string; status?: string; industry?: string; sort?: string; page?: number; limit?: number } = {}
  ): { count: number; total: number; page: number; totalPages: number; items: Client[] } {
    const where: string[] = [];
    const params: any[] = [];

    if (filters.status && filters.status !== 'all') {
      where.push('status = ?');
      params.push(filters.status);
    }
    if (filters.industry && filters.industry !== 'all') {
      where.push('LOWER(industry) = LOWER(?)');
      params.push(filters.industry);
    }
    if (filters.search && filters.search.trim()) {
      const like = `%${filters.search.trim().toLowerCase()}%`;
      where.push('(LOWER(name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(company) LIKE ? OR LOWER(industry) LIKE ?)');
      params.push(like, like, like, like);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    let orderSql = 'ORDER BY id DESC';
    if (filters.sort === 'deal_desc') orderSql = 'ORDER BY deal_value DESC';
    else if (filters.sort === 'deal_asc') orderSql = 'ORDER BY deal_value ASC';
    else if (filters.sort === 'name_asc') orderSql = 'ORDER BY LOWER(name) ASC';

    const totalRow = this.db.prepare(`SELECT COUNT(*) as cnt FROM clients ${whereSql}`).get(...params) as any;
    const total = Number(totalRow.cnt);

    const limit = Math.max(1, Math.min(100, filters.limit || 50));
    const page = Math.max(1, filters.page || 1);
    const offset = (page - 1) * limit;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const rows = this.db
      .prepare(`SELECT * FROM clients ${whereSql} ${orderSql} LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as any[];

    const items = rows.map((r) => this.hydrateClient(r));
    return { count: items.length, total, page, totalPages, items };
  }

  getClient(id: number): Client | undefined {
    const row = this.db.prepare('SELECT * FROM clients WHERE id = ?').get(id) as any;
    return row ? this.hydrateClient(row) : undefined;
  }

  createClient(
    input: {
      name: string;
      email: string;
      phone: string;
      company: string;
      industry: string;
      status: ClientStatus;
      dealValue: number;
    },
    actorEmail = 'system@pulsecrm.io'
  ): Client {
    const normEmail = input.email.trim().toLowerCase();
    const exists = this.db.prepare('SELECT id FROM clients WHERE LOWER(email) = LOWER(?)').get(normEmail);
    if (exists) throw new Error('CLIENT_EMAIL_EXISTS');

    const now = new Date().toISOString();
    const res = this.db
      .prepare(
        `INSERT INTO clients (name, email, phone, company, industry, status, deal_value, avatar_url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
      )
      .run(
        input.name.trim(),
        normEmail,
        input.phone.trim(),
        input.company.trim(),
        input.industry.trim(),
        input.status,
        Number(input.dealValue),
        now,
        now
      );

    const newId = Number(res.lastInsertRowid);
    this.logAudit(actorEmail, 'CREATE_CLIENT', 'client', String(newId), `Cliente registrado: ${input.name.trim()} (${input.company.trim()})`);
    this.evaluateAutomations('client_created', newId, actorEmail);
    return this.getClient(newId)!;
  }

  updateClient(
    id: number,
    patch: Partial<{
      name: string;
      email: string;
      phone: string;
      company: string;
      industry: string;
      status: ClientStatus;
      dealValue: number;
    }>,
    actorEmail = 'system@pulsecrm.io'
  ): Client | null {
    const existing = this.getClient(id);
    if (!existing) return null;

    if (patch.email) {
      const normEmail = patch.email.trim().toLowerCase();
      const dup = this.db
        .prepare('SELECT id FROM clients WHERE LOWER(email) = LOWER(?) AND id != ?')
        .get(normEmail, id);
      if (dup) throw new Error('CLIENT_EMAIL_EXISTS');
    }

    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE clients
         SET name = ?, email = ?, phone = ?, company = ?, industry = ?, status = ?, deal_value = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        patch.name !== undefined ? patch.name.trim() : existing.name,
        patch.email !== undefined ? patch.email.trim().toLowerCase() : existing.email,
        patch.phone !== undefined ? patch.phone.trim() : existing.phone,
        patch.company !== undefined ? patch.company.trim() : existing.company,
        patch.industry !== undefined ? patch.industry.trim() : existing.industry,
        patch.status !== undefined ? patch.status : existing.status,
        patch.dealValue !== undefined ? Number(patch.dealValue) : existing.dealValue,
        now,
        id
      );

    this.logAudit(actorEmail, 'UPDATE_CLIENT', 'client', String(id), `Cliente actualizado: ${patch.name || existing.name} (estado=${patch.status || existing.status})`);
    this.evaluateAutomations('client_updated', id, actorEmail, existing.status);
    return this.getClient(id)!;
  }

  deleteClient(id: number, actorEmail = 'system@pulsecrm.io'): boolean {
    const existing = this.getClient(id);
    if (!existing) return false;
    this.db.prepare('DELETE FROM clients WHERE id = ?').run(id);
    this.logAudit(actorEmail, 'DELETE_CLIENT', 'client', String(id), `Cliente eliminado: ${existing.name}`);
    return true;
  }

  // ─── Avatars & Attachments ────────────────────────────────────────────────

  setClientAvatar(clientId: number, avatarUrl: string, actorEmail: string): Client | null {
    const existing = this.getClient(clientId);
    if (!existing) return null;
    this.db
      .prepare('UPDATE clients SET avatar_url = ?, updated_at = ? WHERE id = ?')
      .run(avatarUrl, new Date().toISOString(), clientId);
    this.logAudit(actorEmail, 'UPLOAD_AVATAR', 'client', String(clientId), `Avatar actualizado para ${existing.name}`);
    return this.getClient(clientId)!;
  }

  addAttachment(
    clientId: number,
    meta: { filename: string; originalName: string; mimeType: string; sizeBytes: number; url: string },
    actorEmail: string
  ): ClientAttachment | null {
    const existing = this.getClient(clientId);
    if (!existing) return null;
    const now = new Date().toISOString();
    const res = this.db
      .prepare(
        `INSERT INTO client_attachments (client_id, filename, original_name, mime_type, size_bytes, url, uploaded_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(clientId, meta.filename, meta.originalName, meta.mimeType, meta.sizeBytes, meta.url, actorEmail, now);

    this.logAudit(actorEmail, 'UPLOAD_ATTACHMENT', 'client', String(clientId), `Imagen adjuntada (${meta.originalName}) a ${existing.name}`);
    return {
      id: Number(res.lastInsertRowid),
      clientId,
      ...meta,
      uploadedBy: actorEmail,
      createdAt: now,
    };
  }

  // ─── Workflows / Automation Rules Engine ─────────────────────────────────

  private evaluateAutomations(
    triggerEvent: AutomationTrigger,
    clientId: number,
    actorEmail: string,
    previousStatus?: ClientStatus
  ): void {
    const rules = this.listAutomationRules().filter((r) => r.enabled && r.triggerEvent === triggerEvent);
    if (rules.length === 0) return;

    for (const rule of rules) {
      const client = this.getClient(clientId);
      if (!client) break;

      // For status_eq on client_updated, only trigger when the status actually transitioned to that value
      if (triggerEvent === 'client_updated' && rule.conditionType === 'status_eq' && previousStatus === client.status) {
        continue;
      }

      if (!matchesAutomationCondition(client, rule.conditionType, rule.conditionValue)) {
        continue;
      }

      const now = new Date().toISOString();
      let summary = '';

      if (rule.actionType === 'set_status') {
        const target = rule.actionValue.trim().toLowerCase();
        if (isValidTargetStatus(target) && client.status !== target) {
          this.db.prepare('UPDATE clients SET status = ?, updated_at = ? WHERE id = ?').run(target, now, clientId);
          summary = `Estado cambiado automáticamente a ${target.toUpperCase()}`;
        } else {
          continue;
        }
      } else if (rule.actionType === 'add_note') {
        const msg = interpolateWorkflowTemplate(rule.actionValue || 'Nota automática de flujo.', client);
        this.db
          .prepare('INSERT INTO client_notes (client_id, type, content, author, created_at) VALUES (?, ?, ?, ?, ?)')
          .run(clientId, 'note', msg, `Workflow · ${rule.name}`, now);
        summary = `Nota agregada: "${msg.slice(0, 72)}"`;
      } else if (rule.actionType === 'promote_vip_and_note') {
        this.db.prepare('UPDATE clients SET status = ?, updated_at = ? WHERE id = ?').run('vip', now, clientId);
        const updatedClient = { ...client, status: 'vip' as ClientStatus };
        const msg = interpolateWorkflowTemplate(
          rule.actionValue || 'Promovido automáticamente a VIP.',
          updatedClient
        );
        this.db
          .prepare('INSERT INTO client_notes (client_id, type, content, author, created_at) VALUES (?, ?, ?, ?, ?)')
          .run(clientId, 'note', msg, `Workflow · ${rule.name}`, now);
        summary = `Promovido a VIP + nota automática`;
      }

      this.db.prepare('UPDATE automation_rules SET run_count = run_count + 1 WHERE id = ?').run(rule.id);
      this.db
        .prepare(
          `INSERT INTO automation_runs (rule_id, rule_name, client_id, client_name, trigger_event, action_summary, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(rule.id, rule.name, clientId, client.name, triggerEvent, summary, now);
      this.logAudit(
        actorEmail,
        'AUTOMATION_RUN',
        'workflow',
        String(rule.id),
        `Regla "${rule.name}" ejecutada en ${client.name}: ${summary}`
      );
    }
  }

  listAutomationRules(): AutomationRule[] {
    const rows = this.db.prepare('SELECT * FROM automation_rules ORDER BY id DESC').all() as any[];
    return rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      triggerEvent: r.trigger_event as AutomationTrigger,
      conditionType: r.condition_type as AutomationConditionType,
      conditionValue: String(r.condition_value || ''),
      actionType: r.action_type as AutomationActionType,
      actionValue: String(r.action_value || ''),
      enabled: Boolean(r.enabled),
      runCount: Number(r.run_count || 0),
      createdAt: String(r.created_at),
    }));
  }

  createAutomationRule(
    input: {
      name: string;
      triggerEvent: AutomationTrigger;
      conditionType: AutomationConditionType;
      conditionValue: string;
      actionType: AutomationActionType;
      actionValue: string;
      enabled?: boolean;
    },
    actorEmail: string
  ): AutomationRule {
    const now = new Date().toISOString();
    const enabledInt = input.enabled === false ? 0 : 1;
    const res = this.db
      .prepare(
        `INSERT INTO automation_rules (name, trigger_event, condition_type, condition_value, action_type, action_value, enabled, run_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`
      )
      .run(
        input.name.trim(),
        input.triggerEvent,
        input.conditionType,
        String(input.conditionValue ?? '').trim(),
        input.actionType,
        String(input.actionValue ?? '').trim(),
        enabledInt,
        now
      );
    const id = Number(res.lastInsertRowid);
    this.logAudit(actorEmail, 'CREATE_AUTOMATION', 'workflow', String(id), `Regla creada: ${input.name.trim()}`);
    return this.listAutomationRules().find((r) => r.id === id)!;
  }

  updateAutomationRule(
    id: number,
    patch: Partial<{ enabled: boolean; name: string }>,
    actorEmail: string
  ): AutomationRule | null {
    const existing = this.listAutomationRules().find((r) => r.id === id);
    if (!existing) return null;
    const nextEnabled = patch.enabled !== undefined ? (patch.enabled ? 1 : 0) : existing.enabled ? 1 : 0;
    const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
    this.db.prepare('UPDATE automation_rules SET enabled = ?, name = ? WHERE id = ?').run(nextEnabled, nextName, id);
    this.logAudit(
      actorEmail,
      'UPDATE_AUTOMATION',
      'workflow',
      String(id),
      `Regla "${nextName}" ${nextEnabled ? 'activada' : 'pausada'}`
    );
    return this.listAutomationRules().find((r) => r.id === id) || null;
  }

  deleteAutomationRule(id: number, actorEmail: string): boolean {
    const existing = this.listAutomationRules().find((r) => r.id === id);
    if (!existing) return false;
    this.db.prepare('DELETE FROM automation_rules WHERE id = ?').run(id);
    this.logAudit(actorEmail, 'DELETE_AUTOMATION', 'workflow', String(id), `Regla eliminada: ${existing.name}`);
    return true;
  }

  listAutomationRuns(limit = 30): AutomationRun[] {
    const rows = this.db
      .prepare('SELECT * FROM automation_runs ORDER BY id DESC LIMIT ?')
      .all(limit) as any[];
    return rows.map((r) => ({
      id: Number(r.id),
      ruleId: Number(r.rule_id),
      ruleName: String(r.rule_name),
      clientId: Number(r.client_id),
      clientName: String(r.client_name),
      triggerEvent: r.trigger_event as AutomationTrigger,
      actionSummary: String(r.action_summary),
      createdAt: String(r.created_at),
    }));
  }

  // ─── Notes & Audit Trail ──────────────────────────────────────────────────

  addNote(clientId: number, type: NoteType, content: string, author: string, actorEmail: string): ClientNote | null {
    const existing = this.getClient(clientId);
    if (!existing) return null;
    const now = new Date().toISOString();
    const res = this.db
      .prepare('INSERT INTO client_notes (client_id, type, content, author, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(clientId, type, content.trim(), author, now);
    this.db.prepare('UPDATE clients SET updated_at = ? WHERE id = ?').run(now, clientId);
    this.logAudit(actorEmail, 'ADD_NOTE', 'client', String(clientId), `Nota (${type}) agregada a ${existing.name}`);
    return {
      id: Number(res.lastInsertRowid),
      clientId,
      type,
      content: content.trim(),
      author,
      createdAt: now,
    };
  }

  logAudit(userEmail: string, action: string, entityType: string, entityId: string, detail: string): void {
    this.db
      .prepare(
        'INSERT INTO audit_logs (user_email, action, entity_type, entity_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(userEmail, action, entityType, entityId, detail, new Date().toISOString());
  }

  listAuditLogs(limit = 40): AuditLog[] {
    const rows = this.db
      .prepare('SELECT id, user_email, action, entity_type, entity_id, detail, created_at FROM audit_logs ORDER BY id DESC LIMIT ?')
      .all(limit) as any[];
    return rows.map((r) => ({
      id: Number(r.id),
      userEmail: String(r.user_email),
      action: String(r.action),
      entityType: String(r.entity_type),
      entityId: String(r.entity_id),
      detail: String(r.detail),
      createdAt: String(r.created_at),
    }));
  }

  getStats() {
    const clients = this.db.prepare('SELECT status, industry, deal_value FROM clients').all() as any[];
    const totalClients = clients.length;
    const byStatus: Record<ClientStatus, number> = { lead: 0, active: 0, vip: 0, inactive: 0 };
    const byIndustry: Record<string, number> = {};
    let totalPipeline = 0;

    for (const c of clients) {
      const st = c.status as ClientStatus;
      byStatus[st] = (byStatus[st] || 0) + 1;
      byIndustry[c.industry] = (byIndustry[c.industry] || 0) + 1;
      totalPipeline += Number(c.deal_value || 0);
    }

    const attCountRow = this.db.prepare('SELECT COUNT(*) as cnt FROM client_attachments').get() as any;

    return {
      dbEngine: 'SQLite (node:sqlite)',
      totalClients,
      activeAndVip: byStatus.active + byStatus.vip,
      totalPipelineUsd: Number(totalPipeline.toFixed(2)),
      avgDealUsd: totalClients > 0 ? Number((totalPipeline / totalClients).toFixed(2)) : 0,
      totalAttachments: Number(attCountRow.cnt),
      byStatus,
      byIndustry,
    };
  }
}

export const crmStore = new CRMDatabase();
