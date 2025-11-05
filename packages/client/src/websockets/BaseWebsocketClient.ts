
export interface WebsocketClientOptions {
  /**
   * The base path to the server. 
   */
  basePath: string;

  /**
   * Indicates if a connection should be established automatically when the client is created. Default is true.
   */
  autoConnect?: boolean;

  /**
   * Indicates if the client should automatically attempt to reconnect when the connection is closed. Default is true.
   */
  autoReconnect?: boolean;
}

export interface WebsocketMessage<Event extends string = string, Data = unknown> {
  event: Event;
  timestamp: number;
  data: Data;
}

export type WebsocketMessageHandler<Message = WebsocketMessage> = (message: Message) => void | Promise<void>;

/**
 * Base websocket client implementation. This class wraps a websocket connection and provides core features, such
 * as message handling, event listeners, and automatic reconnection.
 * 
 * This class is not meant to be use directly, but rather extended by a concrete implementation.
 */
export class BaseWebsocketClient {

  private readonly basePath: string;
  private readonly path: string;
  private readonly autoConnect: boolean;
  private readonly autoReconnect: boolean;

  private reconnect: boolean;
  private connectionPromise: Promise<void> | null;

  private eventListeners: Map<string, Array<EventListener>>;
  private messageHandlers: Map<string, Array<WebsocketMessageHandler<any>>>;

  /**
   * The active websocket connection, if one exists.
   */
  protected ws: WebSocket | null;

  /**
   * The current status of the websocket connection.
   */
  public status: 'OPEN' | 'CONNECTING' | 'CLOSED';

  constructor(options: WebsocketClientOptions, path: string = '') {
    this.basePath = options.basePath;
    this.path = path;
    this.autoConnect = options.autoConnect !== undefined ? options.autoConnect : true;
    this.autoReconnect = options.autoReconnect !== undefined ? options.autoReconnect : true;
    //this.log = options.log || console;

    this.ws = null;
    this.reconnect = false;
    this.connectionPromise = null;
    this.status = 'CLOSED';

    this.eventListeners = new Map();
    this.messageHandlers = new Map();

    if (this.autoConnect) {
      this.connect();
    }
  }

  /**
   * Initiates a connection to the websocket server. If the connection is already open, it will be closed and a new
   * connection will be established. If autoReconnect is enabled, the method will continue to attempt to connect until
   * an active connection is made. Otherwise, the method will throw an error if the connection fails.
   * 
   * @returns A promise that resolves when the connection is established.
   */
  public connect(): Promise<void> {
    if (this.status === 'OPEN') {
      this.close();
    }

    if (!this.connectionPromise) {
      this.connectionPromise = this.init(this.autoReconnect)
        .then((ws) => {
          this.ws = ws;
          this.reconnect = this.autoReconnect; // Reset reconnect flag in case the connection was closed manually.

          this.connectionPromise = null;
          this.status = 'OPEN';
        })
        .catch((error) => {
          this.connectionPromise = null;
          this.status = 'CLOSED';

          throw error;
        });
      this.status = 'CONNECTING';
    }

    return this.connectionPromise;
  }

  /**
   * Closes the websocket connection. The connection will not be re-established unless connect() is called,
   * even if autoReconnect is enabled.
   */
  public close(): void {
    // Set reconnect to false so that we don't autoReconnect, regardless of the options.
    this.reconnect = false;

    if (this.status === 'OPEN' && this.ws) {
      this.ws.close();
    }

    this.status = 'CLOSED';
  }

