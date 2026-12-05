import * as SignalR from '@microsoft/signalr';
import { devLog } from '@/shared/utils/logger';

// Class to Clean Connections on logoff or when app closed .

class SignalRConnectionManager {
  private connections: SignalR.HubConnection[] = [];

  addConnection(connection: SignalR.HubConnection) {
    if (!this.connections.includes(connection)) {
      this.connections.push(connection);
    }
  }

  removeConnection(connection: SignalR.HubConnection) {
    this.connections = this.connections.filter(conn => conn !== connection);
  }

  async stopAllConnections() {
    devLog('🛑 Stopping all SignalR connections...');
    for (const conn of this.connections) {
      if (conn.state !== SignalR.HubConnectionState.Disconnected) {
        try {
          await conn.stop();
          devLog('✅ Connection stopped cleanly.');
        } catch (error) {
          devLog('❌ Error stopping connection:', error);
        }
      }
    }
    this.connections = []; //
  }

  getActiveConnectionsCount() {
    return this.connections.length;
  }
}

const signalRConnectionManager = new SignalRConnectionManager();
export default signalRConnectionManager;
