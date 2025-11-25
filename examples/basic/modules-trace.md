# NestJS Modules Trace

- Total modules: 5
- Root modules: 1

## Module Tree

- AppModule (4 imports)
  - SharedModule
  - UsersModule (1 imports)
    - SharedModule
  - PostsModule (1 imports)
    - SharedModule
  - ReportsModule (2 imports)
    - UsersModule (1 imports)
      - SharedModule
    - PostsModule (1 imports)
      - SharedModule