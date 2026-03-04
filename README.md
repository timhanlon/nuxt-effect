# Nuxt + Effect

An exploration of what a full-stack Nuxt / Effect app might look like.

Nuxt 4 + Effect 4 beta.

- Type-safe RPC from client to server via `effect/unstable/rpc`
- SQLite persistence via `@effect/sql-sqlite-node` — swap `SqlLive` for Postgres, D1, etc.
- Reactive queries that auto-refetch when mutations invalidate matching keys
- Optimistic mutations
- Shared `ManagedRuntime` so all composables use a single Reactivity instance
- `useTodoClient` hides all RPC wiring