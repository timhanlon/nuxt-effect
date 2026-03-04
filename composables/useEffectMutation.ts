import { Effect } from 'effect'
import { Reactivity, AsyncResult } from 'effect/unstable/reactivity'
import { useRuntime, type AppRequirements } from './useReactivity'

type ReactivityKeys = ReadonlyArray<unknown>

interface MutationOptions<Args extends ReadonlyArray<unknown>, Rollback> {
  onMutate?: (...args: Args) => Rollback
  onError?: (rollback: Rollback) => void
}

export const useEffectMutation = <A, E, Args extends ReadonlyArray<unknown>, Rollback = void>(
  keys: ReactivityKeys,
  fn: (...args: Args) => Effect.Effect<A, E, AppRequirements>,
  options?: MutationOptions<Args, Rollback>,
) => {
  const result = shallowRef<AsyncResult.AsyncResult<A, E>>(AsyncResult.initial())
  const runtime = useRuntime()

  const execute = (...args: Args) => {
    const rollback = options?.onMutate?.(...args)

    result.value = AsyncResult.initial(true)

    const program = Reactivity.mutation(fn(...args), keys).pipe(
      Effect.tap((value) =>
        Effect.sync(() => {
          result.value = AsyncResult.success(value)
        })
      ),
      Effect.catchCause((cause) =>
        Effect.sync(() => {
          options?.onError?.(rollback as Rollback)
          result.value = AsyncResult.failure(cause)
        })
      ),
      Effect.scoped,
    )

    runtime.runFork(program)
  }

  return { execute, result }
}
