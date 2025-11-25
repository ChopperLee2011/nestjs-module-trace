import { Inject, Injectable } from "@nestjs/common";
import { ModulesContainer } from "@nestjs/core";
import { Module as NestContainerModule } from "@nestjs/core/injector/module";

import { MODULES_TRACE_OPTIONS } from "./constants";
import {
  ModulesTraceOptions,
  ModulesTraceReport,
  ModuleTreeNode,
} from "./interfaces";

type ModuleToken = string | symbol | object | ((...args: unknown[]) => unknown);

@Injectable()
export class ModuleGraphBuilder {
  constructor(
    private readonly modulesContainer: ModulesContainer,
    @Inject(MODULES_TRACE_OPTIONS)
    private readonly options: ModulesTraceOptions,
  ) {}

  build(maxDepth?: number): ModulesTraceReport {
    const includeInternals = this.options.includeInternals ?? false;
    const excludeNames = new Set(this.options.excludeModuleNames ?? []);
    const modules = Array.from(this.modulesContainer.values()).filter(
      (moduleRef) =>
        shouldKeepModule({ moduleRef, includeInternals, excludeNames }),
    );
    const totalModules = modules.length;

    const childrenMap = new Map<ModuleToken, NestContainerModule[]>();
    const parentMap = new Map<ModuleToken, Set<ModuleToken>>();

    modules.forEach((mod) => {
      const children = Array.from(mod.imports.values()).filter((child) =>
        shouldKeepModule({ moduleRef: child, includeInternals, excludeNames }),
      );
      childrenMap.set(mod.token, children);

      children.forEach((child) => {
        const parents = parentMap.get(child.token) ?? new Set<ModuleToken>();
        parents.add(mod.token);
        parentMap.set(child.token, parents);
      });
    });

    const rootCandidates = modules.filter((mod) => !parentMap.has(mod.token));
    const roots = rootCandidates.length > 0 ? rootCandidates : modules;

    const adjacencyList: Record<string, string[]> = {};
    childrenMap.forEach((children, token) => {
      adjacencyList[toId(token)] = children.map((child) => toId(child.token));
    });

    const treeRoots = roots.map((root) =>
      this.walk({
        module: root,
        childrenMap,
        parentMap,
        maxDepth,
        depth: 0,
        visited: new Set(),
      }),
    );

    return {
      totalModules,
      roots: dedupeTreeRoots(treeRoots),
      adjacencyList,
    };
  }

  private walk(args: {
    module: NestContainerModule;
    childrenMap: Map<ModuleToken, NestContainerModule[]>;
    parentMap: Map<ModuleToken, Set<ModuleToken>>;
    maxDepth?: number;
    depth: number;
    visited: Set<ModuleToken>;
  }): ModuleTreeNode {
    const { module, childrenMap, parentMap, maxDepth, depth, visited } = args;
    const id = toId(module.token);
    const parents = Array.from(parentMap.get(module.token) ?? []).map(toId);
    const hasVisited = visited.has(module.token);

    const node: ModuleTreeNode = {
      id,
      name: getModuleName(module),
      depth,
      circular: hasVisited,
      parents,
      children: [],
    };

    if (hasVisited) {
      return node;
    }

    if (maxDepth !== undefined && depth >= maxDepth) {
      return node;
    }

    const nextVisited = new Set(visited);
    nextVisited.add(module.token);

    const children = childrenMap.get(module.token) ?? [];
    node.children = children.map((child) =>
      this.walk({
        module: child,
        childrenMap,
        parentMap,
        maxDepth,
        depth: depth + 1,
        visited: nextVisited,
      }),
    );

    return node;
  }
}

const toId = (token: ModuleToken): string => {
  if (typeof token === "string") {
    return formatTokenString(token);
  }

  if (typeof token === "symbol") {
    return token.description
      ? `Symbol(${token.description})`
      : token.toString();
  }

  if (typeof token === "function" && token.name) {
    return token.name;
  }

  return Object.prototype.toString.call(token);
};

const getModuleName = (moduleRef: NestContainerModule): string => {
  if (moduleRef.metatype?.name) {
    return moduleRef.metatype.name;
  }

  return toId(moduleRef.token);
};

const dedupeTreeRoots = (nodes: ModuleTreeNode[]): ModuleTreeNode[] => {
  const seen = new Set<string>();
  const unique: ModuleTreeNode[] = [];

  nodes.forEach((node) => {
    if (seen.has(node.id)) {
      return;
    }
    seen.add(node.id);
    unique.push(node);
  });

  return unique;
};

const HASH_HEX_REGEX = /^[a-f0-9]{32,}$/i;

const formatTokenString = (value: string): string => {
  if (HASH_HEX_REGEX.test(value)) {
    return `md5(${shortenHash(value)})`;
  }

  return value;
};

const shortenHash = (hash: string): string => {
  if (hash.length <= 12) {
    return hash;
  }

  const head = hash.slice(0, 6);
  const tail = hash.slice(-4);
  return `${head}…${tail}`;
};

const INTERNAL_MODULE_NAMES = new Set([
  "InternalCoreModule",
  "InternalProvidersModule",
  "InternalTestingModule",
  "DiscoveryModule",
]);

const shouldKeepModule = ({
  moduleRef,
  includeInternals,
  excludeNames,
}: {
  moduleRef: NestContainerModule;
  includeInternals: boolean;
  excludeNames: Set<string>;
}): boolean => {
  const name = moduleRef.metatype?.name;
  if (!name) {
    return true;
  }

  if (excludeNames.has(name)) {
    return false;
  }

  if (!includeInternals && INTERNAL_MODULE_NAMES.has(name)) {
    return false;
  }

  return true;
};
