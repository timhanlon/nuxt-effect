import { Effect } from 'effect'
import { Reactivity, AsyncResult } from 'effect/unstable/reactivity'
import { useRuntime, type AppRequirements } from './useReactivity'

type ReactivityKeys = ReadonlyArray<unknown>

export const useEffectQuery = <A, E>(
  keys: ReactivityKeys,
  effect: Effect.Effect<A, E, AppRequirements>,
) => {
  const result = shallowRef<AsyncResult.AsyncResult<A, E>>(AsyncResult.initial(true))
  const runtime = useRuntime()
  let unregister: (() => void) | undefined

  const fetch = () => {
    runtime.runFork(
      Effect.scoped(effect).pipe(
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
      )
    )
  }

  onMounted(() => {
    runtime.runFork(
      Reactivity.Reactivity.use((r) =>
        Effect.sync(() => {
          unregister = r.registerUnsafe(keys, fetch)
        })
      )
    )
    fetch()
  })

  onUnmounted(() => {
    unregister?.()
  })

  return result
}
