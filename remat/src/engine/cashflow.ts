/**
 * REMAT cash-flow engine.
 *
 * This is the crown jewel being liberated from ~3,600 lines of minified JS in
 * the legacy `cf_inner.html`. The extraction is staged so that no number is ever
 * shipped unverified:
 *
 *   Phase 1  (this file, DONE):   the deterministic *projection* of a scenario —
 *            opening balance, revenue/CoR passthrough, capex lines, UCCC — plus
 *            the structural cash identities the dynamic model must satisfy.
 *            Every value here is proven equal to the recorded `states.json`
 *            golden master (see test/engine.golden.test.ts).
 *
 *   Phase 1b (simulateCashFlow, PENDING): the dynamic monthly cash cascade that
 *            produces total inflows/outflows, the six-month closing series, the
 *            engine-adjusted OPEX and MTL II facility headroom. Ported formula by
 *            formula against the golden master before it is allowed to return.
 *
 * All values are SAR millions.
 */
import { CAPEX_ITEMS, type CfScenarioInput } from "../model/inputs.js";
import type { CapexOut, ScenarioProjection } from "../model/outputs.js";
import { round1 } from "./util.js";

/** H2 opening cash balance (H1 close). A fixed anchor across scenarios. */
export const OPENING_H2 = 586.3;

/**
 * Deterministic projection of a scenario from its inputs — the part of the
 * computed state that requires no monthly cash simulation. Proven exact against
 * the golden master.
 */
export function projectScenario(input: CfScenarioInput): ScenarioProjection {
  const capex: CapexOut[] = CAPEX_ITEMS.map((id) => ({
    id,
    h2: round1(input.capex[id].value),
    fin: input.capex[id].financing,
  }));

  return {
    opening: OPENING_H2,
    rev: { ...input.rev },
    cor: { ...input.cor },
    capex,
    uccc: round1(input.uccc.value),
  };
}

/**
 * Closing-cash identity: close = open + inflows − outflows.
 * The dynamic engine will compute `inn`/`out`; this is the invariant that ties
 * them to the closing balance, and it is enforced as a property in the tests.
 */
export function closingCash(open: number, inn: number, out: number): number {
  return round1(open + inn - out);
}

/** Raised when a not-yet-ported piece of the legacy engine is invoked. */
export class NotPortedError extends Error {
  constructor(what: string) {
    super(
      `${what} is not yet ported from the legacy cf_inner.html engine. ` +
        `See remat/ROADMAP.md → Phase 1b. Refusing to return an unverified figure.`,
    );
    this.name = "NotPortedError";
  }
}

/** Result of the (pending) dynamic cash-flow simulation. */
export interface CashFlowResult {
  /** Total inflows for H2 (SAR M). */
  inn: number;
  /** Total outflows for H2 (SAR M). */
  out: number;
  /** Closing cash for each H2 month Jul→Dec. Last equals close. */
  monthly: [number, number, number, number, number, number];
  /** Engine-adjusted OPEX lines for H2. */
  opex: { id: string; h2: number }[];
  /** MTL II facility headroom. */
  mtl2: string;
}

/**
 * Dynamic monthly cash cascade. PENDING (Phase 1b).
 *
 * Deliberately throws rather than returning a plausible-but-unverified number.
 * The golden test suite marks the corresponding assertions as `todo` so the
 * pending work is visible in test output rather than silently green.
 */
export function simulateCashFlow(_input: CfScenarioInput): CashFlowResult {
  throw new NotPortedError("The dynamic cash-flow cascade (inn/out/monthly/opex/mtl2)");
}
