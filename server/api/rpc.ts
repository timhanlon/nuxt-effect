import { Effect, Logger, Layer } from "effect"
import { RpcServer, RpcSerialization } from "@effect/rpc"
import { HttpApp } from "@effect/platform"
import { TodoRpc } from "@/shared/rpc"
import { TodoService } from "@/server/services/todo"

export const LoggerLayer = Logger.add(
  Logger.make(({ logLevel, message }) => {
    globalThis.console.log(`[${logLevel.label}] ${message}`);
  })
);

// Lazy initialization of TodoService instance
// Otherwise our in-memory Ref will be reset between requests
let todoServiceInstance: Awaited<ReturnType<typeof TodoService.make>> | null = null

const getTodoServiceInstance = async () => {
  if (!todoServiceInstance) {
    todoServiceInstance = await Effect.runPromise(
      Effect.scoped(
        Effect.gen(function* () {
          return yield* TodoService
        }).pipe(
          Effect.provide(TodoService.Default)
        )
      )
    )
  }
  return todoServiceInstance
}

// Define the RPC layer that implements our Todo procedures
const TodoRpcLayer = TodoRpc.toLayer({
  test: () => Effect.gen(function* () {
    yield* Effect.log("Test RPC called on server");
    return yield* Effect.succeed('hello')
  }).pipe(Effect.provide(LoggerLayer)),
  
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

// Export the handler for all HTTP methods  
export default defineEventHandler(async (event) => {
  try {
    const request = toWebRequest(event)

    const program = Effect.gen(function* () {
      const httpApp = yield* RpcServer.toHttpApp(TodoRpc)
      const webHandler = HttpApp.toWebHandler(httpApp)
      const response = yield* Effect.promise(() => webHandler(request))
      return response
    })
    
    const response = await Effect.runPromise(
      program.pipe(
        Effect.provide(RpcServer.layerProtocolHttp({ path: "/api/rpc" })),
        Effect.provide(RpcSerialization.layerNdjson),
        Effect.provide(TodoRpcLayer),
        Effect.scoped
      )
    )
    
    sendWebResponse(event, response)
  } catch (error) {
    console.error('RPC handler error:', error)
    throw error
  }
}) 

