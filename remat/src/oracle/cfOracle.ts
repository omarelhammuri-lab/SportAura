/**
 * Cash-flow ORACLE — runs the legacy `cf_inner.html` engine headlessly and
 * extracts its full computed state.
 *
 * Why this exists: the legacy engine is ~1,500 lines of dense (but readable) JS
 * bound to dozens of DOM inputs with many constants baked into the page. Before
 * that logic is re-derived in pure TypeScript, we *pin* its behaviour as an
 * executable characterization oracle (Feathers, "Working Effectively with Legacy
 * Code"). The oracle:
 *
 *   - turns the engine into a deterministic, headless computation service —
 *     already an upgrade over "a human rebuilds it in a chat";
 *   - replaces the ad-hoc `extract_states.py` with a typed, schema-validated
 *     extractor (same field expressions, so the numbers are identical);
 *   - provides ground-truth intermediates so the pure-TS port (Phase 1b) can be
 *     verified slice-by-slice against unlimited inputs, not just two goldens.
 *
 * It drives the built-in Scenario A/B presets, which apply `SCENARIO_DEFS` — the
 * exact data our `CfInputs` importer already captures.
 */
import { chromium, type Browser } from "playwright";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ScenarioState, type ScenarioState as TScenarioState } from "../model/outputs.js";

/** Pre-installed Chromium in this environment (pinned to avoid a version download). */
export const CHROMIUM_EXECUTABLE = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";

/** The committed legacy engine document. */
export const CF_ENGINE_URL =
  "file://" + fileURLToPath(new URL("../../legacy/engine/cf_inner.html", import.meta.url));

export type ScenarioKey = "A" | "B";

/** True when the headless browser needed by the oracle is available. */
export function oracleAvailable(): boolean {
  return existsSync(CHROMIUM_EXECUTABLE);
}

/**
 * Extraction expression, ported verbatim from the legacy `extract_states.py`, so
 * oracle output is bit-identical to the historical `states.json`. It is passed to
 * `page.evaluate` as a *string* (not a function reference) on purpose: bundlers
 * inject name-keeping helpers into passed functions that the page has no
 * definition for. Globals (`Chart`, `calcMonthly`, `g`, `OPEX_OUT_LINES`, …) are
 * provided by the engine document.
 */
const EXTRACT_JS = /* js */ `(() => {
  const r1 = v => Math.round(v * 10) / 10;
  const c = Chart.getChart(document.getElementById('wf-highlevel'));
  const d0 = c.data.datasets[0].data, d1 = c.data.datasets[1].data;
  const wf = {
    open: r1(d0[0][1]),
    inn: r1((d0[1][1] - d0[1][0]) + (d1[1] ? d1[1][1] - d1[1][0] : 0)),
    out: r1((d0[2][1] - d0[2][0]) + (d1[2] ? d1[2][1] - d1[2][0] : 0)),
    close: r1(d0[3][1]),
  };
  const monChart = Chart.getChart(document.getElementById('ch'));
  const monthly = monChart.data.datasets.find(d => d.label === 'Scenario')
    .data.map(v => r1(Array.isArray(v) ? v[1] : v)).slice(6);
  const m = calcMonthly();
  const opex = OPEX_OUT_LINES.map(l => {
    const baseH2 = l.bucket
      ? (m.opxBuckets[l.bucket] ? m.opxBuckets[l.bucket].sim : 0)
      : ((parseFloat(g(l.input).value) || 0) * FM);
    const carry = (pipeCarryOn && OPEX_PIPE[l.id]) ? OPEX_PIPE[l.id].exp : 0;
    return { id: l.id, h2: r1(baseH2 + carry) };
  });
  const capex = CAPEX_CATEGORIES.map(cat => ({
    id: cat.id,
    h2: r1(parseFloat(g('cxo-sl-' + cat.id).value)),
    fin: (g('cxo-fin-' + cat.id) || g('cxfin-' + cat.id) || {}).value,
  }));
  const rev = Object.assign({}, revOverrideH2);
  const cor = Object.assign({}, corOverrideH2);
  const uccc = parseFloat(g('uc-capex').value);
  const mtl2 = (document.body.innerText.match(/MTL II[^\\d]*([\\d.]+)\\s*\\/\\s*300/) || [])[1];
  return { wf, monthly, opex, capex, rev, cor, uccc, mtl2 };
})()`;

const loadExpr = (key: ScenarioKey): string => `loadScenario${key}()`;

export interface OracleOptions {
  /** ms to wait after load / after applying a scenario (charts + render). */
  settleMs?: number;
  /** verify each scenario is reproducible (load twice, compare) — default true. */
  reproCheck?: boolean;
}

/**
 * Compute the full state for the requested scenarios by driving the real engine.
 * Output is validated against the {@link ScenarioState} schema before return.
 */
export async function computeStatesViaOracle(
  scenarios: ScenarioKey[] = ["A", "B"],
  opts: OracleOptions = {},
): Promise<Record<ScenarioKey, TScenarioState>> {
  const settle = opts.settleMs ?? 1200;
  const reproCheck = opts.reproCheck ?? true;
  if (!oracleAvailable()) {
    throw new Error(`Chromium not found at ${CHROMIUM_EXECUTABLE}; oracle unavailable.`);
  }

  let browser: Browser | null = null;
  try {
    browser = await chromium.launch({ executablePath: CHROMIUM_EXECUTABLE });
    const page = await browser.newPage({ viewport: { width: 1700, height: 2400 } });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto(CF_ENGINE_URL);
    await page.waitForTimeout(Math.max(settle, 3000));

    const out = {} as Record<ScenarioKey, TScenarioState>;
    for (const key of scenarios) {
      await page.evaluate(loadExpr(key));
      await page.waitForTimeout(settle);
      const snap = ScenarioState.parse(await page.evaluate(EXTRACT_JS));

      if (reproCheck) {
        await page.evaluate(loadExpr(key));
        await page.waitForTimeout(settle);
        const again = ScenarioState.parse(await page.evaluate(EXTRACT_JS));
        if (JSON.stringify(again) !== JSON.stringify(snap)) {
          throw new Error(`Scenario ${key} is not reproducible via the oracle`);
        }
      }
      out[key] = snap;
    }

    if (errors.length) {
      throw new Error(`engine raised ${errors.length} page error(s): ${errors.slice(0, 3).join(" | ")}`);
    }
    return out;
  } finally {
    if (browser) await browser.close();
  }
}
