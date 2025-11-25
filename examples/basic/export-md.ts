import "reflect-metadata";

import { writeFile } from "node:fs/promises";
import path from "node:path";

import { NestFactory } from "@nestjs/core";

import { ModulesTraceService } from "../../src";
import { AppModule } from "./app.module";

async function exportMarkdown(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ["error", "warn"],
  });

  const trace = app.get(ModulesTraceService);
  const markdown = trace.toMarkdown();

  const targetPath = path.resolve(__dirname, "modules-trace.md");
  await writeFile(targetPath, markdown, "utf8");

  // eslint-disable-next-line no-console
  console.log(`[Example] Markdown exported to ${targetPath}`);

  await app.close();
}

exportMarkdown().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

