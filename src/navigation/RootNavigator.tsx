import React, { useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Shield, Users, ClipboardList } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { TeamsScreen } from '../screens/TeamsScreen';
import { AthletesScreen } from '../screens/AthletesScreen';
import { SumulasScreen } from '../screens/SumulasScreen';
import { TeamEditScreen } from '../screens/TeamEditScreen';
import { TeamCreateScreen } from '../screens/TeamCreateScreen';
import { PlayerCreateScreen } from '../screens/PlayerCreateScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs({ onLogout }: { onLogout: () => void }) {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border }, tabBarActiveTintColor: colors.teal, tabBarInactiveTintColor: colors.muted }}>
      <Tabs.Screen name="Dashboard" options={{ tabBarIcon: p => <Home {...p} size={20} /> }}>
        {() => <DashboardScreen onLogout={onLogout} />}
      </Tabs.Screen>
      <Tabs.Screen name="Meu Time" component={TeamsScreen} options={{ tabBarIcon: p => <Shield {...p} size={20} /> }} />
      <Tabs.Screen name="Atletas" component={AthletesScreen} options={{ tabBarIcon: p => <Users {...p} size={20} /> }} />
      <Tabs.Screen name="Súmulas" component={SumulasScreen} options={{ tabBarIcon: p => <ClipboardList {...p} size={20} /> }} />
    </Tabs.Navigator>
  );
}

export function RootNavigator({ signed, onLogin, onLogout }: { signed: boolean; onLogin: () => void; onLogout: () => void }) {

  function handleLogout() {
    Alert.alert('Sair', 'Deseja encerrar a sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair', style: 'destructive', onPress: async () => {
          await AsyncStorage.multiRemove(['@cioeste:access', '@cioeste:refresh', '@cioeste:user']);
          onLogout();
        }
      }
    ]);
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!signed
        ? (
          <Stack.Screen name="Login">{() => <LoginScreen onLogged={onLogin} />}</Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Main">{() => <MainTabs onLogout={handleLogout} />}</Stack.Screen>
            <Stack.Screen name="DetalheEquipe" component={TeamEditScreen} options={{ headerShown: true, title: 'Detalhes da Equipe', headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text }} />
            <Stack.Screen name="CadastrarEquipe" component={TeamCreateScreen} options={{ headerShown: true, title: 'Nova Equipe', headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text }} />
            <Stack.Screen name="CadastrarAtleta" component={PlayerCreateScreen} options={{ headerShown: true, title: 'Novo Atleta', headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text }} />
          </>
        )
      }
    </Stack.Navigator>
  );
}
