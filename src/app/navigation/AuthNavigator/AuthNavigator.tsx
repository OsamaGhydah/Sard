import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Routes, Screens } from '@/app/navigation/Routes';

const authStack = createNativeStackNavigator();

type PropsType = {
  initialRouteName?: typeof Routes.Login | typeof Routes.Register;
};

const AuthNavigator = ({ initialRouteName }: PropsType) => {
  return (
    <authStack.Navigator
      initialRouteName={initialRouteName ?? Routes.Login}
      screenOptions={{
        headerShown: false,
      }}>
      <authStack.Screen name={Routes.Login} component={Screens.Login} />
      <authStack.Screen  name={Routes.Register} component={Screens.Register} />
      <authStack.Screen name={Routes.ForgotPassword} component={Screens.ForgotPassword} />
    </authStack.Navigator>
  );
};

export default AuthNavigator;
