import { FetchHttpClient, HttpClient, HttpClientRequest } from 'effect/unstable/http'
import { RpcClient, RpcClientError, RpcGroup, RpcSerialization } from 'effect/unstable/rpc'
import { Effect, Layer } from 'effect'
import { TodoRpc } from '@/shared/rpc'
import type { UpdateTodo } from '@/shared/schemas'

const getClientLayer = () => {
  // Use absolute URL during SSR, relative URL on client
  const baseUrl = import.meta.server
    ? `http://localhost:${process.env.PORT || 3000}`
    : ''

  return RpcClient.layerProtocolHttp({
    url: baseUrl,
    transformClient: HttpClient.mapRequest(
      HttpClientRequest.appendUrl("/api/rpc")
    ),
  }).pipe(
    Layer.provide([
      FetchHttpClient.layer,
      RpcSerialization.layerNdjson,
    ]),
  )
}

// Helper to run an RPC call with the client layer
const runRpc = <A, E>(
  fn: (client: RpcClient.RpcClient<RpcGroup.Rpcs<typeof TodoRpc>, RpcClientError.RpcClientError>) => Effect.Effect<A, E>
) =>
  Effect.gen(function* () {
    const client = yield* RpcClient.make(TodoRpc)
    return yield* fn(client)
  }).pipe(
    Effect.provide(getClientLayer()),
    Effect.scoped,
  )

export const useTodoClient = () => ({
  listTodos: () => runRpc((client) => client.listTodos()),
  createTodo: (text: string) => runRpc((client) => client.createTodo({ text })),
  updateTodo: (input: UpdateTodo) => runRpc((client) => client.updateTodo(input)),
  deleteTodo: (id: string) => runRpc((client) => client.deleteTodo({ id })),
})
