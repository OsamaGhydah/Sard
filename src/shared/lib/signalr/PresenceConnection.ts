import * as SignalR from '@microsoft/signalr';
import store from '@/shared/store/root';
import {BaseUrl_CHAT, SiteId} from '@/shared/config/env';
import signalRConnectionManager from '@/shared/lib/signalr/SignalRConnectionManager';
import { devLog } from '@/shared/utils/logger';

let presenceConnection: SignalR.HubConnection | null = null;

export const getPresenceConnection = (): SignalR.HubConnection => {
  // Reinitialize only if connection exists
  // if (presenceConnection) {
  //   presenceConnection.stop();
  //   presenceConnection = null;
  // }
  const state = store.getState();

  const token: any = state.Auth.UserTokens?.token;

  presenceConnection = new SignalR.HubConnectionBuilder()
    .withUrl(
      `${BaseUrl_CHAT}/presencehub?access_token=${token}&SiteId=${SiteId}`,
      {
        accessTokenFactory: () => token,
        skipNegotiation: true,
        transport: SignalR.HttpTransportType.WebSockets,
      },
    )
    .withAutomaticReconnect()
    .configureLogging(SignalR.LogLevel.Trace)
    .build();

  // presenceConnection
  //   .start()
  //   .then(() => {
  //     console.log('Presence connection established with token:', token);
  //   })
  //   .catch(err => {
  //     console.error('Error starting presence connection:', err);
  //   });
  signalRConnectionManager.addConnection(presenceConnection);

  return presenceConnection;
};

export const stopPresenceConnection = async () => {
  if (presenceConnection) {
    await presenceConnection.stop();
    signalRConnectionManager.removeConnection(presenceConnection);
    presenceConnection = null;
    devLog('Presence connection stopped.');
  }
};
