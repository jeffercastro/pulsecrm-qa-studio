/**
 * PulseCRM HTTP Server (SQLite + Image Uploads + Audit Trail)
 * ============================================================
 * Serves the PulseCRM Web UI (/login, /app), REST API (/api/*),
 * uploaded client images (/uploads/*), live OpenAPI 3.0.3 spec (/openapi.json),
 * and /health endpoint.
 */
import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';
import * as crypto from 'crypto';
import {
  crmStore,
  hashPassword,
  revokeToken,
  signToken,
  verifyToken,
  UPLOADS_DIR,
} from './store.ts';
import type { ClientStatus, NoteType } from './store.ts';
import { VALID_ACTIONS, VALID_CONDITIONS, VALID_TRIGGERS } from './workflows.ts';
import { buildOpenApiSpec } from './openapi.ts';
import { renderAppPage, renderLoginPage } from './ui.ts';
import { runPerfBenchmark } from '../src/qa/perf-benchmark.ts';
import { runAutoPatchCli } from '../src/healing/auto-patch.ts';
import { buildQaDashboard } from '../src/qa/build-dashboard.ts';

const QA_REPORTS_DIR = path.resolve(process.cwd(), 'qa-reports');
const HEALING_REPORTS_DIR = path.resolve(process.cwd(), 'healing-reports');
const OPENAPI_BASELINE_PATH = path.resolve(process.cwd(), 'tests/contracts/openapi-baseline.json');

const STATIC_MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.diff': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
};

function serveSafeStaticFile(res: http.ServerResponse, baseDir: string, relUrlPath: string): void {
  const cleaned = decodeURIComponent(relUrlPath).replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, cleaned);
  if (!resolved.startsWith(baseDir + path.sep) && resolved !== baseDir) {
    return sendJson(res, 403, { error: 'Acceso denegado.' });
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    return sendJson(res, 404, { error: 'Reporte o archivo no encontrado.' });
  }
  const ext = path.extname(resolved).toLowerCase();
  res.writeHead(200, {
    'Content-Type': STATIC_MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(resolved).pipe(res);
}

function readJsonFileSafe<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function buildQaSummaryPayload() {
  const healingEvents = readJsonFileSafe<any[]>(path.join(HEALING_REPORTS_DIR, 'self-healing-report.json'), []);
  const perf = readJsonFileSafe<any>(path.join(QA_REPORTS_DIR, 'perf-report.json'), null);
  const a11y = readJsonFileSafe<any>(path.join(QA_REPORTS_DIR, 'a11y-report.json'), null);
  const openapi = readJsonFileSafe<any>(OPENAPI_BASELINE_PATH, null);
  const diffPath = path.join(HEALING_REPORTS_DIR, 'suggested-patch.diff');
  const patchDiff = fs.existsSync(diffPath) ? fs.readFileSync(diffPath, 'utf-8').trim() : '';

  const shotsDir = path.join(QA_REPORTS_DIR, 'visual-snapshots');
  const visualSnapshots = fs.existsSync(shotsDir)
    ? fs
        .readdirSync(shotsDir)
        .filter((f) => f.endsWith('.png'))
        .map((f) => ({ name: f.replace('.png', ''), url: `/qa-assets/visual-snapshots/${f}` }))
    : [];

  const avgConfidence = healingEvents.length
    ? Math.round(healingEvents.reduce((s, e) => s + Number(e.confidencePct || 0), 0) / healingEvents.length)
    : 0;

  return {
    generatedAt: new Date().toISOString(),
    healing: {
      count: healingEvents.length,
      avgConfidence,
      events: healingEvents.slice(0, 20),
      patchDiff,
      reportUrl: fs.existsSync(path.join(HEALING_REPORTS_DIR, 'self-healing-report.html'))
        ? '/healing-assets/self-healing-report.html'
        : null,
    },
    perf,
    a11y,
    openapi: {
      version: openapi?.openapi || '3.0.3',
      pathCount: openapi?.paths ? Object.keys(openapi.paths).length : 0,
      hasBaseline: Boolean(openapi),
    },
    visualSnapshots,
    dashboardUrl: fs.existsSync(path.join(QA_REPORTS_DIR, 'index.html')) ? '/qa-assets/index.html' : null,
  };
}

const PORT = Number(process.env.CRM_PORT) || 4100;
const HOST = process.env.CRM_HOST || '127.0.0.1';
const VALID_STATUSES: ClientStatus[] = ['lead', 'active', 'vip', 'inactive'];
const VALID_NOTE_TYPES: NoteType[] = ['call', 'email', 'meeting', 'note'];
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

function sendJson(res: http.ServerResponse, status: number, body: any): void {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(body));
}

