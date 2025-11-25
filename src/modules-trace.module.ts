import { DynamicModule, Global, Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { DEFAULT_TRACE_OPTIONS, MODULES_TRACE_OPTIONS } from "./constants";
import { ModulesTraceOptions } from "./interfaces";
import { ModuleGraphBuilder } from "./module-graph.builder";
import { ModulesTraceService } from "./modules-trace.service";
import { ModuleTreeMarkdownRenderer } from "./tree-markdown.renderer";
import { ModuleTreePrinter } from "./tree-printer";

@Global()
@Module({
  imports: [DiscoveryModule],
  providers: [
    ModuleGraphBuilder,
    ModuleTreePrinter,
    ModuleTreeMarkdownRenderer,
    ModulesTraceService,
    {
      provide: MODULES_TRACE_OPTIONS,
      useValue: DEFAULT_TRACE_OPTIONS,
    },
  ],
  exports: [ModulesTraceService, ModuleTreeMarkdownRenderer],
})
export class ModulesTraceModule {
  static forRoot(options: ModulesTraceOptions = {}): DynamicModule {
    return {
      module: ModulesTraceModule,
      providers: [
        {
          provide: MODULES_TRACE_OPTIONS,
          useValue: {
            ...DEFAULT_TRACE_OPTIONS,
            ...options,
            logger: options.logger ?? DEFAULT_TRACE_OPTIONS.logger,
          },
        },
      ],
      exports: [ModulesTraceService],
    };
  }
}
