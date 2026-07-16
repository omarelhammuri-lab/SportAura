/**
 * Import `PnL_Inputs.xlsx` → typed {@link PnlInputs}.
 *
 * Re-implements the parsing half of the legacy `apply_pnl_inputs.py`. The
 * `engD.json` cell is a free-form JSON5 object (unquoted keys, single quotes) so
 * a planner can edit values in place; we parse it with JSON5 rather than the
 * legacy regex-then-JSON.parse trick.
 */
import JSON5 from "json5";
import {
  PNL_LINES,
  PnlInputs,
  type EngineDrivers,
  type PnlLine,
  type ScnLine,
} from "../model/inputs.js";
import {
  asBool,
  asNumber,
  asString,
  cellValue,
  isBlank,
  openWorkbook,
  requireSheet,
} from "./xlsx.js";

const KEY_COL = 2; // B
const VAL_COL = 4; // D

export async function importPnlInputs(path: string): Promise<PnlInputs> {
  const wb = await openWorkbook(path);
  const ws = requireSheet(wb, "PnL_Inputs");

  const kv = new Map<string, unknown>();
  const scn: Record<string, ScnLine> = {};
  const lineSet = new Set<string>(PNL_LINES);

  for (let r = 5; r <= ws.rowCount; r++) {
    const rawKey = cellValue(ws, r, KEY_COL);
    if (isBlank(rawKey)) continue;
    const key = String(rawKey).trim();

    if (key.includes(".") || key === "scenario" || key === "engD.json") {
      kv.set(key, cellValue(ws, r, VAL_COL));
    }

    if (lineSet.has(key)) {
      scn[key] = {
        s1: { rev: asNumber(cellValue(ws, r, 4)), cor: asNumber(cellValue(ws, r, 5)) },
        s2: { rev: asNumber(cellValue(ws, r, 6)), cor: asNumber(cellValue(ws, r, 7)) },
        s3: { rev: asNumber(cellValue(ws, r, 8)), cor: asNumber(cellValue(ws, r, 9)) },
      };
    }
  }

  const num = (k: string, d = 0): number => asNumber(kv.get(k), d);

  const engRaw = asString(kv.get("engD.json"));
  let engD: EngineDrivers;
  try {
    engD = JSON5.parse(engRaw) as EngineDrivers;
  } catch (e) {
    throw new Error(`engD.json is not valid JSON5: ${(e as Error).message}`);
  }

  const opexCat = ["sal", "rent", "ga", "profsvc", "it", "mkt", "comm"] as const;
  const opexS3 = Object.fromEntries(
    opexCat.map((c) => {
      const v = kv.get(`opexS3.${c}`);
      return [c, isBlank(v) ? null : asNumber(v)];
    }),
  ) as PnlInputs["opexS3"];

  return PnlInputs.parse({
    scenario: asString(kv.get("scenario"), "s3"),
    oda: {
      h2coll: num("oda.h2coll", 879),
      magWaiver: asBool(kv.get("oda.magWaiver")),
      magStart: Math.round(num("oda.magStart", 7)),
      spvG: num("oda.spvG"),
      blWaiver: asBool(kv.get("oda.blWaiver")),
      blStart: Math.round(num("oda.blStart", 7)),
    },
    mob: {
      target: asBool(kv.get("mob.target")),
      gross: num("mob.gross", 57.16),
      partner: num("mob.partner", 47.28),
      indirect: num("mob.indirect", 11.0),
      amanah: num("mob.amanah", 70.0),
    },
    engD,
    opexS3,
    scn: scn as Record<PnlLine, ScnLine>,
  });
}
