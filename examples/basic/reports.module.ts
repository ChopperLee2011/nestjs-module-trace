import { Injectable, Module } from "@nestjs/common";

import { PostsModule, PostsService } from "./posts.module";
import { UsersModule, UsersService } from "./users.module";

@Injectable()
export class ReportsService {
  constructor(
    private readonly users: UsersService,
    private readonly posts: PostsService,
  ) {}

  onModuleInit(): void {
    // eslint-disable-next-line no-console
    console.log(
      `[ReportsService] Ready with users + posts (${Boolean(this.users)} ${Boolean(this.posts)})`,
    );
  }
}

@Module({
  imports: [UsersModule, PostsModule],
  providers: [ReportsService],
})
export class ReportsModule {}

