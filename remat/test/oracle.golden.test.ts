import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { SuiteStates, type ScenarioState } from "../src/model/outputs.js";
import { computeStatesViaOracle, oracleAvailable, type ScenarioKey } from "../src/oracle/index.js";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const GOLDEN = SuiteStates.parse(JSON.parse(readFileSync(here("./fixtures/states.golden.json"), "utf8")));

/**
 * Characterization test: the headless oracle must reproduce the recorded golden
 * `states.json` field-for-field. This pins the legacy engine's behaviour so the
 * pure-TS cascade port can be developed against a live, trusted reference rather
 * than two frozen data points.
 *
 * Gated on Chromium: skipped (not failed) where the browser is unavailable, so
 * the suite still runs in minimal CI. Given a browser it is the strongest gate
 * in the project.
 */
const run = oracleAvailable() ? describe : describe.skip;

run("cash-flow oracle — full states parity", () => {
  let states: Record<ScenarioKey, ScenarioState>;

  beforeAll(async () => {
    states = await computeStatesViaOracle(["A", "B"]);
  }, 120_000);

  for (const key of ["A", "B"] as const) {
    describe(`Scenario ${key}`, () => {
      it("waterfall (open/inn/out/close) matches golden", () => {
        expect(states[key].wf).toEqual(GOLDEN[key].wf);
      });
      it("monthly close series matches golden", () => {
        expect(states[key].monthly).toEqual(GOLDEN[key].monthly);
      });
      it("engine-adjusted OPEX matches golden", () => {
        expect(states[key].opex).toEqual(GOLDEN[key].opex);
      });
      it("CAPEX (value + financing) matches golden", () => {
        expect(states[key].capex).toEqual(GOLDEN[key].capex);
      });
      it("revenue / CoR / UCCC match golden", () => {
        expect(states[key].rev).toEqual(GOLDEN[key].rev);
        expect(states[key].cor).toEqual(GOLDEN[key].cor);
        expect(states[key].uccc).toBe(GOLDEN[key].uccc);
      });
      it("MTL II headroom matches golden", () => {
        expect(states[key].mtl2).toBe(GOLDEN[key].mtl2);
      });
      it("closing-cash identity holds: close = open + inn − out", () => {
        const { open, inn, out, close } = states[key].wf;
        expect(Math.round((open + inn - out) * 10) / 10).toBe(close);
      });
    });
  }
});
