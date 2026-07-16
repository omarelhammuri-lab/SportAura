import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PnlInputs } from "../src/model/inputs.js";
import { pnlTotals, pnlAllTotals, isExactForScenario } from "../src/engine/pnl.js";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const PNL = PnlInputs.parse(JSON.parse(readFileSync(here("./fixtures/pnl_inputs.golden.json"), "utf8")));

describe("pnlTotals — SCN aggregation", () => {
  it("sums S1 revenue across all lines", () => {
    // odam+odan+muth+dtsc+ensv+mobi+mli+ps+bp+resaa (S1 rev)
    const expected =
      576.06 + 293.9 + 175.62 + 159.42 + 206.04 + 116.36 + 14.3 + 1.89 + 30.36 + 0;
    expect(pnlTotals(PNL, "s1").rev).toBeCloseTo(Math.round(expected * 10) / 10, 5);
  });

  it("gross = rev − cor for every scenario (within display rounding)", () => {
    const all = pnlAllTotals(PNL);
    for (const s of ["s1", "s2", "s3"] as const) {
      expect(Math.abs(all[s].gross - (all[s].rev - all[s].cor))).toBeLessThanOrEqual(0.1);
    }
  });

  it("flags S1/S2 as exact and S3 as approximate (cascade lines pending)", () => {
    expect(isExactForScenario("s1")).toBe(true);
    expect(isExactForScenario("s2")).toBe(true);
    expect(isExactForScenario("s3")).toBe(false);
  });

  it("produces non-negative FY revenue for all scenarios", () => {
    const all = pnlAllTotals(PNL);
    for (const s of ["s1", "s2", "s3"] as const) {
      expect(all[s].rev).toBeGreaterThan(0);
    }
  });
});
