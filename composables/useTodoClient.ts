import { FetchHttpClient } from '@effect/platform'
import { RpcClient, RpcSerialization } from '@effect/rpc'
import { Effect, Layer } from 'effect'
import { TodoRpc } from '@/shared/rpc'
import type { UpdateTodo } from '@/shared/schemas'

const getAppLayer = () => {
  // Use absolute URL during SSR, relative URL on client, needed for useAsyncData to work
  const baseUrl = import.meta.server
    ? `http://localhost:${process.env.PORT || 3000}` 
    : ''
  const rpcUrl = `${baseUrl}/api/rpc`
  
  return RpcClient.layerProtocolHttp({
    url: rpcUrl,
  }).pipe(
    Layer.provide([
      FetchHttpClient.layer,
      RpcSerialization.layerNdjson
    ]),
  )
}

// Create a TodoClient service that provides the RPC client
class TodoClient extends Effect.Service<TodoClient>()("TodoClient", {
  effect: Effect.gen(function* () {
    const client = yield* RpcClient.make(TodoRpc)
    
    return {
      listTodos: () => client.listTodos({}),
      createTodo: (text: string) => client.createTodo({ text }),
      updateTodo: (input: UpdateTodo) => client.updateTodo(input),
      deleteTodo: (id: string) => client.deleteTodo({ id }),
    }
  })
}) {}

// Create the layer that provides our TodoClient
const getTodoClientLayer = () => TodoClient.Default.pipe(
  Layer.provide(getAppLayer())
)

// I don't like this boilerplate re-implementation of each RPC method
export const useTodoClient = () => {
  const listTodos = () =>
    Effect.gen(function* () {
      const todoClient = yield* TodoClient
      return yield* todoClient.listTodos()
    }).pipe(
      Effect.provide(getTodoClientLayer()),
      Effect.scoped
    )

  const createTodo = (text: string) =>
    Effect.gen(function* () {
      const todoClient = yield* TodoClient
      return yield* todoClient.createTodo(text)
    }).pipe(
      Effect.provide(getTodoClientLayer()),
      Effect.scoped
    )

  const updateTodo = (input: UpdateTodo) =>
    Effect.gen(function* () {
      const todoClient = yield* TodoClient
      return yield* todoClient.updateTodo(input)
    }).pipe(
      Effect.provide(getTodoClientLayer()),
      Effect.scoped
    )

  const deleteTodo = (id: string) =>
    Effect.gen(function* () {
      const todoClient = yield* TodoClient
      return yield* todoClient.deleteTodo(id)
    }).pipe(
      Effect.provide(getTodoClientLayer()),
      Effect.scoped
    )

  return {
    listTodos,
    createTodo,
    updateTodo,
    deleteTodo,
  }
} 