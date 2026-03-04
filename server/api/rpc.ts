import { Effect, Layer, String as Str } from "effect"
import { HttpRouter } from "effect/unstable/http"
import { RpcServer, RpcSerialization } from "effect/unstable/rpc"
import { SqliteClient, SqliteMigrator } from "@effect/sql-sqlite-node"
import { TodoRpc } from "@/shared/rpc"
import { TodoService } from "@/server/services/todo"

import * as migration001 from "@/server/migrations/001_create_todos"

const delay = Effect.sleep("500 millis")

// RPC handlers — yield* TodoService directly, no lazy singleton needed
const TodoRpcLayer = TodoRpc.toLayer({
  test: () => Effect.gen(function* () {
    yield* Effect.log("Test RPC called on server")
    return "hello"
  }),

  listTodos: () =>
    Effect.gen(function* () {
      yield* delay
      const svc = yield* TodoService
      return yield* svc.list
    }),

  createTodo: (input) =>
    Effect.gen(function* () {
      yield* delay
      const svc = yield* TodoService
      return yield* svc.create(input)
    }),

  updateTodo: (input) =>
    Effect.gen(function* () {
      yield* delay
      const svc = yield* TodoService
      return yield* svc.update(input)
    }),

  deleteTodo: (input) =>
    Effect.gen(function* () {
      yield* delay
      const svc = yield* TodoService
      return yield* svc.delete(input.id)
    }),
})

// Layer composition:
// SqliteClient.layer → migrations → TodoService → RPC handlers
// Swap SqliteClient.layer for D1Client.layer to deploy on Cloudflare
const SqlLive = SqliteClient.layer({
  filename: "todos.db",
  transformResultNames: Str.snakeToCamel,
})

const MigrationLive = SqliteMigrator.layer({
  loader: SqliteMigrator.fromRecord({
    "001_create_todos": migration001.default,
  }),
})

const RpcLive = RpcServer.layer(TodoRpc).pipe(
  Layer.provide(TodoRpcLayer),
)

const HttpProtocol = RpcServer.layerProtocolHttp({ path: "/api/rpc" }).pipe(
  Layer.provide(HttpRouter.layer),
)

const AppLayer = RpcLive.pipe(
  Layer.provideMerge(HttpProtocol),
  Layer.provide(RpcSerialization.layerNdjson),
  Layer.provide(TodoService.layer),
  Layer.provide(MigrationLive),
  Layer.provide(SqlLive),
)

const { handler } = HttpRouter.toWebHandler(AppLayer, {
  disableLogger: true,
})

export default defineEventHandler(async (event) => {
  try {
    const request = toWebRequest(event)
    const response = await handler(request)
    sendWebResponse(event, response)
  } catch (error) {
    console.error('RPC handler error:', error)
    throw error
  }
})
