import { ModulesTraceOptions } from "./interfaces";

export const MODULES_TRACE_OPTIONS = Symbol("MODULES_TRACE_OPTIONS");

export const DEFAULT_TRACE_OPTIONS: ModulesTraceOptions = {
  autoLog: false,
  colorize: true,
  maxDepth: undefined,
  includeInternals: false,
  excludeModuleNames: ["ModulesTraceModule"],
  logger: console,
};
