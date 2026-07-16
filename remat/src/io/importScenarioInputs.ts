/**
 * Import `Scenario_Inputs.xlsx` → typed {@link CfInputs}.
 *
 * Faithful re-implementation of the *parsing* half of the legacy
 * `apply_cf_inputs.py` (the HTML-patching half is deliberately dropped — the
 * engine consumes this model directly). Column layout, per the workbook:
 *   B = machine-read key · D = Scenario A · E = Scenario B · rows 5+.
 */
import {
  CfInputs,
  CAPEX_ITEMS,
  Financing,
  type CapexItem,
  type CapexLine,
  type CfCapex,
  type CfOpex,
  type CfScenarioInput,
} from "../model/inputs.js";
import { asNumber, asString, cellValue, isBlank, openWorkbook, requireSheet } from "./xlsx.js";

const KEY_COL = 2; // B
const A_COL = 4; // D
const B_COL = 5; // E

type Pair = { a: unknown; b: unknown };

function readKeyedRows(path: string, sheet: string): Promise<Map<string, Pair>> {
  return openWorkbook(path).then((wb) => {
    const ws = requireSheet(wb, sheet);
    const vals = new Map<string, Pair>();
    for (let r = 5; r <= ws.rowCount; r++) {
      const key = cellValue(ws, r, KEY_COL);
      if (isBlank(key)) continue;
      const k = String(key).trim();
      if (k.startsWith("#")) continue;
      vals.set(k, { a: cellValue(ws, r, A_COL), b: cellValue(ws, r, B_COL) });
    }
    return vals;
  });
}

function financing(v: unknown): Financing {
  return Financing.parse(asString(v, "cash"));
}

function buildScenario(vals: Map<string, Pair>, side: "a" | "b"): CfScenarioInput {
  const pick = (k: string): unknown => vals.get(k)?.[side] ?? null;
  const num = (k: string): number => asNumber(pick(k), 0);

  const rev = {
    odan: num("rev.odan"),
    muth: num("rev.muth"),
    dtsc: num("rev.dtsc"),
    mobi: num("rev.mobi"),
    bpne: num("rev.bpne"),
    ps: num("rev.ps"),
    mli: num("rev.mli"),
  };

  const cor = {
    oda: num("cor.oda"),
    odan: num("cor.odan"),
    muth: num("cor.muth"),
    dtsc: num("cor.dtsc"),
    mobi: num("cor.mobi"),
    bp: num("cor.bp"),
  };

  const opexKeys = ["sal", "profsvc", "rent", "it", "ga", "mkt", "comm"] as const;
  const opexBlank = opexKeys.every((k) => isBlank(pick(`opex.${k}`)));
  const opex: CfOpex = opexBlank
    ? null
    : {
        sal: num("opex.sal"),
        profsvc: num("opex.profsvc"),
        rent: num("opex.rent"),
        it: num("opex.it"),
        ga: num("opex.ga"),
        mkt: num("opex.mkt"),
        comm: num("opex.comm"),
      };

  const capex = Object.fromEntries(
    CAPEX_ITEMS.map((item: CapexItem): [CapexItem, CapexLine] => [
      item,
      { value: num(`capex.${item}.v`), financing: financing(pick(`capex.${item}.f`)) },
    ]),
  ) as CfCapex;

  return {
    label: asString(pick("meta.label")),
    sub: asString(pick("meta.sub")),
    rev,
    cor,
    opex,
    capex,
    uccc: { value: num("uccc.v"), financing: financing(pick("uccc.f")) },
    amanah: {
      h2Total: num("amanah.h2_total"),
      stl2: num("amanah.stl2"),
      cash: num("amanah.cash"),
      month: asString(pick("amanah.month")),
      settlePct: num("amanah.settle_pct"),
    },
  };
}

export async function importScenarioInputs(path: string): Promise<CfInputs> {
  const vals = await readKeyedRows(path, "Scenario_Inputs");
  return CfInputs.parse({
    A: buildScenario(vals, "a"),
    B: buildScenario(vals, "b"),
  });
}
