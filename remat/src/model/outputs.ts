/**
 * REMAT output domain model — the computed state of one scenario.
 *
 * This mirrors the legacy `states.json` shape exactly, so it doubles as the
 * golden-master contract: the engine is correct when its output validates
 * against this schema *and* equals the recorded golden values field-for-field.
 *
 * In the legacy pipeline this JSON was produced by Playwright-scraping the
 * rendered HTML (`extract_states.py`) and gated by running each scenario twice
 * and diffing. Here it is a pure function's return value — deterministic by
 * construction, so the reproducibility gate becomes a property, not a ritual.
 */
import { z } from "zod";
import { Financing } from "./inputs.js";

/** High-level cash-flow waterfall for H2 (SAR M). */
export const Waterfall = z.object({
  open: z.number(), // opening cash (H2 start)
  inn: z.number(), // total inflows
  out: z.number(), // total outflows
  close: z.number(), // closing cash — invariant: close === open + inn - out
});
export type Waterfall = z.infer<typeof Waterfall>;

/** One realised OPEX line for H2 (SAR M). */
export const OpexOut = z.object({
  id: z.string(),
  h2: z.number(),
});
export type OpexOut = z.infer<typeof OpexOut>;

/** One realised CAPEX line for H2 (SAR M) plus its financing source. */
export const CapexOut = z.object({
  id: z.string(),
  h2: z.number(),
  fin: Financing,
});
export type CapexOut = z.infer<typeof CapexOut>;

/** Full computed state for a single scenario. */
export const ScenarioState = z.object({
  wf: Waterfall,
  /** Closing cash for each H2 month Jul→Dec (6 values). Last equals wf.close. */
  monthly: z.array(z.number()).length(6),
  opex: z.array(OpexOut),
  capex: z.array(CapexOut),
  rev: z.record(z.string(), z.number()),
  cor: z.record(z.string(), z.number()),
  uccc: z.number(),
  /** MTL II facility headroom, carried as a string in the legacy states.json. */
  mtl2: z.string(),
});
export type ScenarioState = z.infer<typeof ScenarioState>;

/** The two computed scenarios plus any capture-time errors (legacy `_errors`). */
export const SuiteStates = z.object({
  A: ScenarioState,
  B: ScenarioState,
  _errors: z.array(z.string()).default([]),
});
export type SuiteStates = z.infer<typeof SuiteStates>;

/**
 * The subset of a scenario's state that is a deterministic *projection* of the
 * inputs (no dynamic cash cascade required). Phase 1 computes and proves this
 * exactly; the remaining fields of {@link ScenarioState} (inflow/outflow totals,
 * the monthly cascade and MTL II headroom) are ported in Phase 1b — see
 * `engine/cashflow.ts`.
 */
export const ScenarioProjection = z.object({
  opening: z.number(),
  rev: z.record(z.string(), z.number()),
  cor: z.record(z.string(), z.number()),
  capex: z.array(CapexOut),
  uccc: z.number(),
});
export type ScenarioProjection = z.infer<typeof ScenarioProjection>;
