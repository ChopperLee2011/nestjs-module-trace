import { Injectable, Module } from "@nestjs/common";

import { SharedLogger, SharedModule } from "./shared.module";

@Injectable()
export class UsersService {
  constructor(private readonly logger: SharedLogger) {}

  onModuleInit(): void {
    this.logger.log("UsersService ready");
  }
}

@Module({
  imports: [SharedModule],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

