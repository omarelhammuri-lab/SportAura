/**
 * REMAT input domain model.
 *
 * These schemas are the single, typed contract for what a scenario *is* — the
 * information a planner used to hand-edit as "mint cells" in the two workbooks
 * (`Scenario_Inputs.xlsx`, `PnL_Inputs.xlsx`). In the legacy package this shape
 * lived implicitly inside regex-patched comment blocks in minified HTML; here it
 * is explicit, validated, and the same on the server and in the browser.
 *
 * All monetary values are SAR millions (SAR M), matching the workbooks.
 */
import { z } from "zod";

/** Financing source for a capital outflow. Only cash hits the cash-flow waterfall directly. */
export const Financing = z.enum(["cash", "stl2", "mtl1", "mtl2"]);
export type Financing = z.infer<typeof Financing>;

// ---------------------------------------------------------------------------
// Cash-Flow scenario inputs (Scenario_Inputs.xlsx)
// ---------------------------------------------------------------------------

/** H2 collections by service line (SAR M). Keys mirror the workbook `rev.*` keys. */
export const CfRevenue = z.object({
  odan: z.number(), // ODA — Non-Municipal
  muth: z.number(), // Muthol
  dtsc: z.number(), // DT&SC (REMAT Advanced)
  mobi: z.number(), // Mobility
  bpne: z.number(), // Building Permits
  ps: z.number(), // Public Spaces
  mli: z.number(), // Municipal Land Investment
});
export type CfRevenue = z.infer<typeof CfRevenue>;

/** H2 CoR cash by service line (SAR M). Keys mirror the workbook `cor.*` keys. */
export const CfCostOfRevenue = z.object({
  oda: z.number(), // ODA — Municipal (beyond Jun baseline)
  odan: z.number(), // ODA — Non-Municipal
  muth: z.number(), // Muthol (Applus)
  dtsc: z.number(), // REMAT Advanced (Work Orders)
  mobi: z.number(), // Mobility
  bp: z.number(), // Building Permits
});
export type CfCostOfRevenue = z.infer<typeof CfCostOfRevenue>;

/** H2 OPEX cash by category (SAR M). `null` means "let the engine derive it". */
export const CfOpex = z
  .object({
    sal: z.number(), // Salaries & related
    profsvc: z.number(), // Professional Services
    rent: z.number(), // Rent
    it: z.number(), // IT Expenses
    ga: z.number(), // G&A (excl. Rent & IT)
    mkt: z.number(), // Marketing Expenses
    comm: z.number(), // Community Engagement
  })
  .nullable();
export type CfOpex = z.infer<typeof CfOpex>;

/** A single capital line: an amount plus how it is financed. */
export const CapexLine = z.object({
  value: z.number(),
  financing: Financing,
});
export type CapexLine = z.infer<typeof CapexLine>;

/** Known CAPEX items (workbook `capex.<item>.v` / `.f`). */
export const CAPEX_ITEMS = [
  "adv", // Madinaty / Advanced Digital
  "mob", // On-Street Parking Ph.2
  "mut", // Inspection & Compliance
  "oda", // Maalem (Outdoor Adv)
  "it", // Information Technology
  "newin", // New Initiatives (MaaS + Waste)
  "bp", // Building Permits
  "mbd", // Municipal Buildings Dev
  "lv", // Laysen Valley
] as const;
export type CapexItem = (typeof CAPEX_ITEMS)[number];

export const CfCapex = z.object(
  Object.fromEntries(CAPEX_ITEMS.map((k) => [k, CapexLine])) as Record<
    CapexItem,
    typeof CapexLine
  >,
);
export type CfCapex = z.infer<typeof CfCapex>;

/** AMANAH variable-settlement payout block (stored; per-scenario engine wiring on request). */
export const Amanah = z.object({
  h2Total: z.number(), // H2 variable settlement total
  stl2: z.number(), // funded via STL II
  cash: z.number(), // cash portion
  month: z.string(), // cash portion month (Jul–Dec)
  settlePct: z.number(), // settle ratio on accrued (%)
});
export type Amanah = z.infer<typeof Amanah>;

