/**
 * REMAT CLI — thin entry point for running the engine from the terminal.
 *
 *   npm run import   -- <Scenario_Inputs.xlsx> <PnL_Inputs.xlsx>
 *   npm run simulate -- <Scenario_Inputs.xlsx> <PnL_Inputs.xlsx>
 *
 * `import`   validates both workbooks and prints the typed input model.
 * `simulate` runs the Phase-1 projection for scenarios A & B and the P&L totals,
 *            clearly labelling the values still pending the Phase-1b cascade port.
 */
import { importScenarioInputs, importPnlInputs } from "../io/index.js";
import { projectScenario, pnlAllTotals, NotPortedError, simulateCashFlow } from "../engine/index.js";

const DEFAULT_CF = "test/fixtures/Scenario_Inputs.xlsx";
const DEFAULT_PNL = "test/fixtures/PnL_Inputs.xlsx";

async function main(): Promise<void> {
  const [cmd, cfPath = DEFAULT_CF, pnlPath = DEFAULT_PNL] = process.argv.slice(2);

  if (cmd === "import") {
    const cf = await importScenarioInputs(cfPath);
    const pnl = await importPnlInputs(pnlPath);
    console.log(JSON.stringify({ cf, pnl }, null, 2));
    return;
  }

  if (cmd === "simulate") {
    const cf = await importScenarioInputs(cfPath);
    const pnl = await importPnlInputs(pnlPath);

    for (const key of ["A", "B"] as const) {
      const input = cf[key];
      const proj = projectScenario(input);
      console.log(`\n── Scenario ${key} · ${input.label}`);
      console.log(`   opening cash : ${proj.opening}`);
      console.log(`   UCCC         : ${proj.uccc}`);
      console.log(`   revenue lines: ${JSON.stringify(proj.rev)}`);
      console.log(`   CoR lines    : ${JSON.stringify(proj.cor)}`);
      console.log(`   capex        : ${proj.capex.map((c) => `${c.id}=${c.h2}/${c.fin}`).join(" ")}`);
      try {
        const dyn = simulateCashFlow(input);
        console.log(`   waterfall    : open ${proj.opening} + inn ${dyn.inn} − out ${dyn.out}`);
      } catch (e) {
        if (e instanceof NotPortedError) {
          console.log(`   waterfall    : [pending Phase 1b — inflow/outflow cascade]`);
        } else {
          throw e;
        }
      }
    }

    console.log(`\n── P&L FY totals (SCN aggregation; S3 = approximate, see engine/pnl.ts)`);
    const totals = pnlAllTotals(pnl);
    for (const s of ["s1", "s2", "s3"] as const) {
      const t = totals[s];
      console.log(`   ${s}: rev ${t.rev}  cor ${t.cor}  gross ${t.gross}`);
    }
    return;
  }

  console.error("usage: remat <import|simulate> [Scenario_Inputs.xlsx] [PnL_Inputs.xlsx]");
  process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
