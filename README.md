# PulseCRM & Self-Healing QA Studio

[![QA Automation Pipeline](https://github.com/jeffercastro/pulsecrm-qa-studio/actions/workflows/qa-pipeline.yml/badge.svg)](https://github.com/jeffercastro/pulsecrm-qa-studio/actions/workflows/qa-pipeline.yml)
![Node.js 22](https://img.shields.io/badge/Node.js-22%20(Native%20TS%20%2B%20SQLite)-339933?logo=node.js&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E%20%2B%20Self--Healing-2EAD33?logo=playwright&logoColor=white)
![OpenAPI 3.0.3](https://img.shields.io/badge/OpenAPI-3.0.3%20Contract-6BA539?logo=openapiinitiative&logoColor=white)
![Docker Ready](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)

Full-stack **Client Registration CRM** (SQLite persistence, Light/Dark Design System transferred from Figma, Kanban Drag & Drop, `Ctrl+K` Command Palette, SVG Analytics, Workflows & Automation Rules Engine, and OpenAPI 3.0.3) paired with an enterprise-grade **QA Automation Studio** (Self-Healing Locators Engine, Auto-Patch PR Diff CLI, API Fuzzing & Breaking-Change Diff, Concurrency SLA Benchmarks, Visual Regression, Accessibility Audit, and an in-app Live QA Studio).

---

## Visual Preview (Light & Dark Modes)

| Client Command Dashboard (Light) | Client Command Dashboard (Dark) |
| :---: | :---: |
| ![PulseCRM Dashboard Light](docs/screenshots/dashboard-light.png) | ![PulseCRM Dashboard Dark](docs/screenshots/dashboard-dark.png) |

| Workflows & Automation Rules Engine | Integrated Live QA Studio |
| :---: | :---: |
| ![PulseCRM Automations Studio](docs/screenshots/automations-dark.png) | ![PulseCRM QA Studio](docs/screenshots/qa-studio-light.png) |

<details>
<summary>View Editorial Login Screen (Light Mode)</summary>

![PulseCRM Login Light](docs/screenshots/login-light.png)

</details>

---

## Architecture

```mermaid
flowchart LR
  subgraph UI["PulseCRM Web UI (app/ui.ts)"]
    Login["Login / Register\n(Light & Dark)"]
    CRM["Clients Table + Kanban DnD\n+ Ctrl+K + SVG Analytics"]
    AutoUI["Automations Studio\n(Visual Rule Builder)"]
    QAUI["Live QA Studio\n(SLA, a11y, Diff, Gallery)"]
  end

  subgraph Backend["Node 22 HTTP + SQLite (app/)"]
    Server["server.ts\nREST API + Static QA Assets"]
    Store["store.ts\nnode:sqlite (pulsecrm.db)"]
    Engine["workflows.ts\nTriggers & Template Engine"]
    OAS["openapi.ts\nLive OpenAPI 3.0.3"]
  end

  subgraph QA["QA Automation Suite (src/ & tests/)"]
    PW["Playwright 13 E2E Specs\n(v1, v2 Self-Healing, Fuzz, a11y, Visual)"]
    Heal["Self-Healing Engine\n+ Auto-Patch CLI (PR Diff)"]
    Perf["Concurrency SLA Benchmark\n(p50 / p95 / p99 / RPS)"]
    Dash["Executive QA Dashboard\n(qa-reports/index.html)"]
  end

  UI <--> Server
  Server <--> Store
  Store --> Engine
  Server --> OAS
  PW --> Server
  PW --> Heal
  Perf --> Server
  Heal --> Dash
  Perf --> Dash
  PW --> Dash
```

---

## Key Capabilities

### Full-Stack PulseCRM (`app/`)
- **Design System (Figma → Code):** Warm Paper Light Mode & Warm Charcoal Dark Mode with `localStorage` persistence and GPU-accelerated micro-animations (`prefers-reduced-motion` aware).
- **Auth & Security:** `scrypt` password hashing, signed HMAC-SHA256 Bearer tokens, token revocation on logout, and parameterized SQLite queries.
- **Client Operations:** Full CRUD (`/api/clients`), live search, status/sort filters, CSV export, avatar & attachment uploads (`/uploads/*`), and right-hand slide-over detail/notes drawer.
- **Interactive Views:**
  - **Pipeline Kanban:** Native HTML5 Drag & Drop across `Lead → Active → VIP → Inactive`.
  - **Command Palette (`Ctrl+K`):** Keyboard-first search across clients, views, actions, and theme switching.
  - **Analytics:** Theme-aware SVG charts (Pipeline by stage, Conversion Donut, Top Accounts, Industry breakdown).
  - **Workflows & Automation Rules Engine (`/api/automations`):** SQLite-backed trigger/condition/action rules (`client_created`, `client_updated`, `deal_gte`, `industry_eq`, `promote_vip_and_note`, `add_note` with `{{name}}` / `{{company}}` / `{{dealValue}}` interpolation) + live execution history.
  - **Integrated Live QA Studio:** Run live API benchmarks, regenerate Auto-Patch diffs, inspect a11y/Visual Regression evidence, and open HTML reports directly from the sidebar.
- **UI Refactor Simulation (`?ui_version=v2`):** Renames all `#id` and `data-testid` attributes on the fly to benchmark Self-Healing locator recovery.

### QA Automation & SDET Framework (`src/` & `tests/`)
| Pillar | Command | What It Verifies |
| :--- | :--- | :--- |
| **Native Unit Tests** | `npm run test:unit` | Levenshtein DOM scoring, Workflows condition/template evaluator, Auto-Patch diff planner, OpenAPI breaking-change detector (**8 tests**). |
| **E2E + Media + Workflows** | `npm test` | Full v1 lifecycle, SQLite avatar/gallery uploads, Kanban DnD, `Ctrl+K`, theme persistence, live workflow auto-promotion, and live QA Studio (**13 Playwright tests**). |
| **Self-Healing Locators** | `npm run test:healing` | Recovers **15 refactored v2 selectors** automatically with visual highlights and generates `healing-reports/self-healing-report.html`. |
| **Auto-Patch CLI** | `npm run heal:apply` | Reads high-confidence healed selectors (`>=80%`) and generates a PR-ready unified diff (`healing-reports/suggested-patch.diff`). Supports `--write` and `--min=85`. |
| **API Fuzzing & Contract Diff** | `npm test` | Tests malformed JSON (`400`), invalid schemas (`422`), duplicates (`409`), SQLi resilience, malicious SVG upload rejection, and **0 breaking changes** vs `tests/contracts/openapi-baseline.json`. |
| **Concurrency SLA Benchmark** | `npm run test:perf` | Concurrent burst load tests measuring `p50 / p95 / p99`, `req/s`, and error rate (`SLA: p95 <= 150ms, 0% errors`) → `qa-reports/perf-report.html`. |
| **Visual & Accessibility (a11y)** | `npm test` | Captures Light, Dark, and Mobile (`390x844`) snapshots with `0px` horizontal overflow + WCAG checks (landmarks, labels, alt-text, keyboard nav). |
| **Unified QA Pipeline & CI** | `npm run qa:all` | Runs every stage sequentially and builds the consolidated Executive QA Dashboard (`qa-reports/index.html`). Wired into `.github/workflows/qa-pipeline.yml`. |

---

## Quickstart

### Local (Node.js 22+)
```bash
npm install
npm run dev          # Starts PulseCRM at http://127.0.0.1:4100/login
```

**Demo Credentials:** `admin@pulsecrm.io` / `Admin123!`

### Run the Entire QA Automation Pipeline
```bash
npm run qa:all       # Unit -> Playwright (13 specs) -> Perf SLA -> Auto-Patch Diff -> QA Dashboard
```

### Docker
```bash
docker compose up --build
# Open http://127.0.0.1:4100/login
```

---

## Project Structure

```text
crm-qa-studio/
├── .github/workflows/qa-pipeline.yml   # GitHub Actions CI/CD QA pipeline
├── app/
│   ├── server.ts                       # REST API, static uploads & safe QA asset server
│   ├── store.ts                        # Node 22 native SQLite layer + triggers + audit trail
│   ├── workflows.ts                    # Pure automation rule evaluator & template engine
│   ├── openapi.ts                      # Live OpenAPI 3.0.3 specification generator
│   └── ui.ts                           # Light/Dark minimalist UI, Kanban, Analytics & QA Studio
├── src/
│   ├── healing/
│   │   ├── scoring.ts                  # Levenshtein & multi-attribute DOM candidate scorer
│   │   ├── self-healing-engine.ts      # Live Playwright self-healing wrapper & HTML report
│   │   └── auto-patch.ts               # Auto-Patch CLI (--dry-run / --write PR diff)
│   └── qa/
│       ├── openapi-diff.ts             # OpenAPI breaking-change detector
│       ├── perf-benchmark.ts           # Concurrent API SLA benchmark runner
│       ├── build-dashboard.ts          # Consolidated Executive QA Dashboard builder
│       └── run-all.ts                  # Cross-platform `npm run qa:all` orchestrator
├── tests/
│   ├── contracts/openapi-baseline.json # OpenAPI baseline snapshot for breaking-change checks
│   ├── pages/                          # Self-healing Page Objects (login.page.ts, crm.page.ts)
│   ├── unit/                           # 8 native Node unit tests
│   └── e2e/                            # 13 Playwright specs (E2E, Healing, Fuzz, Visual, a11y, QA)
├── docs/screenshots/                   # Light & Dark mode showcase screenshots
├── Dockerfile & docker-compose.yml     # Containerized deployment with persistent SQLite volume
└── playwright.config.ts
```

---

Built by **Jeffer Castro** · MIT License
