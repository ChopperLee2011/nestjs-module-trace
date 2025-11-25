import { Inject, Injectable, OnModuleInit } from "@nestjs/common";

import { DEFAULT_TRACE_OPTIONS, MODULES_TRACE_OPTIONS } from "./constants";
import {
  ModulesTraceOptions,
  ModulesTraceReport,
  ModuleTreeNode,
} from "./interfaces";
import { ModuleGraphBuilder } from "./module-graph.builder";
import { ModuleTreeMarkdownRenderer } from "./tree-markdown.renderer";
import { ModuleTreePrinter } from "./tree-printer";

@Injectable()
export class ModulesTraceService implements OnModuleInit {
  private cachedReport?: ModulesTraceReport;

  constructor(
    private readonly graphBuilder: ModuleGraphBuilder,
    private readonly treePrinter: ModuleTreePrinter,
    private readonly markdownRenderer: ModuleTreeMarkdownRenderer,
    @Inject(MODULES_TRACE_OPTIONS)
    private readonly options: ModulesTraceOptions = DEFAULT_TRACE_OPTIONS,
  ) {}

  onModuleInit(): void {
    if (this.options.autoLog) {
      this.printSummary();
    }
  }

  /**
   * Returns the number of modules registered inside the Nest container.
   */
  getModuleCount(forceRefresh = false): number {
    return this.getReport(forceRefresh).totalModules;
  }

  /**
   * Returns the module tree structure.
   */
  getModuleTree(forceRefresh = false): ModuleTreeNode[] {
    return this.getReport(forceRefresh).roots;
  }

  /**
   * Prints the module tree to the configured logger.
   */
  printSummary(forceRefresh = false): void {
    const report = this.getReport(forceRefresh);
    this.treePrinter.print(report);
  }

  /**
   * Returns a Markdown-friendly representation of the module tree.
   */
  toMarkdown(forceRefresh = false): string {
    const report = this.getReport(forceRefresh);
    return this.markdownRenderer.render(report);
  }

  /**
   * Clears the cached topology so the next call recomputes the graph.
   */
  invalidate(): void {
    this.cachedReport = undefined;
  }

  private getReport(forceRefresh = false): ModulesTraceReport {
    if (!this.cachedReport || forceRefresh) {
      this.cachedReport = this.graphBuilder.build(this.options.maxDepth);
    }

    return this.cachedReport;
  }
}
