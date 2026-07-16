# REMAT Suite — `@remat/suite`

A typed, tested financial engine for the **REMAT FY26** forecast (Cash-Flow + P&L,
scenarios **A = Worst Case** and **B = Realistic Case**).

This is **Phase 1** of turning the legacy *REMAT Simulation Suite Package* — a
zip of Python scripts that regex-patched minified HTML and was rebuilt by hand in
a chat — into full-fledged software. See [`ROADMAP.md`](./ROADMAP.md) for the plan
and [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the target system.

## What Phase 1 delivers

- **A typed domain model** (`src/model`) — the scenario contract, validated with
  Zod, liberated from the minified HTML where it used to live implicitly.
- **Tested Excel importers** (`src/io`) — read `Scenario_Inputs.xlsx` and
  `PnL_Inputs.xlsx` into that model. They reproduce the legacy Python parser
  **exactly**, proven against committed ground-truth fixtures.
- **A calculation engine** (`src/engine`) — the deterministic scenario
  *projection* (opening balance, revenue/CoR/CAPEX/UCCC) proven **field-for-field
  against the real `states.json` golden master**, plus the structural cash
  identities the dynamic model must satisfy.
- **Honest boundaries** — the dynamic monthly cash cascade (total inflows/
  outflows, the six-month closing series, engine-adjusted OPEX, MTL II headroom)
  is not yet ported. It *throws* rather than returning a plausible-but-unverified
  number, and its target values are visible in the test runner as `todo`.

## Quickstart

```bash
cd remat
npm install
npm run typecheck     # tsc --noEmit
npm test              # vitest: 31 pass, 6 todo (the pending Phase-1b cascade)
npm run simulate      # run the engine against the bundled fixtures
```

`npm run import -- <Scenario_Inputs.xlsx> <PnL_Inputs.xlsx>` prints the validated
input model; `npm run simulate -- …` prints the Phase-1 projection and P&L totals.

## Layout

```
remat/
├── src/
│   ├── model/     # Zod schemas + types: inputs (CF, P&L) and outputs (states)
│   ├── io/        # ExcelJS importers (replace the parsing half of apply_*_inputs.py)
│   ├── engine/    # cash-flow projection + P&L aggregation (the crown jewel)
│   └── cli/       # terminal entry point
├── test/
│   ├── fixtures/  # real workbooks, golden states.json, ground-truth parses
│   └── *.test.ts  # importer parity, engine golden-master, invariants
└── legacy/        # the original Python pipeline, kept for reference during the port
```

## Why this shape

The whole strategy hinges on getting the **calculation engine** out of ~3,600
lines of minified JS and into a clean, typed, unit-tested module. Once the numbers
are proven reproducible in a real language, everything else — a database, an API,
an interactive UI, server-side deck/Excel export — builds on top without ever
putting an unverified figure in front of a CEO. Phase 1 is that foundation.

> **Note on repository home.** This project is self-contained (its own
> `package.json` and toolchain) and lives under `remat/` only because the current
> workspace is bound to the SportAura repo. It has zero coupling to the React
> Native app and can be lifted into its own repository with a single
> `git subtree split -P remat -b remat-standalone`.
