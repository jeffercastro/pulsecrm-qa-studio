# PulseCRM & Self-Healing QA Studio

[![CI Pipeline](https://github.com/jeffercastro/pulsecrm-qa-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/jeffercastro/pulsecrm-qa-studio/actions/workflows/ci.yml)

Full-stack **Client Registration CRM** backed by **SQLite** (Authentication, Client CRUD, Image Uploads, Kanban Pipeline, Activity Notes, Audit Trail, CSV Export, and OpenAPI 3.0) paired with an autonomous **Self-Healing Locators Engine** for Playwright.

## Features

- **Full-Stack CRM (`app/`):**
  - **Relational SQLite Database (`node:sqlite`):** Persistent schema (`users`, `clients`, `client_notes`, `client_attachments`, `audit_logs`) with foreign keys and cascade deletes.
  - **Security & Auth:** Email/Password Login & Registration (`scrypt` hashing + signed HMAC-SHA256 Bearer tokens).
  - **Real Image Uploads:** Client Avatar upload (`POST /api/clients/:id/avatar`) and Image Attachment Gallery (`POST /api/clients/:id/attachments`), served at `/uploads/*` with MIME and 2MB size validation.
  - **Rich CRM Views:** Table view with search/filter/sorting, **Kanban Pipeline** with 1-click stage moves, **SQLite Audit Log**, and **1-Click CSV Export**.
  - **Live OpenAPI 3.0.3 Spec:** Served at `GET /openapi.json` for contract, negative/fuzz, performance, and breaking-change testing.
  - **UI Refactor Mode (`?ui_version=v2`):** Mutates `data-testid` and `#id` attributes across Login and Dashboard to validate Self-Healing recovery live.
- **Self-Healing Locators Engine (`src/healing/`):**
  - Heuristic DOM scanner using Levenshtein edit distance and multi-attribute scoring (`aria-label`, `name`, `placeholder`, `text`, `id/data-testid`, `tag`, `type`).
  - Auto-heals broken primary selectors in real time, captures highlighted evidence screenshots, and exports **`healing-reports/self-healing-report.html`** with suggested Page Object patches and an in-page modal viewer.

## Quickstart

```bash
npm install
npm run dev          # Starts PulseCRM at http://127.0.0.1:4100/login
```

Demo credentials: `admin@pulsecrm.io` / `Admin123!`

## Running Tests

```bash
npm run test:unit     # Native unit tests for Levenshtein & DOM candidate scoring
npm run test:e2e      # Full CRM E2E lifecycle on standard UI (v1)
npm run test:healing  # Full CRM E2E lifecycle on refactored UI (v2) with Self-Healing
npm test              # Runs all Playwright E2E suites (v1, Media/SQLite, Self-Healing v2)
```
