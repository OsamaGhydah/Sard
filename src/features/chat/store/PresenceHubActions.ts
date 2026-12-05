import {Dispatch} from 'redux';
import {
  getPresenceConnection,
  stopPresenceConnection,
} from '@/shared/lib/signalr/PresenceConnection';
import {
  SET_USER_ONLINE,
  SET_USER_OFFLINE,
  SET_ONLINE_USERS,
  SET_CURRENT_CONNECTION,
  SET_LATEST_MESSAGES,
  SET_NEW_MESSAGE,
  RESET_PRESENCE_HUB_STATE,
  SET_UNREAD_COUNT,
} from '@/features/chat/store/PresenceHubReducer';
import {localNotification} from '@/shared/lib/notifications';
import { devLog } from '@/shared/utils/logger';

/**
 * Initializes the presence connection and registers event handlers.
 * When a SignalR event fires, we dispatch an action to update the store.
 */
export const initializePresenceConnection =
  () => async (dispatch: Dispatch) => {
    await stopPresenceConnection(); // ✅ First stop manually

    const connection = getPresenceConnection();

    // Register event handlers
    connection.on('UserIsOnline', (userOnline: any) => {
      devLog('User online received:', userOnline);
      // Dispatch the data directly so the reducer can pick the id
      // Assuming userOnline is an object with an id property.
      dispatch({type: SET_USER_ONLINE, payload: userOnline});
    });

    connection.on('UserIsOffline', (userOffline: any) => {
      devLog('User offline received:', userOffline);
      // Dispatch the data directly
      dispatch({type: SET_USER_OFFLINE, payload: userOffline});
    });

    connection.on('GetOnlineUsers', (usersList: any[]) => {
      // If usersList is an array of user objects, convert it to an array of string IDs.
      devLog(usersList, 'USER LIST .');

      dispatch({type: SET_ONLINE_USERS, payload: usersList});
    });

    connection.on('GetCurrentConnection', (connData: any) => {
      // Assuming connData has a connectionId property.
      dispatch({type: SET_CURRENT_CONNECTION, payload: connData?.connectionId});
    });

    connection.on('NewMessageReceived', (message: any) => {
      devLog('New mssg Recived', message);
      // ... To Modify ..
      localNotification(message.content, message.fullname);
      // ...
      dispatch({type: SET_NEW_MESSAGE, payload: message});
    });

    const handleLatestMessages = (data: any) => {
      devLog(data, 'Data ... Unread ?');

      if (data?.unreadUsersCount !== undefined) {
        dispatch({type: SET_UNREAD_COUNT, payload: data.unreadUsersCount});
      }

      const msgs: any[] = data?.p2PMessage?.$values || [];
      dispatch({type: SET_LATEST_MESSAGES, payload: msgs});
    };

    const handleUnreadMessage = (data: any) => {
      devLog(data, 'Unread Messages First Time');

      dispatch({type: SET_UNREAD_COUNT, payload: data.unreadUsersCount});
    };

    connection.on('ClientsLatestMessagesChat', handleLatestMessages);
    connection.on('UpdateLatestMassagesChat', handleLatestMessages);

    connection.on('UnreadMassagesCount', handleUnreadMessage);

    try {
      await connection.start();
      devLog('Presence connection established with token:');
    } catch (error) {
      devLog('Error starting presence connection:', error);
    }
  };

/**
 * Stops the presence connection and resets the stored state.
 */
export const stopPresenceConnectionThunk = () => async (dispatch: Dispatch) => {
  try {
    await stopPresenceConnection();
    dispatch({type: RESET_PRESENCE_HUB_STATE});
  } catch (error) {
    devLog('Error stopping presence connection:', error);
  }
};
