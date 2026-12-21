# Changelog

All notable changes to **PulseCRM & Self-Healing QA Studio** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Keyboard shortcut `Esc` now closes the **New/Edit Client** modal, **New Automation Rule** modal, and **Client Detail / Notes** slide-over drawer in addition to the `Ctrl+K` Command Palette (`app/ui.ts`).
- `CHANGELOG.md` documenting project releases and milestones.

## [2.2.0] - 2026-12-18

### Changed
- Enabled native ESM mode (`"type": "module"`) in `package.json` to eliminate Node 22 `MODULE_TYPELESS_PACKAGE_JSON` warnings.
- Updated `tsconfig.json` for ESM/`Bundler` module resolution with `allowImportingTsExtensions` and `noEmit`.

### Added
- `npm run typecheck` (`tsc --noEmit`) script, wired into both GitHub Actions CI (`.github/workflows/qa-pipeline.yml`) and `npm run qa:all` (`src/qa/run-all.ts`).

## [2.1.0] - 2026-12-12

### Added
- Portfolio-grade `README.md` with CI badges, Mermaid architecture diagram, QA matrix, and quickstart guides.
- High-resolution Light/Dark/Automations/QA Studio showcase screenshots in `docs/screenshots/`.
- Production container setup: `Dockerfile`, `docker-compose.yml`, `.dockerignore`, and configurable `CRM_HOST` in `app/server.ts`.
- Cross-platform `npm run qa:all` orchestrator (`src/qa/run-all.ts`) executing unit tests, Playwright suites, performance benchmarks, Auto-Patch diff generation, and the Executive QA Dashboard.

## [2.0.0] - 2026-12-09

### Added
- **Figma → Code Design System (`app/ui.ts`):** Warm Paper Light Mode and Warm Charcoal Dark Mode with `localStorage` persistence, refined typography (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`), and GPU-accelerated micro-animations (`prefers-reduced-motion` aware).
- **Interactive CRM Features:**
  - HTML5 Drag & Drop on the Pipeline Kanban board.
  - `Ctrl+K` Command Palette for keyboard navigation across clients, views, actions, and theme switching.
  - Theme-aware SVG Analytics dashboard (pipeline by stage, conversion donut, top accounts, industry breakdown).
- **Workflows & Automation Rules Engine (`app/workflows.ts`, `app/store.ts`):** SQLite-backed `automation_rules` and `automation_runs` tables, trigger/condition/action evaluation, dynamic template interpolation (`{{name}}`, `{{company}}`, `{{industry}}`, `{{status}}`, `{{dealValue}}`), `/api/automations` endpoints, OpenAPI definitions, and visual rule builder.
- **Integrated Live QA Studio (`app/server.ts`, `app/ui.ts`):** In-app sidebar view serving `/api/qa/summary`, live `/api/qa/run-perf` and `/api/qa/run-autopatch` actions, and path-traversal-guarded `/qa-assets/*` and `/healing-assets/*` routes.
- **Advanced QA Automation Framework (`src/qa/`, `src/healing/`, `tests/`):**
  - Self-Healing Auto-Patch CLI (`src/healing/auto-patch.ts`, `npm run heal:apply`).
  - OpenAPI 3.0.3 Breaking-Change Diff engine (`src/qa/openapi-diff.ts`) and baseline snapshot (`tests/contracts/openapi-baseline.json`).
  - API Fuzzing & Negative Security Playwright suite (`tests/e2e/crm-fuzz-and-breaking.spec.ts`).
  - Concurrent API Performance & SLA Benchmark runner (`src/qa/perf-benchmark.ts`, `npm run test:perf`).
  - Visual Regression (Light, Dark, Mobile `390x844`) & WCAG/a11y audit (`tests/e2e/crm-visual-and-a11y.spec.ts`).
  - Unified Executive QA Dashboard generator (`src/qa/build-dashboard.ts`, `npm run qa:dashboard`).
  - GitHub Actions CI workflow (`.github/workflows/qa-pipeline.yml`).

## [1.0.0] - Initial Release

### Added
- Full-stack PulseCRM with Node 22 native SQLite (`data/pulsecrm.db`), `scrypt` + HMAC-SHA256 authentication, Client CRUD, avatar and gallery image uploads, Kanban pipeline, audit logs, and live OpenAPI 3.0.3 specification.
- Self-Healing Locators Engine for Playwright with Levenshtein multi-attribute DOM scoring, HTML patch report, and `?ui_version=v2` refactor simulation.
