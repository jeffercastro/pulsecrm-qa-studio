/**
 * Self-Healing Locators Engine for Playwright
 * ============================================
 * Wraps Playwright actions (click, fill, selectOption, locator) so that when
 * a primary selector fails after a frontend refactor, the engine scans the
 * live DOM, ranks candidates via Levenshtein multi-attribute scoring, heals
 * the locator in real time, captures highlighted evidence, and generates an
 * interactive HTML patch report in `healing-reports/self-healing-report.html`.
 */
import * as fs from 'fs';
import * as path from 'path';
import { Locator, Page, TestInfo } from '@playwright/test';
import { findBestCandidate } from './scoring.ts';
import type { DomCandidate, ElementFingerprint } from './scoring.ts';

export interface HealingEvent {
  testTitle: string;
  label: string;
  primarySelector: string;
  healedSelector: string;
  confidencePct: number;
  matchedSignals: string[];
  url: string;
  timestamp: string;
  screenshotPath?: string;
}

const REPORT_DIR = path.resolve(process.cwd(), 'healing-reports');
const SHOTS_DIR = path.join(REPORT_DIR, 'screenshots');
const JSON_PATH = path.join(REPORT_DIR, 'self-healing-report.json');
const HTML_PATH = path.join(REPORT_DIR, 'self-healing-report.html');

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class SelfHealingEngine {
  private events: HealingEvent[] = [];
  private primaryTimeoutMs: number;
  private minConfidence: number;

  constructor(
    private page: Page,
    private testInfo?: TestInfo,
    options: { primaryTimeoutMs?: number; minConfidence?: number } = {}
  ) {
    this.primaryTimeoutMs = options.primaryTimeoutMs ?? 1200;
    this.minConfidence = options.minConfidence ?? 55;
  }

  /**
   * Scan all visible interactive elements in the live DOM.
   */
  private async scanDomCandidates(): Promise<DomCandidate[]> {
    return this.page.evaluate(() => {
      const nodes = Array.from(
        document.querySelectorAll('button, input, select, textarea, a, [role="button"], [role="textbox"]')
      );

      const isVisible = (el: Element): boolean => {
        const htmlEl = el as HTMLElement;
        const style = window.getComputedStyle(htmlEl);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
        const rect = htmlEl.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      };

      const buildCssPath = (el: Element): string => {
        if (el.id) return `#${el.id}`;
        const tag = el.tagName.toLowerCase();
        const testId = el.getAttribute('data-testid');
        if (testId) return `[data-testid="${testId}"]`;
        const name = el.getAttribute('name');
        if (name) return `${tag}[name="${name}"]`;
        return tag;
      };

      return nodes.filter(isVisible).map((el) => ({
        tag: el.tagName.toLowerCase(),
        type: (el.getAttribute('type') || '').toLowerCase(),
        id: el.id || '',
        name: el.getAttribute('name') || '',
        dataTestId: el.getAttribute('data-testid') || '',
        placeholder: el.getAttribute('placeholder') || '',
        ariaLabel: el.getAttribute('aria-label') || '',
        text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        role: el.getAttribute('role') || '',
        cssPath: buildCssPath(el),
      }));
    });
  }

  /**
   * Resolve a Locator using the primary selector first, falling back to
   * live DOM heuristic healing if the primary selector is missing/broken.
   */
  async resolve(primarySelector: string, fingerprint: ElementFingerprint): Promise<Locator> {
    const primary = this.page.locator(primarySelector).first();
    try {
      await primary.waitFor({ state: 'visible', timeout: this.primaryTimeoutMs });
      return primary;
    } catch {
      // Primary selector failed — initiate Self-Healing scan
      const candidates = await this.scanDomCandidates();
      const match = findBestCandidate(fingerprint, candidates, this.minConfidence);

      if (!match) {
        throw new Error(
          `[SELF-HEAL FAILED] Primary selector "${primarySelector}" (${fingerprint.label}) not found and no DOM candidate reached ${this.minConfidence}% confidence.`
        );
      }

      const healedLocator = this.page.locator(match.suggestedSelector).first();
      await healedLocator.waitFor({ state: 'visible', timeout: 3000 });

      // Highlight healed element briefly and capture evidence screenshot
      let relShot: string | undefined;
      try {
        fs.mkdirSync(SHOTS_DIR, { recursive: true });
        await healedLocator.evaluate((el) => {
          (el as HTMLElement).style.outline = '3px solid #a855f7';
          (el as HTMLElement).style.outlineOffset = '2px';
        });
        const shotFile = `healed-${Date.now()}-${this.events.length + 1}.png`;
        const fullShotPath = path.join(SHOTS_DIR, shotFile);
        await this.page.screenshot({ path: fullShotPath });
        relShot = `screenshots/${shotFile}`;
        if (this.testInfo) {
          await this.testInfo.attach(`SELF-HEALED: ${fingerprint.label}`, {
            path: fullShotPath,
            contentType: 'image/png',
          });
        }
      } catch {
        // Non-fatal if screenshot fails
      }

      const event: HealingEvent = {
        testTitle: this.testInfo?.title || 'E2E Test',
        label: fingerprint.label,
        primarySelector,
        healedSelector: match.suggestedSelector,
        confidencePct: match.score,
        matchedSignals: match.matchedSignals,
        url: this.page.url(),
        timestamp: new Date().toISOString(),
        screenshotPath: relShot,
      };

      this.events.push(event);
      console.warn(
        `[SELF-HEALED] ${fingerprint.label}: "${primarySelector}" -> "${match.suggestedSelector}" ` +
          `(confidence=${match.score}% | signals: ${match.matchedSignals.join(', ')})`
      );
      this.persistReport(event);
      return healedLocator;
    }
  }

  async fill(primarySelector: string, value: string, fingerprint: ElementFingerprint): Promise<void> {
    const loc = await this.resolve(primarySelector, fingerprint);
    await loc.fill(value);
  }

  async click(primarySelector: string, fingerprint: ElementFingerprint): Promise<void> {
    const loc = await this.resolve(primarySelector, fingerprint);
    await loc.click();
  }

  async selectOption(primarySelector: string, value: string, fingerprint: ElementFingerprint): Promise<void> {
    const loc = await this.resolve(primarySelector, fingerprint);
    await loc.selectOption(value);
  }

  getEvents(): HealingEvent[] {
    return [...this.events];
  }

  private persistReport(latestEvent: HealingEvent): void {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
    let all: HealingEvent[] = [];
    if (fs.existsSync(JSON_PATH)) {
      const stat = fs.statSync(JSON_PATH);
      if (Date.now() - stat.mtimeMs < 120_000) {
        try {
          all = JSON.parse(fs.readFileSync(JSON_PATH, 'utf-8'));
        } catch {
          all = [];
        }
      }
    }
    all.push(latestEvent);
    fs.writeFileSync(JSON_PATH, JSON.stringify(all, null, 2), 'utf-8');

    const rows = all
      .map(
        (e) => `
      <tr>
        <td><strong>${escapeHtml(e.label)}</strong><div class="sub">${escapeHtml(e.testTitle)}</div></td>
        <td><code class="old">${escapeHtml(e.primarySelector)}</code></td>
        <td><code class="new">${escapeHtml(e.healedSelector)}</code></td>
        <td><span class="badge">${e.confidencePct}%</span><div class="sub">${escapeHtml(e.matchedSignals.join(', '))}</div></td>
        <td>${
          e.screenshotPath
            ? `<button class="btn-shot" onclick="openShot('${escapeHtml(e.screenshotPath)}', '${escapeHtml(e.label)}: ${escapeHtml(e.primarySelector)} → ${escapeHtml(e.healedSelector)}')">🔍 Ver evidencia</button>`
            : '-'
        }</td>
      </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Self-Healing Locators — Patch Report</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #070b14; color: #e2e8f0; max-width: 1200px; margin: 32px auto; padding: 0 20px; }
    h1 { color: #c084fc; margin-bottom: 4px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin: 18px 0; }
    .kpi { background: #111827; border: 1px solid #1e293b; border-radius: 12px; padding: 16px; }
    .kpi small { color: #94a3b8; font-size: 11px; text-transform: uppercase; display: block; }
    .kpi strong { font-size: 24px; color: #fff; margin-top: 6px; display: block; }
    table { width: 100%; border-collapse: collapse; background: #111827; border: 1px solid #1e293b; border-radius: 14px; overflow: hidden; font-size: 13px; }
    th, td { padding: 12px 14px; border-bottom: 1px solid #1e293b; text-align: left; }
    th { background: #0f172a; color: #94a3b8; font-size: 11px; text-transform: uppercase; }
    code.old { color: #fda4af; background: rgba(244,63,94,0.14); padding: 3px 6px; border-radius: 6px; }
    code.new { color: #6ee7b7; background: rgba(16,185,129,0.14); padding: 3px 6px; border-radius: 6px; }
    .badge { background: rgba(168,85,247,0.2); color: #d8b4fe; border: 1px solid rgba(168,85,247,0.35); padding: 3px 9px; border-radius: 999px; font-weight: 700; font-size: 11px; }
    .sub { font-size: 11px; color: #64748b; margin-top: 4px; }
    .btn-shot { background: #1e293b; color: #38bdf8; border: 1px solid #334155; border-radius: 8px; padding: 5px 10px; font-size: 12px; cursor: pointer; font-weight: 600; }
    .modal-bg { display: none; position: fixed; inset: 0; background: rgba(2,6,23,0.85); z-index: 999; align-items: center; justify-content: center; padding: 20px; }
    .modal-bg.open { display: flex; }
    .modal-box { background: #111827; border: 1px solid #334155; border-radius: 16px; max-width: 920px; width: 100%; overflow: hidden; }
    .modal-hdr { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; background: #0f172a; border-bottom: 1px solid #1e293b; }
    .modal-close { background: #f43f5e; color: #fff; border: none; border-radius: 8px; padding: 6px 12px; font-weight: 700; cursor: pointer; }
    .modal-body { padding: 16px; text-align: center; background: #020617; max-height: 80vh; overflow: auto; }
    .modal-body img { max-width: 100%; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>🧬 Self-Healing Locators — Reporte de Parches Sugeridos</h1>
  <p style="color:#94a3b8">Localizadores rotos recuperados automáticamente en tiempo real mediante scoring heurístico del DOM.</p>
  <div class="kpis">
    <div class="kpi"><small>Selectores Auto-Reparados</small><strong style="color:#c084fc">${all.length}</strong></div>
    <div class="kpi"><small>Confianza Promedio</small><strong style="color:#34d399">${Math.round(all.reduce((s, e) => s + e.confidencePct, 0) / Math.max(1, all.length))}%</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Elemento</th>
        <th>Selector Roto (Original)</th>
        <th>Selector Sugerido (Auto-Reparado)</th>
        <th>Confianza & Señales</th>
        <th>Evidencia</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div id="shot-modal" class="modal-bg" onclick="if (event.target === this) closeShot()">
    <div class="modal-box">
      <div class="modal-hdr">
        <span id="modal-title" style="font-weight:600;font-size:14px">Evidencia</span>
        <button class="modal-close" onclick="closeShot()">✕ Cerrar</button>
      </div>
      <div class="modal-body"><img id="modal-img" src="" /></div>
    </div>
  </div>
  <script>
    function openShot(src, title) {
      document.getElementById('modal-img').src = src;
      document.getElementById('modal-title').textContent = title;
      document.getElementById('shot-modal').classList.add('open');
    }
    function closeShot() {
      document.getElementById('shot-modal').classList.remove('open');
      document.getElementById('modal-img').src = '';
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeShot(); });
  </script>
</body>
</html>`;
    fs.writeFileSync(HTML_PATH, html, 'utf-8');
  }
}
