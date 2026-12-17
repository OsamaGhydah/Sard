import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import store from '@/shared/store/store';
import AppRouter from '@/app/navigation/AppRouter';
import SecurityScreen from '@/app/screens/SecurityScreen';
import { runStartupSecurityChecks } from '@/shared/lib/security';

enableScreens();

const App = () => {
  const [checked, setChecked] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    runStartupSecurityChecks()
      .then(r => setBlocked(r.blocked))
      .catch(() => {})
      .finally(() => setChecked(true));
  }, []);

  if (!checked) {
    return null;
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <>
          <StatusBar barStyle="dark-content" />
          {blocked ? <SecurityScreen /> : <AppRouter />}
        </>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
