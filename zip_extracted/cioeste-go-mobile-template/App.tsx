import React, { useEffect, useState } from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { setSessionExpiredHandler } from './src/api/client';
import { colors } from './src/theme/colors';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('@cioeste:access')
      .then(token => setSigned(!!token))
      .finally(() => setBooting(false));

    setSessionExpiredHandler(() => setSigned(false));
  }, []);

  if (booting) return null;

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={{ ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.background } }}>
        <StatusBar style="light" />
        <RootNavigator signed={signed} onLogin={() => setSigned(true)} onLogout={() => setSigned(false)} />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
