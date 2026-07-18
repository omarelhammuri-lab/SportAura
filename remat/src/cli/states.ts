/**
 * Regenerate `states.json` from the legacy engine via the headless oracle.
 *
 *   npm run states            # prints the computed A/B states as JSON
 *   npm run states -- --write <path>   # also writes them to <path>
 *
 * This replaces the legacy `extract_states.py` chat-ops step with a deterministic,
 * schema-validated program. It is the interim source of truth for downstream
 * deliverables until the pure-TS cascade port lands.
 */
import { writeFileSync } from "node:fs";
import { computeStatesViaOracle, oracleAvailable } from "../oracle/index.js";

async function main(): Promise<void> {
  if (!oracleAvailable()) {
    console.error("Chromium not available — cannot run the oracle in this environment.");
    process.exit(2);
  }
  const args = process.argv.slice(2);
  const writeIdx = args.indexOf("--write");
  const outPath = writeIdx >= 0 ? args[writeIdx + 1] : undefined;

  const states = await computeStatesViaOracle(["A", "B"]);
  const doc = { ...states, _errors: [] as string[] };
  const json = JSON.stringify(doc, null, 1);

  if (outPath) {
    writeFileSync(outPath, json + "\n");
    console.error(`wrote ${outPath}`);
  }
  console.log(json);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
