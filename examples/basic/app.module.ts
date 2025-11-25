import { Module } from "@nestjs/common";

import { ModulesTraceModule } from "../../src";
import { PostsModule } from "./posts.module";
import { ReportsModule } from "./reports.module";
import { SharedModule } from "./shared.module";
import { UsersModule } from "./users.module";

@Module({
  imports: [
    ModulesTraceModule.forRoot({
      autoLog: true,
      maxDepth: 5,
    }),
    SharedModule,
    UsersModule,
    PostsModule,
    ReportsModule,
  ],
})
export class AppModule {}

