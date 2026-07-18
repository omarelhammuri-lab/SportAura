# REBUILD CONTRACT — Simulation Suite (CF + P&L)
For the Claude instance receiving this package after Omar edits either input workbook.
Terse, execute-first. Gates: node --check on inline JS · Playwright reproducibility (each
scenario loaded twice → identical) · zero pageerrors · recalc.py = 0 errors on every xlsx.
Scenario naming: A = Worst Case · B = Realistic Case. Never swap. Never hand-type figures —
everything flows Inputs → engines → states.json → deliverables.

## 1. Pipeline
cd 3_ENGINE && python3 run_all.py
(steps: apply_cf_inputs.py — Scenario_Inputs.xlsx → SCENARIO_DEFS anchors in cf_inner.html;
apply_pnl_inputs.py — PnL_Inputs.xlsx → PNL_* anchors in pnl_inner.html; build_all.py —
both engines → CEO wrapper + standalone P&L; apply_pnl_xlsx.py — P&L Excel Control cells;
extract_states.py — states.json + repro gate; check_parity.py — HTML vs Excel P&L.)

## 2. Anchors (never remove)
cf_inner.html: SCENARIO_DEFS_START/END. pnl_inner.html: PNL_SCN / PNL_ENGD / PNL_ODAS3 /
PNL_MOB / PNL_S3DEF. Scripts regenerate ONLY these blocks.

## 3. Deck update (FY26_REMAT_FP_CF_Forecast_Final — CEO Session.pptx, 14 slides)
Scenario slides: 10 comparison quadrants · 11 Scenario A Worst (chart10) · 12 Scenario B
Realistic (chart11) · 13 side-by-side (chart12=B, chart13=A) · 14 dumbbell comparison.
think-cell: never touch tags/oleObjects; update the embedded xlsb datasheets by binary
double-patch through a PROPER zipfile rewrite (struct '<d', CRC recomputed; xlsb names are
GUID-suffixed — read chart rels); pyxlsb readback verify; set chart XML <c:v> caches (values
×1e6) and TC label text caches (negative closes format "(NN)"). Quadrants: strip generated
shapes by cNvPr name [ts]\d{5} (never shapes with custDataLst), re-inject qbox3 triplets from
states.json. New slides must carry zero TC parts. Pack zip -Xrq; validate.py (authors.xml
2018 warning pre-existing); python-pptx open; soffice PDF; pdftoppm + markitdown/pixel QA.

## 4. Excel deliverables
Cash Walk: rebuild from states.json wf (navy/teal/sand chart colors, live =SUM close, red +
breach note if close < 0). BU workbook: preserve Omar's BU sheet + AMANAH sheet; regenerate the
4 Sim sheets from states.json ('H2 — Worst (A)' / 'H2 — Realistic (B)', gold on divergent rows).
P&L Excel: apply_pnl_xlsx patches Control only; S1/S2 per-line SCN changes additionally need the
Engine_Scenarios sheet updated by hand (+recalc gate). Known parity delta: +3.2 CoR S1/S2 (HTML newer).

## 5. AMANAH per-scenario (only if inputs A ≠ B)
Wire SCENARIO_DEFS[key].amanah into applyScenarioDef → AMANAH controls before render; validate
STL II headroom, waterfall delta, reproducibility.

## 6. Ship
All deliverables → /mnt/user-data/outputs/ with ' — CEO Session' naming; present_files; report
per-scenario waterfalls, P&L S1/S2/S3 totals, breaches, and open flags.
