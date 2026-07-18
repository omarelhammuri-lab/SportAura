import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { importScenarioInputs } from "../src/io/importScenarioInputs.js";
import { importPnlInputs } from "../src/io/importPnlInputs.js";
import { CfInputs, PnlInputs } from "../src/model/inputs.js";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const readJson = (p: string): unknown => JSON.parse(readFileSync(here(p), "utf8"));

// Ground truth emitted by the reference Python parser (openpyxl) — the importer
// must reproduce it byte-for-value from the same workbooks.
const CF_GOLDEN = readJson("./fixtures/cf_inputs.golden.json");
const PNL_GOLDEN = readJson("./fixtures/pnl_inputs.golden.json");

describe("importScenarioInputs (Scenario_Inputs.xlsx)", () => {
  it("reproduces the reference Python parse exactly", async () => {
    const cf = await importScenarioInputs(here("./fixtures/Scenario_Inputs.xlsx"));
    expect(cf).toEqual(CF_GOLDEN);
  });

  it("returns a value that satisfies the CfInputs schema", async () => {
    const cf = await importScenarioInputs(here("./fixtures/Scenario_Inputs.xlsx"));
    expect(() => CfInputs.parse(cf)).not.toThrow();
  });

  it("treats Scenario B's blank OPEX block as engine-driven (null)", async () => {
    const cf = await importScenarioInputs(here("./fixtures/Scenario_Inputs.xlsx"));
    expect(cf.A.opex).not.toBeNull();
    expect(cf.B.opex).toBeNull();
  });

  it("locks scenario naming: A = Worst, B = Realistic", async () => {
    const cf = await importScenarioInputs(here("./fixtures/Scenario_Inputs.xlsx"));
    expect(cf.A.label).toMatch(/Worst/i);
    expect(cf.B.label).toMatch(/Realistic/i);
  });
});

describe("importPnlInputs (PnL_Inputs.xlsx)", () => {
  it("reproduces the reference Python parse exactly", async () => {
    const pnl = await importPnlInputs(here("./fixtures/PnL_Inputs.xlsx"));
    expect(pnl).toEqual(PNL_GOLDEN);
  });

  it("returns a value that satisfies the PnlInputs schema", async () => {
    const pnl = await importPnlInputs(here("./fixtures/PnL_Inputs.xlsx"));
    expect(() => PnlInputs.parse(pnl)).not.toThrow();
  });

  it("parses the free-form engD JSON5 driver object", async () => {
    const pnl = await importPnlInputs(here("./fixtures/PnL_Inputs.xlsx"));
    expect(pnl.engD).toMatchObject({ fillREM: 1, cphMUT: 51 });
    expect((pnl.engD as { mth: unknown }).mth).toMatchObject({ sal: "per" });
  });

  it("captures all ten SCN lines with S1/S2/S3 columns", async () => {
    const pnl = await importPnlInputs(here("./fixtures/PnL_Inputs.xlsx"));
    expect(Object.keys(pnl.scn)).toHaveLength(10);
    expect(pnl.scn.odam?.s1.rev).toBeCloseTo(576.06, 2);
  });
});
