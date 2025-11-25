import { Injectable, Module } from "@nestjs/common";

@Injectable()
export class SharedLogger {
  log(message: string): void {
    // eslint-disable-next-line no-console
    console.log(`[SharedLogger] ${message}`);
  }
}

@Module({
  providers: [SharedLogger],
  exports: [SharedLogger],
})
export class SharedModule {}

