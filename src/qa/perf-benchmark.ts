/**
 * PulseCRM API Performance & Concurrency Benchmark Suite
 * ======================================================
 * Runs concurrent HTTP load tests against core PulseCRM endpoints, computes
 * p50 / p95 / p99 latencies, RPS, and error rates, asserts SLA budgets, and
 * writes JSON + HTML reports to `qa-reports/perf-report.{json,html}`.
 */
import * as fs from 'fs';
import * as path from 'path';
import { performance } from 'perf_hooks';
import { createCrmServer } from '../../app/server.ts';

export interface EndpointPerfMetric {
  endpoint: string;
  totalRequests: number;
  concurrency: number;
  errors: number;
  errorRatePct: number;
  rps: number;
  avgMs: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  maxMs: number;
  slaPassed: boolean;
}

export interface PerfReport {
  timestamp: string;
  slaBudget: { maxP95Ms: number; maxP99Ms: number; maxErrorRatePct: number };
  allPassed: boolean;
  endpoints: EndpointPerfMetric[];
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(2));
}

async function benchmarkEndpoint(
  baseUrl: string,
  endpoint: string,
  token: string,
  concurrency: number,
  requestsPerWorker: number,
  sla: { maxP95Ms: number; maxP99Ms: number; maxErrorRatePct: number }
): Promise<EndpointPerfMetric> {
  const latencies: number[] = [];
  let errors = 0;
  const startedAll = performance.now();

  const worker = async () => {
    for (let i = 0; i < requestsPerWorker; i++) {
      const t0 = performance.now();
      try {
        const resp = await fetch(`${baseUrl}${endpoint}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        await resp.arrayBuffer();
        if (!resp.ok) errors++;
      } catch {
        errors++;
      }
      latencies.push(performance.now() - t0);
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const elapsedSec = Math.max(0.001, (performance.now() - startedAll) / 1000);
  const sorted = [...latencies].sort((a, b) => a - b);
  const totalRequests = concurrency * requestsPerWorker;
  const avgMs = Number((sorted.reduce((a, b) => a + b, 0) / Math.max(1, sorted.length)).toFixed(2));
  const p50Ms = percentile(sorted, 50);
  const p95Ms = percentile(sorted, 95);
  const p99Ms = percentile(sorted, 99);
  const maxMs = Number((sorted[sorted.length - 1] || 0).toFixed(2));
  const errorRatePct = Number(((errors / totalRequests) * 100).toFixed(2));
  const rps = Number((totalRequests / elapsedSec).toFixed(1));
  const slaPassed = errorRatePct <= sla.maxErrorRatePct && p95Ms <= sla.maxP95Ms && p99Ms <= sla.maxP99Ms;

  return {
    endpoint,
    totalRequests,
    concurrency,
    errors,
    errorRatePct,
    rps,
    avgMs,
    p50Ms,
    p95Ms,
    p99Ms,
    maxMs,
    slaPassed,
  };
}

export async function runPerfBenchmark(): Promise<PerfReport> {
  const server = createCrmServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 4199;
  const baseUrl = `http://127.0.0.1:${port}`;

  const slaBudget = { maxP95Ms: 150, maxP99Ms: 300, maxErrorRatePct: 0 };

  try {
    const loginResp = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@pulsecrm.io', password: 'Admin123!' }),
    });
    const { token } = (await loginResp.json()) as { token: string };

    const targets = ['/api/clients', '/api/dashboard/stats', '/api/automations', '/openapi.json'];
    const endpoints: EndpointPerfMetric[] = [];
    for (const ep of targets) {
      endpoints.push(await benchmarkEndpoint(baseUrl, ep, token, 10, 15, slaBudget));
    }

    const report: PerfReport = {
      timestamp: new Date().toISOString(),
      slaBudget,
      allPassed: endpoints.every((e) => e.slaPassed),
      endpoints,
    };

    const outDir = path.resolve(process.cwd(), 'qa-reports');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'perf-report.json'), JSON.stringify(report, null, 2), 'utf-8');

    const rowsHtml = endpoints
      .map(
        (e) => `
      <tr>
        <td><code>${e.endpoint}</code></td>
        <td>${e.totalRequests} (${e.concurrency}x)</td>
        <td><strong>${e.rps} req/s</strong></td>
        <td>${e.p50Ms} ms</td>
        <td>${e.p95Ms} ms</td>
        <td>${e.p99Ms} ms</td>
        <td>${e.errorRatePct}%</td>
        <td><span class="pill ${e.slaPassed ? 'ok' : 'fail'}">${e.slaPassed ? 'SLA PASS' : 'SLA FAIL'}</span></td>
      </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>PulseCRM — API Performance & SLA Report</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #111113; color: #f4f4f5; max-width: 1100px; margin: 36px auto; padding: 0 20px; }
    h1 { margin: 0 0 6px; font-size: 24px; }
    p { color: #a1a1aa; margin: 0 0 24px; font-size: 13.5px; }
    table { width: 100%; border-collapse: collapse; background: #18181b; border: 1px solid #27272a; border-radius: 14px; overflow: hidden; font-size: 13px; }
    th, td { padding: 13px 14px; border-bottom: 1px solid #27272a; text-align: left; }
    th { color: #71717a; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
    code { font-family: ui-monospace, monospace; color: #818cf8; }
    .pill { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; }
    .ok { background: #132920; color: #34d399; }
    .fail { background: rgba(248,113,113,0.15); color: #f87171; }
  </style>
</head>
<body>
  <h1>PulseCRM — API Performance & Concurrency Report</h1>
  <p>SLA Budget: p95 ≤ ${slaBudget.maxP95Ms}ms · p99 ≤ ${slaBudget.maxP99Ms}ms · Error Rate = 0% · Generated ${report.timestamp}</p>
  <table>
    <thead>
      <tr><th>Endpoint</th><th>Requests</th><th>Throughput</th><th>p50</th><th>p95</th><th>p99</th><th>Errors</th><th>SLA</th></tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;
    fs.writeFileSync(path.join(outDir, 'perf-report.html'), html, 'utf-8');

    return report;
  } finally {
    server.close();
  }
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('perf-benchmark.ts');
if (isDirectRun) {
  runPerfBenchmark().then((report) => {
    console.log('\n[API PERFORMANCE BENCHMARK]');
    for (const ep of report.endpoints) {
      console.log(
        `  ${ep.slaPassed ? 'PASS' : 'FAIL'} ${ep.endpoint.padEnd(22)} | ${String(ep.rps).padStart(7)} req/s | p50=${ep.p50Ms}ms p95=${ep.p95Ms}ms p99=${ep.p99Ms}ms | err=${ep.errorRatePct}%`
      );
    }
    if (!report.allPassed) {
      console.error('\nSLA budget exceeded!');
      process.exit(1);
    }
    console.log('\nAll endpoints passed SLA budgets. Report written to qa-reports/perf-report.html\n');
  });
}
