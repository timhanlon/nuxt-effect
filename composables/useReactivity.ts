import { Layer, ManagedRuntime, Scope } from 'effect'
import { FetchHttpClient, HttpClient, HttpClientRequest } from 'effect/unstable/http'
import { RpcClient, RpcSerialization } from 'effect/unstable/rpc'
import { Reactivity } from 'effect/unstable/reactivity'

const makeLayer = () => {
  const baseUrl = import.meta.server
    ? `http://localhost:${process.env.PORT || 3000}`
    : ''

  return RpcClient.layerProtocolHttp({
    url: baseUrl,
    transformClient: HttpClient.mapRequest(
      HttpClientRequest.appendUrl("/api/rpc")
    ),
  }).pipe(
    Layer.provideMerge(Reactivity.layer),
    Layer.provide([
      FetchHttpClient.layer,
      RpcSerialization.layerNdjson,
    ]),
  )
}

type AppLayer = Layer.Success<ReturnType<typeof makeLayer>>
export type AppRequirements = AppLayer | Scope.Scope

let _runtime: ManagedRuntime.ManagedRuntime<AppLayer, never> | undefined

export const useRuntime = () => {
  if (!_runtime) {
    _runtime = ManagedRuntime.make(makeLayer())
  }
  return _runtime
}
