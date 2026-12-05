import {
  AuthorizationStatus,
  getMessaging,
} from '@react-native-firebase/messaging';

import notifee, {
  AndroidImportance,
  EventType,
  NotificationAndroid,
} from '@notifee/react-native';

import store, { storeDispatch } from '@/shared/store/root';
import {
  getNotificationCount,
  viewMobileNotification,
  RECIVE_NOTIFICATION,
} from '@/shared/store/actions/NotificationActions';
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import { handleDeepLink } from '@/shared/lib/deepLinks';
import { BaseUrlSecondary } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';

type Notification = {
  android: any;
  body: string;
  title: string;
};

type RemoteNotificationType = {
  notification: Notification;
  sentTime: number;
  data: any;
  from: string;
  messageID: string;
  ttl: number;
  collapseKey: string;
};

type LocalNotification = {
  notificationBody: string;
  notificationTitle: string;
};

let messagingInstance = null;
if (!messagingInstance) {
  messagingInstance = getMessaging();
}

let isListenerRegistered = false;

// Variables to store listener references
let onMessageListener: any = null;
let onNotificationOpenedAppListener: any = null;
let getInitialNotificationListener: any = null;
let onBackgroundEventListener: any = null;
let onForegroundEventListener: any = null;

export const requestUserPermission = async () => {
  return new Promise(async (resolve, reject) => {
    try {
      const authStatus = await messagingInstance.requestPermission();
      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        devLog('Permission Enabled'); //traceLog

        // // console.log('Authorization status:', authStatus);
        const token = await getFCMToken();
        resolve(token);
      } else {
        // // console.log('>>PERMISSION<<FCM');
        resolve(null);
      }
    } catch (err) {
      resolve(null);
    }
  });
};

export const getFCMToken = (): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!messagingInstance.isDeviceRegisteredForRemoteMessages) {
        await messagingInstance.registerDeviceForRemoteMessages();
      }

      const FCMToken = await messagingInstance.getToken();
      resolve(FCMToken);
    } catch (err) {
      resolve(null);
      // // console.log(err, 'ERR FCM TOKEN !');
    }
  });
};

export const notificationListener = (): any => {
  // // console.log('Notifications Listener !..');

  //   #A.T
  // *** For IOS -> when using notifee , it will always handled by (onForegroundEvent)
  // for all app states , and the firebase events will not be triggered .

  // Open Notification Handlers :
  // onNotificationOpenedApp -> App in background and received notification (Native Notification).
  // getInitialNotification -> App is closed and open notification (Native Notification).

  // *(For Native notifications , if the received object contain a link (For Android) it will handled by
  // deeplink logic inside application (Linking.getInitialURL() ).
  // - - - - - - - - - - -
  // For Notifications Handled by notifee
  // onForegroundEvent -> press on notification when application is opened .
  // onBackgroundEvent -> press on notification when application is closed .
  // getInitialNotification -> press on notification after closing the app .
  // */

  // Unsubscribe existing listeners if any
  if (onMessageListener && typeof onMessageListener === 'function')
    onMessageListener();
  if (
    onNotificationOpenedAppListener &&
    typeof onNotificationOpenedAppListener === 'function'
  )
    onNotificationOpenedAppListener();
  if (
    getInitialNotificationListener &&
    typeof getInitialNotificationListener === 'function'
  )
    getInitialNotificationListener();
  if (
    onBackgroundEventListener &&
    typeof onBackgroundEventListener === 'function'
  )
    onBackgroundEventListener();
  if (
    onForegroundEventListener &&
    typeof onForegroundEventListener === 'function'
  )
    onForegroundEventListener();

  if (isListenerRegistered) return;
  isListenerRegistered = true;

  if (Platform.OS === 'android') {
    onNotificationOpenedAppListener = messagingInstance.onNotificationOpenedApp(
      async (remoteMessage: any) => {
        devLog(
          'Notification caused app to open from background state:',
          remoteMessage.notification,
        );
        const modifiedMessageObj = {
          notification: {
            ...remoteMessage.notification,
            data: { ...remoteMessage.data },
          },
        };
        pressEventsHandler(modifiedMessageObj);
      },
    );

    getInitialNotificationListener = messagingInstance
      .getInitialNotification()
      .then(async (remoteMessage: any) => {
        if (remoteMessage) {
          devLog(
            'Notification caused app to open from quit state:',
            remoteMessage.notification,
          );
          const modifiedMessageObj = {
            notification: {
              ...remoteMessage.notification,
              data: { ...remoteMessage.data },
            },
          };
          pressEventsHandler(modifiedMessageObj);
        }
      });

    onBackgroundEventListener = notifee.onBackgroundEvent(
      async ({ type, detail }) => {
        if (type === EventType.PRESS && detail) {
          // // console.log('Notification Pressed in Background: ', detail);
          pressEventsHandler(detail);
        }
      },
    );

    notifee.getInitialNotification().then(res => {
      // // console.log(res, 'Init Notif... ? ');
      pressEventsHandler(res);
    });
  }

  onMessageListener = messagingInstance.onMessage(
    async (remoteMessage: any) => {
      // // console.log(remoteMessage, 'REMOTE Messages inside APP !');
      displayNotification(remoteMessage);
    },
  );

  messagingInstance.setBackgroundMessageHandler(async (remoteMessage: any) => {
    // // console.log('Message handled in the background!', remoteMessage);
  });

  onForegroundEventListener = notifee.onForegroundEvent(({ type, detail }) => {
    if (type !== EventType.PRESS) return;
    if (detail === null) return;
    // // console.log(type, detail);
    pressEventsHandler(detail);
  });
};

