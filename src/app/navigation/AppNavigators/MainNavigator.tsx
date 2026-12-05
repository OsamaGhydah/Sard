import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { MainStackNavigator } from '@/app/navigation/AppNavigators/StackNavigator';
import { usePresenceHub } from '@/features/chat';
import { setNavigationReadyState } from '@/shared/store/actions/NavigationActions';

export const MainNavigator = ({ linking }: any) => {
  
  usePresenceHub();

  const dispatch: any = useDispatch();
  // OnInit
  useEffect(() => {
    dispatch(setNavigationReadyState(true));
    return () => {};
  }, []);
  // return <MainTabs />;
  return <MainStackNavigator />;
  // <DrawerNavigator activeScreen={Navigators.DashboardStackNavigator} />;
};
