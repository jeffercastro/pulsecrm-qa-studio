/**
 * Self-Healing Auto-Patch CLI
 * ===========================
 * Reads `healing-reports/self-healing-report.json`, filters high-confidence
 * healed selectors, scans Page Objects (`tests/pages/*.ts`), generates a
 * unified PR-ready diff (`healing-reports/suggested-patch.diff`), and
 * optionally applies the patches in-place (`--write`).
 *
 * Usage:
 *   npm run heal:apply                 # Dry-run + generates suggested-patch.diff
 *   npm run heal:apply -- --write      # Applies patches to tests/pages/*.ts
 *   npm run heal:apply -- --min=85     # Custom confidence threshold (default 80)
 */
import * as fs from 'fs';
import * as path from 'path';
import type { HealingEvent } from './self-healing-engine.ts';

export interface SelectorReplacement {
  primarySelector: string;
  healedSelector: string;
  confidencePct: number;
  label: string;
}

export interface FilePatchPlan {
  filePath: string;
  relativePath: string;
  replacements: Array<{
    line: number;
    before: string;
    after: string;
    confidencePct: number;
    label: string;
  }>;
  updatedContent: string;
  unifiedDiff: string;
}

export function selectBestReplacements(
  events: HealingEvent[],
  minConfidence = 80
): SelectorReplacement[] {
  const bestByPrimary = new Map<string, SelectorReplacement>();
  for (const ev of events) {
    if (ev.confidencePct < minConfidence) continue;
    if (!ev.primarySelector || !ev.healedSelector || ev.primarySelector === ev.healedSelector) continue;
    const prev = bestByPrimary.get(ev.primarySelector);
    if (!prev || ev.confidencePct > prev.confidencePct) {
      bestByPrimary.set(ev.primarySelector, {
        primarySelector: ev.primarySelector,
        healedSelector: ev.healedSelector,
        confidencePct: ev.confidencePct,
        label: ev.label,
      });
    }
  }
  return Array.from(bestByPrimary.values());
}

export function applyReplacementsToSource(
  filePath: string,
  content: string,
  replacements: SelectorReplacement[],
  cwd = process.cwd()
): FilePatchPlan | null {
  const lines = content.split(/\r?\n/);
  const applied: FilePatchPlan['replacements'] = [];
  const nextLines = lines.map((line, idx) => {
    let updated = line;
    for (const r of replacements) {
      const singleQuoted = `'${r.primarySelector}'`;
      const doubleQuoted = `"${r.primarySelector}"`;
      if (updated.includes(singleQuoted)) {
        const next = updated.replaceAll(singleQuoted, `'${r.healedSelector}'`);
        if (next !== updated) {
          applied.push({
            line: idx + 1,
            before: updated,
            after: next,
            confidencePct: r.confidencePct,
            label: r.label,
          });
          updated = next;
        }
      } else if (updated.includes(doubleQuoted)) {
        const next = updated.replaceAll(doubleQuoted, `"${r.healedSelector}"`);
        if (next !== updated) {
          applied.push({
            line: idx + 1,
            before: updated,
            after: next,
            confidencePct: r.confidencePct,
            label: r.label,
          });
          updated = next;
        }
      }
    }
    return updated;
  });

  if (applied.length === 0) return null;

  const rel = path.relative(cwd, filePath).replace(/\\/g, '/');
  const diffLines = [
    `--- a/${rel}`,
    `+++ b/${rel}`,
    ...applied.flatMap((h) => [
      `@@ -${h.line},1 +${h.line},1 @@ # ${h.label} (${h.confidencePct}% confidence)`,
      `-${h.before}`,
      `+${h.after}`,
    ]),
  ];

  return {
    filePath,
    relativePath: rel,
    replacements: applied,
    updatedContent: nextLines.join('\n'),
    unifiedDiff: diffLines.join('\n'),
  };
}

export function runAutoPatchCli(argv = process.argv.slice(2)): {
  mode: 'dry-run' | 'write';
  minConfidence: number;
  plans: FilePatchPlan[];
  diffPath: string;
} {
  const writeMode = argv.includes('--write');
  const minArg = argv.find((a) => a.startsWith('--min='));
  const minConfidence = minArg ? Number(minArg.split('=')[1]) : 80;

  const reportPath = path.resolve(process.cwd(), 'healing-reports/self-healing-report.json');
  const pagesDir = path.resolve(process.cwd(), 'tests/pages');
  const diffPath = path.resolve(process.cwd(), 'healing-reports/suggested-patch.diff');

  if (!fs.existsSync(reportPath)) {
    throw new Error(`No healing report found at ${reportPath}. Run "npm run test:healing" first.`);
  }

  const events: HealingEvent[] = JSON.parse(fs.readFileSync(reportPath, 'utf-8'));
  const replacements = selectBestReplacements(events, minConfidence);
  const pageFiles = fs.existsSync(pagesDir)
    ? fs.readdirSync(pagesDir).filter((f) => f.endsWith('.ts')).map((f) => path.join(pagesDir, f))
    : [];

  const plans: FilePatchPlan[] = [];
  for (const fp of pageFiles) {
    const src = fs.readFileSync(fp, 'utf-8');
    const plan = applyReplacementsToSource(fp, src, replacements);
    if (plan) {
      plans.push(plan);
      if (writeMode) {
        fs.writeFileSync(fp, plan.updatedContent, 'utf-8');
      }
    }
  }

  const fullDiff = plans.map((p) => p.unifiedDiff).join('\n\n') + (plans.length ? '\n' : '');
  fs.mkdirSync(path.dirname(diffPath), { recursive: true });
  fs.writeFileSync(diffPath, fullDiff, 'utf-8');

  return { mode: writeMode ? 'write' : 'dry-run', minConfidence, plans, diffPath };
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('auto-patch.ts');
if (isDirectRun) {
  const result = runAutoPatchCli();
  const totalHunks = result.plans.reduce((s, p) => s + p.replacements.length, 0);
  console.log(`\n[SELF-HEALING AUTO-PATCH] Mode: ${result.mode.toUpperCase()} | Min Confidence: ${result.minConfidence}%`);
  console.log(`Files matched: ${result.plans.length} | Selectors patched: ${totalHunks}`);
  for (const p of result.plans) {
    console.log(`\n  ${p.relativePath} (${p.replacements.length} selectors):`);
    for (const h of p.replacements) {
      console.log(`    L${h.line} [${h.confidencePct}%] ${h.label}`);
    }
  }
  console.log(`\nUnified PR diff written to: ${result.diffPath}\n`);
}