// Display a notification From firebase .
const displayNotification = async (remoteMessage: RemoteNotificationType) => {
  await notifee.requestPermission();

  const channelId = await notifee.createChannel({
    id: 'Aqaba-Conf-Channel',
    name: 'Aqaba-Conference',
    importance: AndroidImportance.HIGH,
  });

  const androidObj: NotificationAndroid = {
    channelId,
    pressAction: {
      id: 'default',
    },
    smallIcon: 'ic_notification',
    color: '#ffffff',
  };
  const iosObj: any = {
    attachments: [],
  };

  if (remoteMessage.data.Image) {
    androidObj.largeIcon = BaseUrlSecondary + '/' + remoteMessage.data.Image;
    iosObj.attachments.push({
      url: BaseUrlSecondary + '/' + remoteMessage.data.Image,
      type: 'image',
    });
  }

  await notifee.displayNotification({
    title: remoteMessage.notification.title,
    body: remoteMessage.notification.body,
    data: remoteMessage?.data,
    android: { ...androidObj },
    ios: { ...iosObj },
  });

  storeDispatch(getNotificationCount());
  storeDispatch({ type: RECIVE_NOTIFICATION });
};

export async function localNotification(
  body: string,
  title: string,
  data?: Record<string, string>,
): Promise<void> {
  await notifee.requestPermission();

  const channelId = await notifee.createChannel({
    id: 'Aqaba-Conf-Channel',
    name: 'Aqaba-Conference',
    importance: AndroidImportance.HIGH,
  });

  await notifee.displayNotification({
    title: title,
    body: body,
    ...(data && Object.keys(data).length > 0 ? { data } : {}),
    android: {
      channelId,
      pressAction: {
        id: 'default',
      },
    },
  });
  storeDispatch(getNotificationCount());
}

const waitForNavigationReady = (): Promise<void> => {
  // // console.log('Inside waitForNavigationReady...');
  return new Promise((resolve, reject) => {
    try {
      const checkReadyState = () => {
        const state = store.getState();
        // // console.log(state, 'State in waitForNavigationReady');
        if (state.Navigation.isNavigationReady) {
          // // console.log('Navigation is ready. Resolving promise...');
          unsubscribe();
          resolve();
        }
      };

      const unsubscribe = store.subscribe(checkReadyState);

      checkReadyState();
    } catch (err) {
      // // console.log(err, 'Error in waitForNavigationReady');
      reject(err);
    }
  });
};

const openDownloadedFileFromNotification = async (filePath: string) => {
  try {
    const exists = await RNFS.exists(filePath);
    if (!exists) return;
    await FileViewer.open(filePath);
  } catch (err) {
    devLog('Error opening file from notification:', err);
  }
};

const getFilePathFromPressDetail = (detail: any): string | null => {
  const data = detail?.notification?.data ?? detail?.data;
  return data?.filePath ?? null;
};

const pressEventsHandler = async (notificationDetails: any) => {
  try {
    // // console.log('Waiting for navigation to be ready...');

    await waitForNavigationReady();
    // // console.log('Navigation is ready.');

    const filePath = getFilePathFromPressDetail(notificationDetails);
    if (filePath) {
      await openDownloadedFileFromNotification(filePath);
      return;
    }

    const link = notificationDetails?.notification?.data?.Link;
    const newsLetterId = notificationDetails?.notification?.data?.NewsLetterId;
    if (link) {
      // // console.log('Handling link:', link);
      linkHandler(link);
    }
    if (newsLetterId) {
      // // console.log('Handling newsletter ID:', newsLetterId);
      storeDispatch(viewMobileNotification(newsLetterId));
    }
  } catch (err) {
    devLog('Error handling press event:', err);
  }
};

const linkHandler = (linkURL: any) => {
  if (!linkURL) return;
  const event = { url: linkURL };
  handleDeepLink(event);
};
