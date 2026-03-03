import { Effect, Layer } from "effect"
import { HttpRouter } from "effect/unstable/http"
import { RpcServer, RpcSerialization } from "effect/unstable/rpc"
import { TodoRpc } from "@/shared/rpc"
import { TodoService } from "@/server/services/todo"

// Lazy initialization of TodoService instance
// Otherwise our in-memory Ref will be reset between requests
let todoServiceInstance: typeof TodoService.Service | null = null

const getTodoServiceInstance = async () => {
  if (!todoServiceInstance) {
    todoServiceInstance = await Effect.runPromise(
      Effect.gen(function* () {
        return yield* TodoService
      }).pipe(
        Effect.provide(TodoService.layer)
      )
    )
  }
  return todoServiceInstance
}

// Define the RPC handler layer
const TodoRpcLayer = TodoRpc.toLayer({
  test: () => Effect.gen(function* () {
    yield* Effect.log("Test RPC called on server")
    return "hello"
  }),

  listTodos: () =>
    Effect.gen(function* () {
      const todoService = yield* Effect.promise(() => getTodoServiceInstance())
      return yield* todoService.list
    }),

  createTodo: (input) =>
    Effect.gen(function* () {
      const todoService = yield* Effect.promise(() => getTodoServiceInstance())
      return yield* todoService.create(input)
    }),

  updateTodo: (input) =>
    Effect.gen(function* () {
      const todoService = yield* Effect.promise(() => getTodoServiceInstance())
      return yield* todoService.update(input)
    }),

  deleteTodo: (input) =>
    Effect.gen(function* () {
      const todoService = yield* Effect.promise(() => getTodoServiceInstance())
      return yield* todoService.delete(input.id)
    }),
})

// Following the v4 pattern: RpcServer.layer -> provide handlers -> provide protocol
const RpcLive = RpcServer.layer(TodoRpc).pipe(
  Layer.provide(TodoRpcLayer),
)

const HttpProtocol = RpcServer.layerProtocolHttp({ path: "/api/rpc" }).pipe(
  Layer.provide(HttpRouter.layer),
)

const AppLayer = RpcLive.pipe(
  Layer.provideMerge(HttpProtocol),
  Layer.provide(RpcSerialization.layerNdjson),
)

// Create a persistent web handler (survives across requests)
const { handler } = HttpRouter.toWebHandler(AppLayer, {
  disableLogger: true,
})

// Export the handler for all HTTP methods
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
