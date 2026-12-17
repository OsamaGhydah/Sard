import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import JailMonkey from 'jail-monkey';
import DeviceInfo from 'react-native-device-info';
import { useAppDispatch, useAppSelector } from '@/shared/store/store';
import { restoreSession } from '@/features/auth';
import SplashScreen from '@/app/screens/SplashScreen';
import SecurityScreen from '@/app/screens/SecurityScreen';
import { colors } from '@/shared/sard-ui/theme';
import { AuthNavigator, MainNavigator } from './Navigators';

// Long enough for the splash intro (book, wordmark, tagline) to play once.
const SPLASH_MIN_MS = 2400;

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.surface, primary: colors.primary },
};

const checkDevice = async (): Promise<string[]> => {
  const issues: string[] = [];
  try {
    if (JailMonkey.isJailBroken()) {
      issues.push('Rooted or jailbroken device detected');
    }
    // Emulators are allowed while developing so the app can be tested.
    if (!__DEV__ && (await DeviceInfo.isEmulator())) {
      issues.push('Emulator detected');
    }
  } catch {
    // A failing check must not block the app.
  }
  return issues;
};

const AppRouter = () => {
  const dispatch = useAppDispatch();
  const status = useAppSelector(s => s.session.status);
  const [ready, setReady] = useState(false);
  const [issues, setIssues] = useState<string[]>([]);
  const [splashGone, setSplashGone] = useState(false);
  const hideSplash = useCallback(() => setSplashGone(true), []);

  useEffect(() => {
    const started = Date.now();
    Promise.all([checkDevice(), dispatch(restoreSession())])
      .then(([found]) => setIssues(found))
      .finally(() => setTimeout(() => setReady(true), Math.max(0, SPLASH_MIN_MS - (Date.now() - started))));
  }, [dispatch]);

  const loaded = ready && status !== 'checking';

  // The app mounts under the splash, which then plays its exit and removes itself.
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      {loaded &&
        (issues.length ? (
          <SecurityScreen issues={issues} />
        ) : (
          <NavigationContainer theme={navTheme}>
            {status === 'signedIn' ? <MainNavigator /> : <AuthNavigator />}
          </NavigationContainer>
        ))}
      {!splashGone && <SplashScreen done={loaded} onFinish={hideSplash} />}
    </View>
  );
};

export default AppRouter;
