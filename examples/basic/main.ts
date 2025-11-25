import "reflect-metadata";

import { NestFactory } from "@nestjs/core";

import { ModulesTraceService } from "../../src";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ["error", "warn"],
  });

  const trace = app.get(ModulesTraceService);
  trace.printSummary();

  // eslint-disable-next-line no-console
  console.log(
    `[Example] Total modules detected: ${trace.getModuleCount()}`,
  );

  await app.close();
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

