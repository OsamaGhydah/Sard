import React, { useEffect, useState } from 'react';
import store from '@/app/store/StoreConfig';
import { Provider } from 'react-redux';
import AppRouter from '@/app/navigation/AppRouter';
import 'react-native-gesture-handler';
import FlashMessage from 'react-native-flash-message';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { Platform, StatusBar, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { enableScreens } from 'react-native-screens';
import { Colors } from '@/shared/theme/colors';
import { runStartupSecurityChecks } from '@/shared/lib/security';
import SecurityBlockScreen from '@/app/screens/SecurityBlockScreen/SecurityBlockScreen';

// A.T ** To Allow using native implementaion for navigations instead of Plain View .
enableScreens();

const App = () => {
  const isDarkMode = useColorScheme() === 'dark';

  const [isStartupReady, setIsStartupReady] = useState(false);
  const [isSecurityBlocked, setIsSecurityBlocked] = useState(false);

  useEffect(() => {
    const init = async () => {
      // try {
      //   await setupSslPinning();
      // } catch (error) {
      //   // Never let a pinning init failure block app startup.
      //   console.warn('SSL pinning initialization failed', error);
      // }

      const security = await runStartupSecurityChecks();
      if (security.blocked) {
        setIsSecurityBlocked(true);
      }

      setIsStartupReady(true);
    };

    init();
  }, []);

  if (!isStartupReady) {
    return null; // or SplashScreen
  }

  if (isSecurityBlocked) {
    return <SecurityBlockScreen />;
  }

  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };

  // UseGoogleLoginSetup(); // For Google if exists .
  return (
    <Provider store={store}>
      <SafeAreaProvider style={backgroundStyle} initialMetrics={initialWindowMetrics}>
        <GestureHandlerRootView>
          <StatusBar
            // barStyle={Platform.OS == 'ios' ? 'dark-content' : 'default'}
            translucent={Platform.OS === 'ios' ? true : false}
            barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            backgroundColor={backgroundStyle.backgroundColor}
          />

          <AppRouter />

          <FlashMessage />
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
