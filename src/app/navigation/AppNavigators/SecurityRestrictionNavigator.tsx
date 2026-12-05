import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SecurityRestrictionScreen from '@/app/screens/SecurityRestrictionScreen/SecurityRestrictionScreen';

const SecurityRestrictionStack = createNativeStackNavigator();

type PropsType = {
  activeScreen?: string;
  securityIssues?: string[];
};

export const SecurityRestrictionNavigator = (props: PropsType) => {
  return (
    <>
      <SecurityRestrictionStack.Navigator
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName={
          props.activeScreen
            ? props.activeScreen
            : SecurityRestrictionScreen.name
        }>
        <SecurityRestrictionStack.Screen
          name={SecurityRestrictionScreen.name}
          component={SecurityRestrictionScreen}
          initialParams={{
            securityIssues: props.securityIssues,
          }}
        />
      </SecurityRestrictionStack.Navigator>
    </>
  );
};
