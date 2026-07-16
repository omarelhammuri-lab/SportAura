import { importScenarioInputs } from "./importScenarioInputs.js";
import { importPnlInputs } from "./importPnlInputs.js";
import type { SuiteInputs } from "../model/inputs.js";

export { importScenarioInputs } from "./importScenarioInputs.js";
export { importPnlInputs } from "./importPnlInputs.js";
export * from "./xlsx.js";

/** Load both workbooks into the combined, validated suite input model. */
export async function importSuite(
  scenarioInputsPath: string,
  pnlInputsPath: string,
): Promise<SuiteInputs> {
  const [cf, pnl] = await Promise.all([
    importScenarioInputs(scenarioInputsPath),
    importPnlInputs(pnlInputsPath),
  ]);
  return { cf, pnl };
}
