/**
 * Unified QA Pipeline Runner (`npm run qa:all`)
 * ==============================================
 * Cross-platform orchestrator that executes the full PulseCRM QA Automation
 * pipeline in order:
 *   1. Native Unit Tests (Self-Healing, Workflows, Auto-Patch, OpenAPI Diff)
 *   2. Full Playwright Suite (E2E, Media/SQLite, Workflows, Fuzz/Security,
 *      OpenAPI Breaking-Change Diff, Self-Healing v2, Visual, a11y, QA Studio)
 *   3. API Performance & Concurrency SLA Benchmark
 *   4. Self-Healing Auto-Patch CLI (dry-run PR diff)
 *   5. Unified Executive QA Dashboard (`qa-reports/index.html`)
 */
import { spawnSync } from 'child_process';

interface Stage {
  name: string;
  script: string;
  allowFailure?: boolean;
}

const stages: Stage[] = [
  { name: 'TypeScript Type Check', script: 'typecheck' },
  { name: 'Unit Tests', script: 'test:unit' },
  { name: 'Playwright Full QA Suite', script: 'test' },
  { name: 'API Performance & SLA Benchmark', script: 'test:perf' },
  { name: 'Self-Healing Auto-Patch PR Diff', script: 'heal:apply' },
  { name: 'Unified Executive QA Dashboard', script: 'qa:dashboard' },
];

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const results: Array<{ name: string; status: 'PASS' | 'FAIL'; ms: number }> = [];
let failed = false;

console.log('\n==============================================================');
console.log('  PulseCRM & Self-Healing QA Studio — Full QA Pipeline');
console.log('==============================================================\n');

for (const stage of stages) {
  const t0 = Date.now();
  console.log(`\n>>> [STAGE] ${stage.name} (npm run ${stage.script})`);
  const run = spawnSync(npmCmd, ['run', stage.script], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  const ms = Date.now() - t0;
  const ok = run.status === 0;
  results.push({ name: stage.name, status: ok ? 'PASS' : 'FAIL', ms });

  if (!ok && !stage.allowFailure) {
    failed = true;
    break;
  }
}

console.log('\n==============================================================');
console.log('  QA PIPELINE SUMMARY');
console.log('==============================================================');
for (const r of results) {
  console.log(`  [${r.status}] ${r.name.padEnd(36)} ${(r.ms / 1000).toFixed(2)}s`);
}
console.log('==============================================================\n');

if (failed) {
  process.exit(1);
}
