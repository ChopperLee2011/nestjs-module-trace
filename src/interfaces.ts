export interface ModulesTraceOptions {
  /**
   * Automatically logs the module tree once the Nest container boots.
   */
  autoLog?: boolean;
  /**
   * Disable ANSI colors in the console output.
   */
  colorize?: boolean;
  /**
   * Maximum depth to traverse when building the module tree.
   * Leave undefined to traverse the entire graph.
   */
  maxDepth?: number;
  /**
   * Whether to keep Nest internal modules (DiscoveryModule, InternalCoreModule, etc.)
   * in the final report. Defaults to false so only business modules show up.
   */
  includeInternals?: boolean;
  /**
   * A list of module class names that should be excluded from the output (e.g., utility modules).
   */
  excludeModuleNames?: string[];
  /**
   * Custom logger implementation. Defaults to the global console.
   */
  logger?: {
    log: (...args: any[]) => void;
    warn?: (...args: any[]) => void;
  };
}

export interface ModuleTreeNode {
  id: string;
  name: string;
  depth: number;
  circular: boolean;
  parents: string[];
  children: ModuleTreeNode[];
}

export interface ModulesTraceReport {
  totalModules: number;
  roots: ModuleTreeNode[];
  adjacencyList: Record<string, string[]>;
}
