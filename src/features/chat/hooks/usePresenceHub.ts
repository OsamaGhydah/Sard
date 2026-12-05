import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  initializePresenceConnection,
  stopPresenceConnectionThunk,
} from '@/features/chat/store/PresenceHubActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { isChatSupported } from '@/shared/config/env';

const usePresenceHub = () => {
  const dispatch: any = useDispatch();
  const userToken: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserTokens?.token,
  );
  const isGuestUser: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );

  useEffect(() => {
    if (isGuestUser || !isChatSupported) return;
    // Restart connection when token changes
    const managePresenceConnection = async () => {
      await dispatch(stopPresenceConnectionThunk()); //  wait
      await dispatch(initializePresenceConnection()); //  safe to continue
    };

    managePresenceConnection();

    // Cleanup on unmount
    return () => {
      dispatch(stopPresenceConnectionThunk());
    };
  }, [userToken, isGuestUser]);
};

export default usePresenceHub;
