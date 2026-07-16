# Roadmap — REMAT full-fledged software

Guiding rule, inherited from the legacy contract and kept: **no number is ever
shipped unverified.** Every port is gated by golden-master parity before it is
allowed to return a value. Scenario naming is locked — A = Worst, B = Realistic.

---

## Phase 1 — Engine foundation ✅ (this package)

- [x] Self-contained TypeScript project (tsc, vitest, tsx) under `remat/`.
- [x] Typed domain model (Zod) for CF inputs, P&L inputs, and the `states.json`
      output contract.
- [x] Excel importers that reproduce the legacy Python parse exactly (proven
      against committed ground-truth fixtures).
- [x] Deterministic scenario **projection** (opening, rev/CoR/CAPEX/UCCC) proven
      field-for-field against the real `states.json` golden master.
- [x] Structural cash identities (`close = open + inn − out`; last monthly = close)
      encoded and tested.
- [x] Known-delta registry (e.g. New Initiatives 9.1→9) tracked, not hidden.

## Phase 1b — Dynamic cash-flow cascade (in progress)

### Characterization oracle ✅

Before re-deriving the ~1,500-line model by hand, the legacy engine is pinned as
an executable reference:

- [x] Headless oracle (`src/oracle`) drives the real `cf_inner.html` via Playwright
      and extracts a typed, schema-validated `ScenarioState` (same field
      expressions as the legacy `extract_states.py`).
- [x] `npm run states` regenerates `states.json` deterministically — replacing the
      chat-ops rebuild with a program.
- [x] Characterization test (`test/oracle.golden.test.ts`) proves the oracle
      reproduces the golden master field-for-field for A & B (waterfall, monthly,
      OPEX, CAPEX, MTL II). Gated on Chromium; skipped where unavailable.

This makes the engine runnable as software today and gives the pure-TS port a live
reference for unlimited inputs.

### Pure-TS port (next)

Port, formula by formula from `legacy/engine/cf_inner.html` (`calcMonthly` +
`buildRows`), each verified against the oracle and gated by the `it.todo` targets
in `test/engine.golden.test.ts`:

- [ ] Total inflows (`inn`) — collections cascade incl. ODA-Municipal baseline.
- [ ] Total outflows (`out`) — CoR + engine-adjusted OPEX + cash-financed CAPEX +
      UCCC + AMANAH cash, with financing that keeps STL/MTL draws off the waterfall.
- [ ] Six-month closing series (`monthly`, Jul→Dec).
- [ ] Engine-driven OPEX (Scenario B and A's professional-services/IT adjustments).
- [ ] MTL II facility headroom (`mtl2`) and breach detection (negative December
      close; STL II ask vs headroom).
- [ ] P&L S3 cascade lines (`odam`, `mobi`) so `pnlTotals` is exact for S3, closing
      the +3.2 CoR reconciliation.
- [ ] Per-scenario AMANAH wiring when inputs A ≠ B.

Exit criteria: `simulateCashFlow` returns, all `it.todo` assertions pass, and the
full `states.json` round-trips from inputs alone.

## Phase 2 — Persistence + API

- [ ] Postgres schema: scenarios, input sets, versions, runs, audit trail.
- [ ] Backend service (Fastify/Nest or Next route handlers) exposing
      `POST /scenarios/:id/run` → engine → stored, versioned state.
- [ ] Excel import/export as endpoints (import feeds the model; export regenerates
      a workbook — the workbook stops being the source of truth).

## Phase 3 — Interactive web UI

- [ ] Scenario editor replacing "mint cells": typed forms bound to the model.
- [ ] Live waterfall / P&L / A-vs-B compare, rendered from the engine in-browser.
- [ ] Prominent risk flags (negative close, STL II headroom) with drill-down.
- [ ] Roles: CEO read-only view vs analyst edit.

## Phase 4 — Reporting workers

- [ ] Job queue + workers that render the CEO deck (PPTX), PDF, Cash Walk and BU
      workbooks from stored states — replacing the ad-hoc `think-cell` binary-patch
      and Excel-rebuild scripts with library calls.
- [ ] Deterministic, reproducible artifacts with provenance (which scenario
      version produced them).

## Phase 5 — Platform hardening

- [ ] CI: typecheck + test + parity gates on every PR (today's manual gates).
- [ ] Auth, audit, scenario history/diff UI.
- [ ] Containerised deploy; environment config; backups.
- [ ] Extract to its own repository (`git subtree split -P remat`).
