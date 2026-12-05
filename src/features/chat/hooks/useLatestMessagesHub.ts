// useLatestMessagesHub.ts
import { useCallback, useState } from 'react';
import {useSelector} from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {
  getLatestMessagesConnection,
  stopLatestMessagesConnection,
} from '@/shared/lib/signalr/LatestMessagesConnection';
import {useFocusEffect} from '@react-navigation/native';
import { devLog } from '@/shared/utils/logger';

export interface LatestMessagesData {
  latestMessages: any[];
  isLoading: boolean;
  messageCount: number | string;
}

const useLatestMessagesHub = (): LatestMessagesData => {
  const token: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserTokens?.token,
  );
  const [latestMessages, setLatestMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [messageCount, setMessageCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!token) return;

      let isMounted = true;
      let startPromise: Promise<void> | null = null;
      const connection = getLatestMessagesConnection(token);
      devLog(' Connecting to latest messages hub...');

      connection.on('LatestMassages', (messageData: any) => {
        if (!isMounted) return;
        devLog(messageData, 'On LatestMassages event');
        const messages = messageData?.p2PMessage?.$values || [];
        setLatestMessages(messages);
        setIsLoading(false);
        setMessageCount(messageData?.unreadUsersCount);
      });

      const startConnection = async () => {
        try {
          if (connection.state === 'Disconnected') {
            startPromise = connection.start();
            await startPromise;
            devLog('✅ Latest messages hub connected');
          }
        } catch (err) {
          devLog('Failed to start latest messages connection', err);
        }
      };

      startConnection();

      return () => {
        isMounted = false;
        devLog('Cleaning up latest messages hub');

        connection.off('LatestMassages');

        const cleanUpConnection = async () => {
          try {
            if (startPromise) {
              await startPromise; //  Wait for start to finish if still pending
            }
            if (
              connection.state === 'Connected' ||
              connection.state === 'Connecting'
            ) {
              await stopLatestMessagesConnection();
            }
          } catch (error) {
            devLog(' Error during cleanup', error);
          }
        };

        cleanUpConnection();

        setLatestMessages([]);
        setIsLoading(true);
      };
    }, [token]),
  );

  return {latestMessages, isLoading, messageCount};
};

export default useLatestMessagesHub;
