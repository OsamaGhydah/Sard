import {createNativeStackNavigator} from '@react-navigation/native-stack';
import UpdateVersionScreen from '@/app/screens/UpdateVersionScreen/UpdateVersionScreen';

const UpdateVersionStack = createNativeStackNavigator();

type PropsType = {
  activeScreen?: string;
};

export const UpdateVersionStackNavigator = (props: PropsType) => {
  return (
    <>
      <UpdateVersionStack.Navigator
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName={
          props.activeScreen ? props.activeScreen : UpdateVersionScreen.name
        }>
        <UpdateVersionStack.Screen
          name={UpdateVersionScreen.name}
          component={UpdateVersionScreen}
        />
      </UpdateVersionStack.Navigator>
    </>
  );
};