/** One CF scenario (A = Worst Case, B = Realistic Case). */
export const CfScenarioInput = z.object({
  label: z.string(),
  sub: z.string(),
  rev: CfRevenue,
  cor: CfCostOfRevenue,
  opex: CfOpex,
  capex: CfCapex,
  uccc: CapexLine,
  amanah: Amanah,
});
export type CfScenarioInput = z.infer<typeof CfScenarioInput>;

/** The pair of CF scenarios. Naming is locked: A = Worst, B = Realistic — never swap. */
export const CfInputs = z.object({
  A: CfScenarioInput,
  B: CfScenarioInput,
});
export type CfInputs = z.infer<typeof CfInputs>;

// ---------------------------------------------------------------------------
// P&L inputs (PnL_Inputs.xlsx)
// ---------------------------------------------------------------------------

export const PnlScenarioKey = z.enum(["s1", "s2", "s3"]);
export type PnlScenarioKey = z.infer<typeof PnlScenarioKey>;

/** ODA-Municipal collection levers. */
export const OdaLevers = z.object({
  h2coll: z.number(), // ODA-Mun H2 collections (SAR M)
  magWaiver: z.boolean(),
  magStart: z.number().int(), // 1–12
  spvG: z.number(), // SPV growth vs FY25 (%)
  blWaiver: z.boolean(), // new AMANAH agreement / baseline waiver
  blStart: z.number().int(), // 1–12
});
export type OdaLevers = z.infer<typeof OdaLevers>;

/** Mobility revised-target cascade levers. */
export const MobLevers = z.object({
  target: z.boolean(),
  gross: z.number(), // Mobility Gross FY (SAR M)
  partner: z.number(), // Partner share (%)
  indirect: z.number(), // Indirect (SAR M)
  amanah: z.number(), // AMANAH % of net
});
export type MobLevers = z.infer<typeof MobLevers>;

/**
 * Engine drivers (`engD`) — fill rates, PR lags, go-weights, CoR ratios and
 * monthly methods. In the workbook this is a free-form JSON5 object so a planner
 * can tweak values in place; here it is captured as an open record and validated
 * structurally. Individual driver semantics are documented in the engine.
 */
export const EngineDrivers = z.record(z.string(), z.unknown());
export type EngineDrivers = z.infer<typeof EngineDrivers>;

/** Per-category S3 OPEX H2 override (SAR M); `null` = cash engines. */
export const S3OpexOverrides = z.object({
  sal: z.number().nullable(),
  rent: z.number().nullable(),
  ga: z.number().nullable(),
  profsvc: z.number().nullable(),
  it: z.number().nullable(),
  mkt: z.number().nullable(),
  comm: z.number().nullable(),
});
export type S3OpexOverrides = z.infer<typeof S3OpexOverrides>;

/** Rev/CoR for a single P&L line under one scenario column. */
export const ScnCell = z.object({ rev: z.number(), cor: z.number() });
export type ScnCell = z.infer<typeof ScnCell>;

/** Per-line, per-scenario (S1/S2/S3) rev + CoR table (SAR M). */
export const ScnLine = z.object({
  s1: ScnCell,
  s2: ScnCell,
  s3: ScnCell,
});
export type ScnLine = z.infer<typeof ScnLine>;

/** Known P&L line keys (workbook SCN table). */
export const PNL_LINES = [
  "odam", // ODA — Municipal
  "odan", // ODA — Non-Municipal
  "muth", // Muthol
  "dtsc", // DT&SC (REMAT Advanced)
  "ensv", // Enabling Services
  "mobi", // Mobility
  "mli", // Municipal Land Investment
  "ps", // Public Spaces
  "bp", // Building Permits
  "resaa", // RESAA Services
] as const;
export type PnlLine = (typeof PNL_LINES)[number];

export const PnlInputs = z.object({
  scenario: PnlScenarioKey,
  oda: OdaLevers,
  mob: MobLevers,
  engD: EngineDrivers,
  opexS3: S3OpexOverrides,
  scn: z.record(z.string(), ScnLine),
});
export type PnlInputs = z.infer<typeof PnlInputs>;

// ---------------------------------------------------------------------------
// Combined suite input
// ---------------------------------------------------------------------------

export const SuiteInputs = z.object({
  cf: CfInputs,
  pnl: PnlInputs,
});
export type SuiteInputs = z.infer<typeof SuiteInputs>;
