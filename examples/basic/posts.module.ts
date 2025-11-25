import { Injectable, Module } from "@nestjs/common";

import { SharedLogger, SharedModule } from "./shared.module";

@Injectable()
export class PostsService {
  constructor(private readonly logger: SharedLogger) {}

  onModuleInit(): void {
    this.logger.log("PostsService ready");
  }
}

@Module({
  imports: [SharedModule],
  providers: [PostsService],
  exports: [PostsService],
})
export class PostsModule {}

