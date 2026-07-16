# Legacy pipeline — reference only

These are the original *REMAT Simulation Suite Package* engine scripts, kept
verbatim as the reference for porting the dynamic cash-flow cascade (Phase 1b).

**Nothing here runs as part of `@remat/suite`.** The Python scripts regex-patched
minified HTML, base64-embedded it into a wrapper, and Playwright-scraped the result
into `states.json`. We keep them because:

- `apply_cf_inputs.py` / `apply_pnl_inputs.py` document the exact input parsing the
  TypeScript importers reproduce (see `../test/io.import.test.ts`).
- `extract_states.py` documents how each field of `states.json` was derived from the
  rendered engine — the map we follow when porting `simulateCashFlow`.
- `check_parity.py` documents the HTML-vs-Excel P&L reconciliation (the +3.2 CoR
  known delta).
- `REBUILD_INSTRUCTIONS.md` is the original chat-ops contract.

The authoritative logic now lives in `../src/`. When a piece is ported and proven
against the golden master, the corresponding legacy script can be retired.
