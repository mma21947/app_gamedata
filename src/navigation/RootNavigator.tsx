
import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Shield, Users, ClipboardList, Presentation } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { TacticalBoardScreen } from '../screens/TacticalBoardScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { TeamsScreen } from '../screens/TeamsScreen';
import { AthletesScreen } from '../screens/AthletesScreen';
import { SumulasScreen } from '../screens/SumulasScreen';
import { TeamEditScreen } from '../screens/TeamEditScreen';
import { TeamCreateScreen } from '../screens/TeamCreateScreen';
import { PlayerCreateScreen } from '../screens/PlayerCreateScreen';
import { PlayerEditScreen } from '../screens/PlayerEditScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function TabIcon({ Icon, focused, color }: { Icon: any; focused: boolean; color: string }) {
  return (
    <View style={[tabStyles.wrap, focused && tabStyles.active]}>
      <Icon color={color} size={20} />
    </View>
  );
}
const tabStyles = StyleSheet.create({
  wrap: { padding: 6, borderRadius: 10 },
  active: { backgroundColor: colors.teal + '25' },
});

function MainTabs({ onLogout }: { onLogout: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 56 + insets.bottom,
          paddingBottom: insets.bottom || 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="Dashboard"
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon Icon={Home} focused={focused} color={color} /> }}
      >
        {() => <DashboardScreen onLogout={onLogout} />}
      </Tabs.Screen>
      <Tabs.Screen
        name="Meu Time"
        component={TeamsScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon Icon={Shield} focused={focused} color={color} /> }}
      />
      <Tabs.Screen
        name="Atletas"
        component={AthletesScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon Icon={Users} focused={focused} color={color} /> }}
      />
      <Tabs.Screen
        name="Súmulas"
        component={SumulasScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon Icon={ClipboardList} focused={focused} color={color} /> }}
      />
      {/* <Tabs.Screen
        name="Lousa"
        component={TacticalBoardScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon Icon={Presentation} focused={focused} color={color} /> }}
      /> */}
    </Tabs.Navigator>
  );
}

const stackHeader = (title: string) => ({
  headerShown: true,
  title,
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '800' as const, fontSize: 17 },
  headerShadowVisible: false,
  headerBackTitleVisible: false,
});

export function RootNavigator({ signed, onLogin, onLogout }: { signed: boolean; onLogin: () => void; onLogout: () => void }) {
  function handleLogout() {
    Alert.alert('Encerrar sessão', 'Deseja sair da sua conta?', [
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
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      {!signed ? (
        <Stack.Screen name="Login">{() => <LoginScreen onLogged={onLogin} />}</Stack.Screen>
      ) : (
        <>
          <Stack.Screen name="Main">{() => <MainTabs onLogout={handleLogout} />}</Stack.Screen>
          <Stack.Screen name="DetalheEquipe" component={TeamEditScreen} options={stackHeader('Detalhes da Equipe')} />
          <Stack.Screen name="DetalheAtleta" component={PlayerEditScreen} options={stackHeader('Detalhes do Atleta')} />
          <Stack.Screen name="CadastrarEquipe" component={TeamCreateScreen} options={stackHeader('Nova Equipe')} />
          <Stack.Screen name="CadastrarAtleta" component={PlayerCreateScreen} options={stackHeader('Novo Atleta')} />
        </>
      )}
    </Stack.Navigator>
  );
}
