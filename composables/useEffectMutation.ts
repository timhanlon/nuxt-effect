import { Effect } from 'effect'
import { Reactivity, AsyncResult } from 'effect/unstable/reactivity'
import { useRuntime, type AppRequirements } from './useReactivity'

type ReactivityKeys = ReadonlyArray<unknown>

export const useEffectMutation = <A, E, Args extends ReadonlyArray<unknown>>(
  keys: ReactivityKeys,
  fn: (...args: Args) => Effect.Effect<A, E, AppRequirements>,
) => {
  const result = shallowRef<AsyncResult.AsyncResult<A, E>>(AsyncResult.initial())
  const runtime = useRuntime()

  const execute = (...args: Args) => {
    result.value = AsyncResult.initial(true)

    const program = Reactivity.mutation(fn(...args), keys).pipe(
      Effect.tap((value) =>
        Effect.sync(() => {
          result.value = AsyncResult.success(value)
        })
      ),
      Effect.catchCause((cause) =>
        Effect.sync(() => {
          result.value = AsyncResult.failure(cause)
        })
      ),
      Effect.scoped,
    )

    runtime.runFork(program)
  }

  return { execute, result }
}
