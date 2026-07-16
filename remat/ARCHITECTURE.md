# Architecture — from script package to full-fledged software

## Where we started

The legacy *REMAT Simulation Suite Package* was not software; it was a
**regenerate-the-deliverables pipeline** driven by a human plus an LLM:

| Concern | Legacy mechanism | Problem |
|---|---|---|
| Source of truth | two hand-edited Excel workbooks **and** logic baked into HTML | two sources drift — a `+3.2 CoR` HTML-vs-Excel parity gap was a standing flag |
| Business logic | ~3,600 lines of **minified JS** inside `cf_inner.html` (+584 in `pnl_inner.html`) | opaque, untestable, un-reviewable |
| "Build" | Python scripts **regex-patch anchored comment blocks**, base64-embed HTML, link two iframes over a message bus | fragile; silent breakage |
| State extraction | **Playwright scrapes** the rendered page into `states.json`, gated by running each scenario twice and diffing | scraping your own output; the repro-gate exists because it is non-deterministic |
| "Deployment" | zip the folder → new chat → "rebuild all deliverables" | the runtime is *a person running an LLM* |

## Target system

```
                         ┌─────────────────────────────┐
   Excel import  ───────▶│        @remat/engine        │◀─────── interactive
   (optional, not the    │  pure, typed, unit-tested    │         scenario editor
    source of truth)     │  computeScenario(inputs) →   │         (web UI)
                         │   { waterfall, monthly,      │
                         │     pnl, facilities,         │
                         │     breaches }               │
                         └───────────────┬──────────────┘
                                         │ same engine, one source of truth
              ┌──────────────────────────┼───────────────────────────┐
              ▼                          ▼                            ▼
       Backend API                  Web UI (charts,             Reporting workers
     (runs engine,              A/B compare, breach flags)     (PPTX / PDF / XLSX
      persists versions)                                        as background jobs)
              │
              ▼
        Postgres  (scenarios · input sets · versions · runs · audit)
```

### Layer responsibilities

1. **Engine** (`@remat/engine`, this package). Pure functions, no I/O. The single
   place financial logic lives. Deterministic → the legacy "run it twice and diff"
   reproducibility gate becomes a property, not a ritual.
2. **Data model + persistence.** Scenarios, input sets, versions and runs become
   Postgres records. Excel becomes an *import/export feature*, killing drift.
3. **Backend API.** Runs the engine, stores scenario versions, enqueues report
   generation. Deterministic server-side calc.
4. **Web UI.** Replaces "edit mint cells in Excel" with a live editor: waterfalls,
   P&L, A/B compare, and the standing risk flags (negative December close, STL II
   headroom) rendered straight from the engine — no iframe/message-bus.
5. **Reporting workers.** Server-side PPTX/PDF/XLSX generation from the *same*
   engine output, as jobs. The legacy `think-cell` deck patching and Excel rebuilds
   become library calls behind a queue.
6. **Platform.** Auth + roles (CEO read-only vs analyst edit), scenario history/
   diff, audit trail, CI (today's ad-hoc gates become the test suite), containerised
   deploy.

## Stack choice — and why

**TypeScript full-stack** (Node + a Next.js/React front end + Postgres), with the
engine as a framework-free TS package.

- The legacy logic is **already JavaScript**, so porting to TypeScript is the
  shortest, lowest-risk path to golden-master parity — no cross-language
  re-derivation of finance math.
- One engine runs **both** server-side (authoritative calc, report jobs) and in the
  browser (instant what-if interactivity) with **no duplicated logic**.
- One language end-to-end keeps a small team fast.
- Reporting libraries that are strongest in Python (`python-pptx`) can live behind a
  thin worker boundary later without contaminating the core — a queue message, not a
  shared codebase.

## How Phase 1 maps onto the target

`src/model` is the **contract** (layer 1's types), `src/io` is Excel **import**
(feeding layer 2), `src/engine` is the **engine** itself (layer 1). The API, DB, UI
and reporting workers (layers 2–6) build on this foundation — see `ROADMAP.md`.
