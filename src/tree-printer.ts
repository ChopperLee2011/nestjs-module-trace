import { Inject, Injectable } from "@nestjs/common";
import chalk from "chalk";

import { MODULES_TRACE_OPTIONS } from "./constants";
import {
  ModulesTraceOptions,
  ModulesTraceReport,
  ModuleTreeNode,
} from "./interfaces";

@Injectable()
export class ModuleTreePrinter {
  constructor(
    @Inject(MODULES_TRACE_OPTIONS)
    private readonly options: ModulesTraceOptions,
  ) {}

  print(report: ModulesTraceReport): void {
    const logger = this.options.logger ?? console;
    const colorize = this.options.colorize !== false;
    const title = colorize
      ? chalk.cyan(`[ModulesTrace] Detected ${report.totalModules} modules.`)
      : `[ModulesTrace] Detected ${report.totalModules} modules.`;
    logger.log(title);

    report.roots.forEach((root, index) => {
      this.printNode({
        node: root,
        logger,
        prefix: "",
        isLast: index === report.roots.length - 1,
        colorize,
      });
    });

    if (report.roots.length === 0) {
      logger.log(
        colorize
          ? chalk.yellow("No modules discovered.")
          : "No modules discovered.",
      );
    }
  }

  private printNode(args: {
    node: ModuleTreeNode;
    logger: Pick<Console, "log">;
    prefix: string;
    isLast: boolean;
    colorize: boolean;
  }): void {
    const { node, logger, prefix, isLast, colorize } = args;
    const connector = `${prefix}${isLast ? "└─ " : "├─ "}`;
    logger.log(`${connector}${this.formatLabel(node, colorize)}`);

    const nextPrefix = `${prefix}${isLast ? "   " : "│  "}`;
    node.children.forEach((child, index) => {
      this.printNode({
        node: child,
        logger,
        prefix: nextPrefix,
        isLast: index === node.children.length - 1,
        colorize,
      });
    });
  }

  private formatLabel(node: ModuleTreeNode, colorize: boolean): string {
    const baseLabel = `${node.name}`;
    const details: string[] = [];

    if (node.children.length > 0) {
      details.push(`${node.children.length} imports`);
    }

    if (node.circular) {
      details.push("circular");
    }

    const suffix = details.length > 0 ? ` (${details.join(" | ")})` : "";
    const label = `${baseLabel}${suffix}`;

    if (!colorize) {
      return label;
    }

    if (node.circular) {
      return chalk.red(label);
    }

    if (node.children.length === 0) {
      return chalk.green(label);
    }

    return chalk.white(label);
  }
}
