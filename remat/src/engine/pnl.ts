/**
 * REMAT P&L engine (Phase 1 scope).
 *
 * The per-line scenario table (SCN) in `PnL_Inputs.xlsx` is authoritative for S1
 * and S2 and is the fallback basis for S3. This module computes FY rev/CoR/gross
 * totals by aggregating that table — the same quantity the legacy
 * `check_parity.py` compared between the HTML and the Excel model.
 *
 * Caveat (documented, not hidden): in S3 two lines — ODA-Municipal (`odam`) and
 * Mobility (`mobi`) — are engine/cascade-driven, so the pure SCN sum is exact for
 * S1/S2 and an approximation for S3 until that cascade is ported (Phase 1b). The
 * legacy suite tracked a known +3.2 CoR delta on S1/S2 between HTML and Excel;
 * that reconciliation lands with the cascade port.
 */
import { PnlScenarioKey, type PnlInputs } from "../model/inputs.js";
import { round1 } from "./util.js";

export interface PnlTotals {
  rev: number;
  cor: number;
  /** Gross profit = rev − CoR. */
  gross: number;
}

/** Lines whose S3 value is engine/cascade-driven rather than a raw SCN figure. */
export const S3_CASCADE_LINES = ["odam", "mobi"] as const;

/** Aggregate FY rev/CoR/gross for one scenario column from the SCN table. */
export function pnlTotals(input: PnlInputs, scenario: PnlScenarioKey): PnlTotals {
  let rev = 0;
  let cor = 0;
  for (const line of Object.values(input.scn)) {
    const cell = line[scenario];
    rev += cell.rev;
    cor += cell.cor;
  }
  return { rev: round1(rev), cor: round1(cor), gross: round1(rev - cor) };
}

/** Totals for all three scenario columns (S1/S2/S3). */
export function pnlAllTotals(input: PnlInputs): Record<PnlScenarioKey, PnlTotals> {
  return {
    s1: pnlTotals(input, PnlScenarioKey.enum.s1),
    s2: pnlTotals(input, PnlScenarioKey.enum.s2),
    s3: pnlTotals(input, PnlScenarioKey.enum.s3),
  };
}

/** True when the SCN sum for this scenario is exact (S1/S2) vs approximate (S3). */
export function isExactForScenario(scenario: PnlScenarioKey): boolean {
  return scenario !== PnlScenarioKey.enum.s3;
}
