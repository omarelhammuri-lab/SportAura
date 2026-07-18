/**
 * @remat/suite — public API surface.
 *
 * A typed, tested financial engine for the REMAT FY26 Cash-Flow + P&L model.
 * Phase 1: domain model, Excel importers, scenario projection with golden-master
 * parity. See ROADMAP.md for what lands next.
 */
export * from "./model/index.js";
export * from "./engine/index.js";
export {
  importScenarioInputs,
  importPnlInputs,
  importSuite,
} from "./io/index.js";