function sendHtml(res: http.ServerResponse, status: number, html: string): void {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

function readJsonBody(req: http.IncomingMessage, maxBytes = 4 * 1024 * 1024): Promise<any> {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf-8');
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
  });
}

function getBearerToken(req: http.IncomingMessage): string {
  const auth = req.headers['authorization'] || '';
  if (!auth.startsWith('Bearer ')) return '';
  return auth.slice('Bearer '.length).trim();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseAndSaveImageUpload(dataUrl: string, originalName = 'image.png'): {
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
} {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl.trim());
  if (!match) {
    throw new Error('INVALID_IMAGE_FORMAT');
  }
  const mimeType = match[1];
  const ext = ALLOWED_MIME_EXT[mimeType];
  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
  if (buffer.length === 0) throw new Error('EMPTY_IMAGE');
  if (buffer.length > MAX_UPLOAD_BYTES) throw new Error('IMAGE_TOO_LARGE');

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const safeBase = crypto.randomBytes(8).toString('hex');
  const filename = `${Date.now()}-${safeBase}${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);

  return {
    filename,
    originalName: path.basename(originalName || filename),
    mimeType,
    sizeBytes: buffer.length,
    url: `/uploads/${filename}`,
  };
}

export function createCrmServer(): http.Server {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    const pathname = url.pathname;
    const method = (req.method || 'GET').toUpperCase();
    const uiVersion = url.searchParams.get('ui_version') === 'v2' ? 'v2' : 'v1';

    if (method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      });
      return res.end();
    }

    // ─── Public Routes & Static Uploads ─────────────────────────────────────
    if (method === 'GET' && pathname === '/health') {
      return sendJson(res, 200, { status: 'ok', app: 'PulseCRM', db: 'sqlite', version: '2.0.0' });
    }
    if (method === 'GET' && pathname === '/openapi.json') {
      return sendJson(res, 200, buildOpenApiSpec(PORT));
    }
    if (method === 'GET' && (pathname === '/' || pathname === '/login')) {
      return sendHtml(res, 200, renderLoginPage(uiVersion));
    }
    if (method === 'GET' && pathname === '/app') {
      return sendHtml(res, 200, renderAppPage(uiVersion));
    }
    if (method === 'GET' && pathname.startsWith('/uploads/')) {
      const requested = path.basename(pathname.slice('/uploads/'.length));
      const fullPath = path.join(UPLOADS_DIR, requested);
      if (!fs.existsSync(fullPath)) {
        return sendJson(res, 404, { error: 'Archivo no encontrado.' });
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': EXT_TO_MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=3600',
      });
      return fs.createReadStream(fullPath).pipe(res);
    }
    if (method === 'GET' && pathname.startsWith('/qa-assets/')) {
      return serveSafeStaticFile(res, QA_REPORTS_DIR, pathname.slice('/qa-assets/'.length));
    }
    if (method === 'GET' && pathname.startsWith('/healing-assets/')) {
      return serveSafeStaticFile(res, HEALING_REPORTS_DIR, pathname.slice('/healing-assets/'.length));
    }

    // ─── Auth API ───────────────────────────────────────────────────────────
    if (method === 'POST' && pathname === '/api/auth/register') {
      let body: any;
      try { body = await readJsonBody(req); } catch { return sendJson(res, 400, { error: 'JSON inválido' }); }
      if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
        return sendJson(res, 422, { error: 'El nombre debe tener al menos 2 caracteres.' });
      }
      if (!body.email || typeof body.email !== 'string' || !isValidEmail(body.email)) {
        return sendJson(res, 422, { error: 'Correo electrónico inválido.' });
      }
      if (!body.password || typeof body.password !== 'string' || body.password.length < 6) {
        return sendJson(res, 422, { error: 'La contraseña debe tener al menos 6 caracteres.' });
      }
      try {
        const user = crmStore.createUser(body.name, body.email, body.password);
        const token = signToken(user);
        return sendJson(res, 201, {
          token,
          user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
      } catch (e: any) {
        if (e.message === 'EMAIL_EXISTS') return sendJson(res, 409, { error: 'El correo ya está registrado.' });
        return sendJson(res, 500, { error: 'Error creando usuario.' });
      }
    }

    if (method === 'POST' && pathname === '/api/auth/login') {
      let body: any;
      try { body = await readJsonBody(req); } catch { return sendJson(res, 400, { error: 'JSON inválido' }); }
      if (!body.email || typeof body.email !== 'string' || !body.password || typeof body.password !== 'string') {
        return sendJson(res, 422, { error: 'Correo y contraseña requeridos.' });
      }
      const user = crmStore.findUserByEmail(body.email);
      if (!user || user.passwordHash !== hashPassword(body.password)) {
        return sendJson(res, 401, { error: 'Correo o contraseña incorrectos.' });
      }
      const token = signToken(user);
      crmStore.logAudit(user.email, 'LOGIN', 'user', String(user.id), 'Inicio de sesión exitoso');
      return sendJson(res, 200, {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    }

    if (method === 'POST' && pathname === '/api/auth/logout') {
      revokeToken(getBearerToken(req));
      return sendJson(res, 200, { status: 'logged_out' });
    }

    // ─── Protected API Guard ────────────────────────────────────────────────
    const session = verifyToken(getBearerToken(req));
    if (!session) {
      return sendJson(res, 401, { error: 'No autorizado. Se requiere Bearer token válido.' });
    }

    if (method === 'GET' && pathname === '/api/auth/me') {
      return sendJson(res, 200, { id: session.sub, name: session.name, email: session.email, role: session.role });
    }

    if (method === 'GET' && pathname === '/api/dashboard/stats') {
      return sendJson(res, 200, crmStore.getStats());
    }

    if (method === 'GET' && pathname === '/api/audit-logs') {
      const limit = Number(url.searchParams.get('limit')) || 40;
      const items = crmStore.listAuditLogs(Math.min(100, Math.max(1, limit)));
      return sendJson(res, 200, { count: items.length, items });
    }

    // ─── Integrated QA Studio API ───────────────────────────────────────────
    if (method === 'GET' && pathname === '/api/qa/summary') {
      return sendJson(res, 200, buildQaSummaryPayload());
    }

    if (method === 'POST' && pathname === '/api/qa/run-perf') {
      try {
        const perfReport = await runPerfBenchmark();
        buildQaDashboard();
        crmStore.logAudit(
          session.email,
          'QA_PERF_RUN',
          'qa',
          'perf',
          `Benchmark API ejecutado: ${perfReport.allPassed ? 'SLA PASS' : 'SLA FAIL'} (${perfReport.endpoints.length} endpoints)`
        );
        return sendJson(res, 200, { status: 'ok', perf: perfReport, summary: buildQaSummaryPayload() });
      } catch (e: any) {
        return sendJson(res, 500, { error: e?.message || 'Error ejecutando benchmark de performance.' });
      }
    }

    if (method === 'POST' && pathname === '/api/qa/run-autopatch') {
      try {
        const result = runAutoPatchCli(['--min=80']);
        buildQaDashboard();
        const patchedCount = result.plans.reduce((s, p) => s + p.replacements.length, 0);
        crmStore.logAudit(
          session.email,
          'QA_AUTOPATCH_DRYRUN',
          'qa',
          'healing',
          `Auto-Patch CLI (dry-run): ${patchedCount} selectores sugeridos en ${result.plans.length} archivos`
        );
        return sendJson(res, 200, {
          status: 'ok',
          filesMatched: result.plans.length,
          selectorsPatched: patchedCount,
          summary: buildQaSummaryPayload(),
        });
      } catch (e: any) {
        return sendJson(res, 400, { error: e?.message || 'No se encontró reporte de Self-Healing.' });
      }
    }

    // ─── Workflows / Automation Rules API ───────────────────────────────────
    if (method === 'GET' && pathname === '/api/automations') {
      const rules = crmStore.listAutomationRules();
      const runs = crmStore.listAutomationRuns(30);
      return sendJson(res, 200, { rulesCount: rules.length, runsCount: runs.length, rules, runs });
    }

    if (method === 'POST' && pathname === '/api/automations') {
      let body: any;
      try { body = await readJsonBody(req); } catch { return sendJson(res, 400, { error: 'JSON inválido' }); }
      if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
        return sendJson(res, 422, { error: 'El nombre de la regla es obligatorio (mín. 2 caracteres).' });
      }
      if (!VALID_TRIGGERS.includes(body.triggerEvent)) {
        return sendJson(res, 422, { error: `triggerEvent inválido. Usa: ${VALID_TRIGGERS.join(', ')}` });
      }
      if (!VALID_CONDITIONS.includes(body.conditionType)) {
        return sendJson(res, 422, { error: `conditionType inválido. Usa: ${VALID_CONDITIONS.join(', ')}` });
      }
      if (!VALID_ACTIONS.includes(body.actionType)) {
        return sendJson(res, 422, { error: `actionType inválido. Usa: ${VALID_ACTIONS.join(', ')}` });
      }
      const created = crmStore.createAutomationRule(
        {
          name: body.name,
          triggerEvent: body.triggerEvent,
          conditionType: body.conditionType,
          conditionValue: String(body.conditionValue ?? ''),
          actionType: body.actionType,
          actionValue: String(body.actionValue ?? ''),
          enabled: body.enabled !== false,
        },
        session.email
      );
      return sendJson(res, 201, created);
    }

    const autoMatch = pathname.match(/^\/api\/automations\/([^/]+)$/);
    if (autoMatch) {
      const id = Number(autoMatch[1]);
      if (!Number.isInteger(id) || id <= 0) return sendJson(res, 400, { error: 'ID de regla inválido.' });
      if (method === 'PUT') {
        let body: any;
        try { body = await readJsonBody(req); } catch { return sendJson(res, 400, { error: 'JSON inválido' }); }
        const updated = crmStore.updateAutomationRule(id, body, session.email);
        if (!updated) return sendJson(res, 404, { error: 'Regla no encontrada.' });
        return sendJson(res, 200, updated);
      }
      if (method === 'DELETE') {
        const ok = crmStore.deleteAutomationRule(id, session.email);
        if (!ok) return sendJson(res, 404, { error: 'Regla no encontrada.' });
        return sendJson(res, 200, { status: 'deleted', id });
      }
    }

    // ─── Export CSV ─────────────────────────────────────────────────────────
    if (method === 'GET' && pathname === '/api/clients/export.csv') {
      const { items } = crmStore.listClients({
        search: url.searchParams.get('search') || undefined,
        status: url.searchParams.get('status') || undefined,
        sort: url.searchParams.get('sort') || undefined,
        limit: 100,
      });
      const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [
        ['ID', 'Nombre', 'Correo', 'Telefono', 'Empresa', 'Sector', 'Estado', 'Valor_Deal_USD', 'Notas', 'Adjuntos'].join(','),
        ...items.map((c) =>
          [c.id, esc(c.name), esc(c.email), esc(c.phone), esc(c.company), esc(c.industry), c.status, c.dealValue, c.notes.length, c.attachments.length].join(',')
        ),
      ];
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="pulsecrm-clientes.csv"',
      });
      return res.end('\uFEFF' + lines.join('\n'));
    }

    // ─── Clients CRUD ───────────────────────────────────────────────────────
    if (method === 'GET' && pathname === '/api/clients') {
      const result = crmStore.listClients({
        search: url.searchParams.get('search') || undefined,
        status: url.searchParams.get('status') || undefined,
        industry: url.searchParams.get('industry') || undefined,
        sort: url.searchParams.get('sort') || undefined,
        page: Number(url.searchParams.get('page')) || 1,
        limit: Number(url.searchParams.get('limit')) || 50,
      });
      return sendJson(res, 200, result);
    }

    if (method === 'POST' && pathname === '/api/clients') {
      let body: any;
      try { body = await readJsonBody(req); } catch { return sendJson(res, 400, { error: 'JSON inválido' }); }
      if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
        return sendJson(res, 422, { error: 'El nombre del cliente es obligatorio (mín. 2 caracteres).' });
      }
      if (!body.email || typeof body.email !== 'string' || !isValidEmail(body.email)) {
        return sendJson(res, 422, { error: 'Correo electrónico de cliente inválido.' });
      }
      if (!body.company || typeof body.company !== 'string' || body.company.trim().length < 2) {
        return sendJson(res, 422, { error: 'La empresa es obligatoria.' });
      }
      if (!VALID_STATUSES.includes(body.status)) {
        return sendJson(res, 422, { error: `Estado inválido. Usa: ${VALID_STATUSES.join(', ')}` });
      }
      if (typeof body.dealValue !== 'number' || Number.isNaN(body.dealValue) || body.dealValue < 0) {
        return sendJson(res, 422, { error: 'dealValue debe ser un número mayor o igual a 0.' });
      }
      try {
        const created = crmStore.createClient(
          {
            name: body.name,
            email: body.email,
            phone: typeof body.phone === 'string' ? body.phone : '',
            company: body.company,
            industry: typeof body.industry === 'string' && body.industry.trim() ? body.industry : 'Tecnología',
            status: body.status,
            dealValue: body.dealValue,
          },
          session.email
        );
        return sendJson(res, 201, created);
      } catch (e: any) {
        if (e.message === 'CLIENT_EMAIL_EXISTS') {
          return sendJson(res, 409, { error: 'Ya existe un cliente registrado con ese correo.' });
        }
        return sendJson(res, 500, { error: 'Error creando cliente.' });
      }
    }

    // ─── Client Avatar Upload ───────────────────────────────────────────────
    const avatarMatch = pathname.match(/^\/api\/clients\/([^/]+)\/avatar$/);
    if (method === 'POST' && avatarMatch) {
      const id = Number(avatarMatch[1]);
      if (!Number.isInteger(id) || id <= 0) return sendJson(res, 400, { error: 'ID inválido.' });
      let body: any;
      try {
        body = await readJsonBody(req);
      } catch (e: any) {
        return sendJson(res, e.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { error: 'Payload inválido o demasiado grande.' });
      }
      if (!body.dataUrl || typeof body.dataUrl !== 'string') {
        return sendJson(res, 422, { error: 'dataUrl de imagen requerido (PNG, JPEG o WebP).' });
      }
      try {
        const saved = parseAndSaveImageUpload(body.dataUrl, body.filename);
        const updated = crmStore.setClientAvatar(id, saved.url, session.email);
        if (!updated) return sendJson(res, 404, { error: 'Cliente no encontrado.' });
        return sendJson(res, 200, { avatarUrl: saved.url, client: updated });
      } catch (e: any) {
        if (e.message === 'IMAGE_TOO_LARGE') return sendJson(res, 413, { error: 'La imagen supera el límite de 2 MB.' });
        return sendJson(res, 422, { error: 'Formato de imagen no válido. Solo PNG, JPEG o WebP.' });
      }
    }

    // ─── Client Attachment Image Upload ─────────────────────────────────────
    const attMatch = pathname.match(/^\/api\/clients\/([^/]+)\/attachments$/);
    if (method === 'POST' && attMatch) {
      const id = Number(attMatch[1]);
      if (!Number.isInteger(id) || id <= 0) return sendJson(res, 400, { error: 'ID inválido.' });
      let body: any;
      try {
        body = await readJsonBody(req);
      } catch (e: any) {
        return sendJson(res, e.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { error: 'Payload inválido o demasiado grande.' });
      }
      if (!body.dataUrl || typeof body.dataUrl !== 'string') {
        return sendJson(res, 422, { error: 'dataUrl de imagen requerido (PNG, JPEG o WebP).' });
      }
      try {
        const saved = parseAndSaveImageUpload(body.dataUrl, body.filename);
        const att = crmStore.addAttachment(id, saved, session.email);
        if (!att) return sendJson(res, 404, { error: 'Cliente no encontrado.' });
        return sendJson(res, 201, att);
      } catch (e: any) {
        if (e.message === 'IMAGE_TOO_LARGE') return sendJson(res, 413, { error: 'La imagen supera el límite de 2 MB.' });
        return sendJson(res, 422, { error: 'Formato de imagen no válido. Solo PNG, JPEG o WebP.' });
      }
    }

    // ─── Client Notes ───────────────────────────────────────────────────────
    const notesMatch = pathname.match(/^\/api\/clients\/([^/]+)\/notes$/);
    if (method === 'POST' && notesMatch) {
      const id = Number(notesMatch[1]);
      if (!Number.isInteger(id) || id <= 0) return sendJson(res, 400, { error: 'ID de cliente inválido.' });
      let body: any;
      try { body = await readJsonBody(req); } catch { return sendJson(res, 400, { error: 'JSON inválido' }); }
      const noteType: NoteType = VALID_NOTE_TYPES.includes(body.type) ? body.type : 'note';
      if (!body.content || typeof body.content !== 'string' || !body.content.trim()) {
        return sendJson(res, 422, { error: 'El contenido de la nota es obligatorio.' });
      }
      const note = crmStore.addNote(id, noteType, body.content, session.name, session.email);
      if (!note) return sendJson(res, 404, { error: 'Cliente no encontrado.' });
      return sendJson(res, 201, note);
    }

    // ─── Single Client GET / PUT / DELETE ───────────────────────────────────
    const clientMatch = pathname.match(/^\/api\/clients\/([^/]+)$/);
    if (clientMatch) {
      const id = Number(clientMatch[1]);
      if (!Number.isInteger(id) || id <= 0) return sendJson(res, 400, { error: 'ID de cliente inválido.' });

      if (method === 'GET') {
        const client = crmStore.getClient(id);
        if (!client) return sendJson(res, 404, { error: 'Cliente no encontrado.' });
        return sendJson(res, 200, client);
      }
      if (method === 'PUT') {
        let body: any;
        try { body = await readJsonBody(req); } catch { return sendJson(res, 400, { error: 'JSON inválido' }); }
        if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
          return sendJson(res, 422, { error: 'Estado inválido.' });
        }
        if (body.dealValue !== undefined && (typeof body.dealValue !== 'number' || body.dealValue < 0)) {
          return sendJson(res, 422, { error: 'dealValue debe ser >= 0.' });
        }
        try {
          const updated = crmStore.updateClient(id, body, session.email);
          if (!updated) return sendJson(res, 404, { error: 'Cliente no encontrado.' });
          return sendJson(res, 200, updated);
        } catch (e: any) {
          if (e.message === 'CLIENT_EMAIL_EXISTS') return sendJson(res, 409, { error: 'Correo duplicado.' });
          return sendJson(res, 500, { error: 'Error actualizando cliente.' });
        }
      }
      if (method === 'DELETE') {
        const ok = crmStore.deleteClient(id, session.email);
        if (!ok) return sendJson(res, 404, { error: 'Cliente no encontrado.' });
        return sendJson(res, 200, { status: 'deleted', id });
      }
    }

    if (method === 'POST' && pathname === '/api/test/reset') {
      crmStore.reset();
      return sendJson(res, 200, { status: 'reset_ok' });
    }

    return sendJson(res, 404, { error: 'Ruta no encontrada.' });
  });
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('server.ts');
if (isDirectRun) {
  const server = createCrmServer();
  server.listen(PORT, HOST, () => {
    console.log(`PulseCRM v2 (SQLite) running at http://${HOST}:${PORT}/login`);
    console.log(`OpenAPI 3.0 spec:               http://${HOST}:${PORT}/openapi.json`);
  });
}
