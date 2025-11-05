import { Logger } from "@nestjs/common";
import { Interval } from "@nestjs/schedule";
import { OnGatewayConnection, OnGatewayDisconnect, WebSocketServer } from "@nestjs/websockets";
import { Server, WebSocket } from 'ws';

export class BaseGateway implements OnGatewayConnection, OnGatewayDisconnect {
  
  private readonly connectionStatus = new WeakMap<WebSocket, boolean>();
  
  @WebSocketServer()
  public server: Server;

  constructor(
    protected readonly log: Logger
  ) { }

  public get connections(): number {
    return this.server.clients.size;
  }

  public handleConnection(client: WebSocket) {
    this.log.debug(`Client connected. Total connections: ${this.server.clients.size}`);

    this.connectionStatus.set(client, true);
    client.on('pong', () => this.connectionStatus.set(client, true));
  }

  public handleDisconnect(client: WebSocket) {
    this.log.debug(`Client disconnected. Total connections: ${this.server.clients.size}`);

    this.connectionStatus.delete(client);
  }

  @Interval(5000)
  public ping() {
    for (const client of this.server.clients) {
      const isAlive = this.connectionStatus.has(client) && this.connectionStatus.get(client);
      
      if (!isAlive) {
        client.terminate();
      }
      else {
        this.connectionStatus.set(client, false);
        client.ping();
      }
    }
  }
}