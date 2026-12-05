import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

const useNotificationCount = () => {
  const count: number = useSelector(
    (state: SystemReducerStatesType) => state.Notification.notificationCount,
  );



  return count;
};

export default useNotificationCount;