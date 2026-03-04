import { Effect } from 'effect'
import { RpcClient } from 'effect/unstable/rpc'
import { TodoRpc } from '@/shared/rpc'
import type { AppRequirements } from './useReactivity'

const make = Effect.flatMap(
  RpcClient.make(TodoRpc),
  (client) => Effect.succeed(client),
)

type Client = Effect.Success<typeof make>

const call = <A, E>(
  fn: (client: Client) => Effect.Effect<A, E>,
): Effect.Effect<A, E, AppRequirements> =>
  Effect.flatMap(make, fn)

export const useTodoClient = () => ({
  listTodos: () => call((c) => c.listTodos()),
  createTodo: (input: { text: string }) => call((c) => c.createTodo(input)),
  updateTodo: (input: { id: string; text?: string; completed?: boolean }) => call((c) => c.updateTodo(input)),
  deleteTodo: (input: { id: string }) => call((c) => c.deleteTodo(input)),
})