  /**
   * Sends a message to the websocket server.
   * 
   * This is the generic method for sending messages to the server. It is recommended to use a more specific method.
   * 
   * @param event - The event name to send.
   * @param data - The data to send with the event.
   */
  public send<Event extends string, Data = unknown>(event: Event, data: Data): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('Websocket is not connected, unable to send message');
    }

    this.ws.send(JSON.stringify({ event, data }));
  }

  /**
   * Adds an event listener to the websocket connection. The listener will be added to the websocket connection
   * when it is established.
   * 
   * @param event - The event to listen for.
   * @param listener - The listener to add.
   * @returns - A function that can be called to remove the listener.
   */
  public addEventListener(event: 'open'  | 'close' | 'error' | 'message', listener: EventListener): () => void {
    const listeners = this.eventListeners.get(event) || [];
    listeners.push(listener);
    this.eventListeners.set(event, listeners);

    return () => {
      const listeners = this.eventListeners.get(event) || [];
      this.eventListeners.set(event, listeners.filter(_listener => _listener != listener));
      if (this.ws) {
        this.ws.removeEventListener(event, listener);
      }
    }
  }

  /**
   * Adds a message handler to the websocket connection. The handler will be called when a message is received with the parsed message data.
   * 
   * This is the generic method for adding message handlers to the websocket connection. It is recommended to use a more specific method.
   * 
   * @param event - The event to listen for.
   * @param handler - The handler to add.
   * @returns - A function that can be called to remove the handler.
   */
  public addMessageHandler<Event extends string, Data = unknown>(event: Event, handler: WebsocketMessageHandler<Data>): () => void {
    const handlers = this.messageHandlers.get(event) || [];
    handlers.push(handler);
    this.messageHandlers.set(event, handlers);
    
    return () => {
      const handlers = this.messageHandlers.get(event) || [];
      this.messageHandlers.set(event, handlers.filter(_handler => _handler != handler));
    };
  }

  /**
   * Attempts to connect to the websocket server, returning a websocket with an active connection.
   * 
   * @param reconnect - If true, the method will continue to attempt to connect until an active connection is made.
   * @returns - A promise that resolves with the active websocket connection.
   */
  private async init(reconnect: boolean): Promise<WebSocket> {
    try {
      const ws = await new Promise<WebSocket>((resolve, reject) => {
        const _ws = new WebSocket(`${this.basePath}${this.path}`);

        const onError = (ev: Event) => reject(ev);
        _ws.addEventListener('error', onError);

        const onClose = (ev: CloseEvent) => reject(ev);
        _ws.addEventListener('close', onClose);

        const onOpen = () => {
          // Remove initial event listeners
          _ws.removeEventListener('open', onOpen);
          _ws.removeEventListener('error', onError);
          _ws.removeEventListener('close', onClose);

          resolve(_ws);
        }
        _ws.addEventListener('open', onOpen);

        // Add external event listeners for the open event.
        for (const listener of this.eventListeners.get('open') || []) {
          _ws.addEventListener('open', listener);
        }
      });

      // Add event listeners for an active connection.
      ws.addEventListener('message', (ev) => this.onMessage(ev.data));
      ws.addEventListener('close', (ev) => this.onClose(ev.code, ev.reason));
      ws.addEventListener('error', (ev) => this.onError(ev));

      // Add remaining external event listeners.
      for(const [event, listeners] of this.eventListeners.entries()) {
        if (event === 'open') continue;

        for (const listener of listeners) {
          ws.addEventListener(event, listener);
        }
      }

      return ws;
    }
    catch (error) {
      if (reconnect) {
        await new Promise(resolve => setTimeout(resolve, 3000));
        return await this.init(reconnect);
      }
      else {
        throw error;
      }
    }
  }

  private onClose(code: number, reason: string) {
    if (this.reconnect) {
      this.connect();
    }
  }

  private onMessage(data: string): void {
    try {
      const message = JSON.parse(data) as WebsocketMessage;

      const handlers = this.messageHandlers.get(message.event) || [];
      if (handlers.length === 0) {
        return;
      }

      for (const handler of handlers) {
        handler(message);
      }
    }
    catch (error) {
      console.error(error);
    }
  }

  private onError(ev: Event) {
    console.log('Websocket error, closing connection', ev);
    this.close();
  }
}