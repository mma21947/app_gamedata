import React, { useState } from 'react';
import { Alert, Image, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';
import { AppButton } from '../components/AppButton';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';

export function LoginScreen({ onLogged }: { onLogged: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    try {
      setLoading(true);
      const data = await api.login(email.trim(), password.trim());
      if (data.user?.role === 'admin') {
        Alert.alert('Acesso restrito', 'Este app template é direcionado para usuário não administrador.');
        return;
      }
      await AsyncStorage.multiSet([
        ['@cioeste:access', data.access],
        ['@cioeste:refresh', data.refresh],
        ['@cioeste:user', JSON.stringify(data.user)]
      ]);
      onLogged();
    } catch (e: any) {
      Alert.alert('Não foi possível entrar', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ImageBackground source={require('../../src/img/fundo-login.jpeg')} style={styles.container} resizeMode="cover">
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.overlay} keyboardShouldPersistTaps="handled">
          <View style={styles.logoBox}>
            <Image source={require('../../src/img/logo_cioeste.png')} style={styles.logoImg} resizeMode="contain" />
            <Text style={styles.sub}>O esporte da região, agora com você</Text>
          </View>
          <View style={styles.form}>
            <Text style={styles.title}>Entrar</Text>
            <TextField label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <TextField label="Senha" value={password} onChangeText={setPassword} secureTextEntry />
            <AppButton title="Acessar" onPress={handleLogin} loading={loading} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  overlay: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(41, 96, 178, 0.46)' },
  logoBox: { alignItems: 'center', marginBottom: 26 },
  logoImg: { width: 300, height: 200, marginBottom: 8, backgroundColor: 'rgba(245, 241, 241, 0.31)', borderRadius: 12, padding: 8 },
  sub: { color: colors.muted, marginTop: 4 },
  form: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 22, padding: 18 },
  title: { color: colors.text, fontSize: 22, fontWeight: '900', marginBottom: 16 }
});
