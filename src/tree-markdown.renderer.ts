import { Injectable } from "@nestjs/common";

import { ModulesTraceReport, ModuleTreeNode } from "./interfaces";

@Injectable()
export class ModuleTreeMarkdownRenderer {
  render(report: ModulesTraceReport): string {
    const lines: string[] = [
      "# NestJS Modules Trace",
      "",
      `- Total modules: ${report.totalModules}`,
      `- Root modules: ${report.roots.length}`,
      "",
      "## Module Tree",
      "",
    ];

    if (report.roots.length === 0) {
      lines.push("_No modules discovered._");
      return lines.join("\n");
    }

    report.roots.forEach((root) => {
      this.renderNode(root, 0, lines);
    });

    return lines.join("\n");
  }

  private renderNode(
    node: ModuleTreeNode,
    depth: number,
    lines: string[],
  ): void {
    const indent = "  ".repeat(depth);
    const label = `${indent}- ${this.formatLabel(node)}`;
    lines.push(label);

    node.children.forEach((child) => this.renderNode(child, depth + 1, lines));
  }

  private formatLabel(node: ModuleTreeNode): string {
    const tokens: string[] = [];

    if (node.children.length > 0) {
      tokens.push(`${node.children.length} imports`);
    }

    if (node.circular) {
      tokens.push("circular");
    }

    if (tokens.length === 0) {
      return node.name;
    }

    return `${node.name} (${tokens.join(" | ")})`;
  }
}
