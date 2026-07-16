/**
 * Thin, typed helpers over ExcelJS for reading the REMAT input workbooks.
 *
 * The legacy pipeline read these workbooks with openpyxl inside Python scripts
 * that *also* regex-patched HTML. Here reading is a small, pure step that yields
 * the typed input model and nothing else — no side effects, no HTML.
 */
import ExcelJS from "exceljs";

export async function openWorkbook(path: string): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);
  return wb;
}

export function requireSheet(
  wb: ExcelJS.Workbook,
  name: string,
): ExcelJS.Worksheet {
  const ws = wb.getWorksheet(name);
  if (!ws) throw new Error(`worksheet "${name}" not found in workbook`);
  return ws;
}

/** Extract a plain cell value, unwrapping ExcelJS formula/rich-text results. */
export function cellValue(ws: ExcelJS.Worksheet, row: number, col: number): unknown {
  const v = ws.getCell(row, col).value;
  if (v === null || v === undefined) return null;
  if (typeof v === "object") {
    // formula cell -> use cached result; rich text -> concatenate runs
    const anyV = v as unknown as Record<string, unknown>;
    if ("result" in anyV) return anyV.result ?? null;
    if ("text" in anyV) return anyV.text ?? null;
    if ("richText" in anyV && Array.isArray(anyV.richText)) {
      return (anyV.richText as { text: string }[]).map((r) => r.text).join("");
    }
  }
  return v;
}

export function asString(v: unknown, fallback = ""): string {
  if (v === null || v === undefined || v === "") return fallback;
  return String(v).trim();
}

export function asNumber(v: unknown, fallback = 0): number {
  if (v === null || v === undefined || v === "") return fallback;
  const n = typeof v === "number" ? v : Number(String(v).replace(/,/g, ""));
  if (Number.isNaN(n)) throw new Error(`expected a number, got ${JSON.stringify(v)}`);
  return n;
}

export function isBlank(v: unknown): boolean {
  return v === null || v === undefined || v === "";
}

/** Interpret a 0/1 (or truthy) cell as a boolean. */
export function asBool(v: unknown): boolean {
  if (isBlank(v)) return false;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  const s = String(v).trim().toLowerCase();
  return s === "1" || s === "true" || s === "yes";
}
