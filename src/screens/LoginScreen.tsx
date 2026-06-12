import React, { useState } from 'react';
import { Alert, Image, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';
import { AppButton } from '../components/AppButton';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export function LoginScreen({ onLogged }: { onLogged: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Campos obrigatórios', 'Informe e-mail e senha para continuar.');
      return;
    }
    try {
      setLoading(true);
      const data = await api.login(email.trim(), password.trim());
      if (data.user?.role === 'admin') {
        Alert.alert('Acesso restrito', 'Este app é direcionado para usuários não administradores.');
        return;
      }
      await AsyncStorage.multiSet([
        ['@cioeste:access', data.access],
        ['@cioeste:refresh', data.refresh],
        ['@cioeste:user', JSON.stringify(data.user)],
      ]);
      onLogged();
    } catch (e: any) {
      Alert.alert('Não foi possível entrar', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ImageBackground source={require('../../src/img/fundo-login.jpeg')} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <View style={styles.logoBox}>
            <View style={styles.logoCard}>
              <Image source={require('../../src/img/logo_gamedata.png')} style={styles.logo} resizeMode="contain" />
            </View>
            <Text style={styles.tagline}>O esporte da região, agora com você</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.accentBar} />
            <View style={styles.formInner}>
              <Text style={styles.formTitle}>Entrar</Text>
              <Text style={styles.formSub}>Acesse sua conta para continuar</Text>
              <TextField
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                placeholder="seu@email.com"
              />
              <TextField
                label="Senha"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                placeholder="••••••••"
              />
              <AppButton title="Acessar" onPress={handleLogin} loading={loading} style={styles.submitBtn} />
            </View>
          </View>

          <Text style={styles.footer}>GameData © 2026</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(6,14,26,0.72)' },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingBottom: 40 },

  logoBox: { alignItems: 'center', marginBottom: 32 },
  logoCard: {
    backgroundColor: 'rgba(13, 26, 43, 0.26)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 165, 0.14)',
    marginBottom: 14,
  },
  logo: { width: 360, height: 230 },
  tagline: { color: colors.muted, fontSize: 13, letterSpacing: 0.5 },

  form: {
    backgroundColor: 'rgba(35, 43, 13, 0.26)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  accentBar: { height: 3, backgroundColor: colors.teal },
  formInner: { padding: 22 },
  formTitle: { color: colors.text, fontSize: 24, fontWeight: '900', marginBottom: 4 },
  formSub: { color: colors.muted, fontSize: 13, marginBottom: 22 },
  submitBtn: { marginTop: 6 },

  footer: { color: colors.muted, textAlign: 'center', marginTop: 28, fontSize: 12 },
});
