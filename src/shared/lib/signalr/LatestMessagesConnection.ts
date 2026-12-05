import * as SignalR from '@microsoft/signalr';
import {BaseUrl_CHAT, SiteId} from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';

let latestMessagesConnection: SignalR.HubConnection | null = null;
let currentToken: string | null = null;

export const getLatestMessagesConnection = (
  token: string,
): SignalR.HubConnection => {
  if (latestMessagesConnection && token === currentToken) {
    return latestMessagesConnection;
  }
  if (latestMessagesConnection) {
    latestMessagesConnection.stop();
    latestMessagesConnection = null;
  }
  currentToken = token;
  latestMessagesConnection = new SignalR.HubConnectionBuilder()
    .withUrl(
      `${BaseUrl_CHAT}/lastmassagetrackerhub?RecipentUserId=65&SiteId=${SiteId}&access_token=${token}`,
      {
        accessTokenFactory: () => token,
        skipNegotiation: true,
        transport: SignalR.HttpTransportType.WebSockets,
      },
    )
    .withAutomaticReconnect()
    .configureLogging(SignalR.LogLevel.Trace)
    .build();
  return latestMessagesConnection;
};

export const stopLatestMessagesConnection = async () => {
  if (latestMessagesConnection) {
    await latestMessagesConnection.stop();
    latestMessagesConnection = null;
    currentToken = null;
    devLog('Latest Message Hub Stopped');
  }
};
