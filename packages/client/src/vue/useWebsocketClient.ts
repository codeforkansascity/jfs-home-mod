import { computed, onUnmounted, reactive, Ref, ref, shallowReactive } from "vue";
import { BaseWebsocketClient, WebsocketClientOptions } from "../websockets/BaseWebsocketClient";
import { useApiConfiguration } from "./useApi";

/**
 * Creates an instance of the provided websocket client class with the configuration provided by the plugin.
 * 
 * Note that this instance is not reactive. If you need reactivity, use the `useWebsocketStatus` function.
 */
export function useWebsocketClient<Client extends BaseWebsocketClient>(ClientClass: new (options: WebsocketClientOptions) => Client, options: Omit<WebsocketClientOptions, 'basePath'> = {}): Client {
  const configuration = useApiConfiguration();
  const websocketOptions = {
    ...options,
    basePath: configuration.basePath?.replace('http', 'ws') || 'ws://localhost:3001',
  };
  const client = new ClientClass(websocketOptions) as Client;

  onUnmounted(() => {
    client.close();
  });

  return client;
}

/**
 * Creates a reactive status for the provided websocket client.
 */
export function useWebsocketStatus<T extends BaseWebsocketClient>(client: T): Ref<'OPEN' | 'CONNECTING' | 'CLOSED'> {
  // Workaround to get a reactive status for a client. This doesn't use the status property directly, but instead tracks
  // the status through patched methods and event listeners.

  const _status = ref(client.status);

  const _connect = client.connect.bind(client);
  client.connect = async () => {
    _status.value = 'CONNECTING';
    await _connect();
  };

  client.addEventListener('open', () => _status.value = 'OPEN');
  client.addEventListener('close', () => _status.value = _status.value === 'OPEN' ? 'CLOSED' : _status.value);

  return _status;
}