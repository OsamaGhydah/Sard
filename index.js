/**
 * @format
 */
import 'react-native-gesture-handler';
// Create + register the Redux store before any other module can use it
import '@/app/store/StoreConfig';
import {AppRegistry, Platform} from 'react-native';
import App from '@/app/App';
import {name as appName} from './app.json';

import NotificationChannels, {
  CHANNEL_IMPORTANCE,
} from 'react-native-notification-channels';

import {PermissionsAndroid} from 'react-native';

// // # Add log file to device.
// import RNFS from 'react-native-fs';
// const downloadDirectory = RNFS.DownloadDirectoryPath
//     ? RNFS.DownloadDirectoryPath
//     : RNFS.DocumentDirectoryPath;

// // Intercept console logs + Create Log File on device .
// const logFilePath = downloadDirectory + '/app.log';

// const originalConsoleLog = console.log;
// const originalConsoleWarn = console.warn;
// const originalConsoleError = console.error;

// console.log = (...args) => {
// originalConsoleLog(...args);
// appendToLogFile('LOG', args);
// };

// console.warn = (...args) => {
// originalConsoleWarn(...args);
// appendToLogFile('WARN', args);
// };

// console.error = (...args) => {
// originalConsoleError(...args);
// appendToLogFile('ERROR', args);
// };

// const appendToLogFile = async (type, args) => {
// const timestamp = new Date().toISOString();
// const logMessage = `${timestamp} [${type}] ${args.map(arg => formatArg(arg)).join(' ')}\n\n------------------------------------------------------------------------------------------------------------------------------------------------------------------------\n`;try {
// await RNFS.appendFile(logFilePath, logMessage, 'utf8');
// } catch (error) {
// console.error('Error appending to log file:', error);
// }
// };

// const formatArg = arg => {
// if (typeof arg === 'object') {
// try {
// return JSON.stringify(arg);
// } catch (error) {
// return '[Object]';
// }
// }
// return arg.toString();
// };

//  Text.defaultProps = Text.defaultProps || {};
//  Text.defaultProps.allowFontScaling = false;

const getPermission = () => {
  if (Platform.OS == 'ios') return;
  PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
};

async function configChannels() {
  if (Platform.OS == 'ios') return;
  let channelExists = await NotificationChannels.channelExists(
    'Aqaba-Conf-Channel',
  );
  if (!channelExists) {
    const channelCreated = await NotificationChannels.createChannel({
      channelId: 'Aqaba-Conf-Channel',
      channelName: 'Aqaba-Conference',
      channelDescription:
        'A notification channel which will receive all the important notifications from this app',
      importance: CHANNEL_IMPORTANCE.IMPORTANCE_HIGH,

    });
  }
}
configChannels();
getPermission();

AppRegistry.registerComponent(appName, () => App);
