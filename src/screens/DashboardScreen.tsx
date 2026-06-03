import React, { useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { CalendarCheck, Check, Clock, LogOut, ShieldAlert, Trophy, Users, ChevronRight } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

const METRICS = [
  { key: 'clubs',     label: 'Clubes',    Icon: Trophy,       color: colors.teal,    bg: colors.tealDark },
  { key: 'teams',     label: 'Equipes',   Icon: Users,        color: colors.blue,    bg: colors.blueDark },
  { key: 'matches',   label: 'Partidas',  Icon: CalendarCheck,color: colors.purple,  bg: '#5b21b6' },
  { key: 'finished',  label: 'Finalizadas',Icon: Check,       color: colors.success, bg: colors.successDark },
  { key: 'scheduled', label: 'Agendadas', Icon: Clock,        color: colors.warning, bg: colors.warningDark },
  { key: 'pending',   label: 'Pendentes', Icon: ShieldAlert,  color: colors.danger,  bg: colors.dangerDark },
];

export function DashboardScreen({ onLogout }: { onLogout?: () => void }) {
  const [data, setData] = useState<any>({});
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState('');

  async function load() {
    setRefreshing(true);
    try {
      const stored = await AsyncStorage.getItem('@cioeste:user');
      if (stored) {
        const u = JSON.parse(stored);
        setUserName(u.nome || u.name || u.email || '');
      }
      const [general, teamSummary, matchStats] = await Promise.allSettled([
        api.dashboard(), api.teamDashboard(), api.matchesDashboard()
      ]);
      setData({
        general:     general.status     === 'fulfilled' ? general.value     : {},
        teamSummary: teamSummary.status === 'fulfilled' ? teamSummary.value : {},
        matchStats:  matchStats.status  === 'fulfilled' ? matchStats.value  : {},
      });
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor={colors.teal} />}
      style={styles.content}
    >
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Text style={styles.greeting}>Bem-vindo 👋</Text>
          <Text style={styles.h1}>{userName ? userName.split(' ')[0] : 'Dashboard'}</Text>
        </View>
        {onLogout && (
          <Pressable onPress={onLogout} style={styles.logoutBtn} hitSlop={10}>
            <LogOut color={colors.danger} size={20} />
          </Pressable>
        )}
      </View>

      {data.teamSummary?.team_name && (
        <View style={styles.teamBanner}>
          <View style={[styles.teamDot, { backgroundColor: data.teamSummary.team_color || colors.teal }]} />
          <Text style={styles.teamBannerText}>{data.teamSummary.team_name}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>ESTATÍSTICAS</Text>
      <View style={styles.grid}>
        {METRICS.map(({ key, label, Icon, color, bg }) => {
          const val = data.general?.[key] ?? data.matchStats?.[key] ?? 0;
          return (
            <View key={key} style={[styles.metricCard, { borderColor: color + '33' }]}>
              <View style={[styles.metricIcon, { backgroundColor: bg + '55' }]}>
                <Icon color={color} size={18} />
              </View>
              <Text style={[styles.metricValue, { color }]}>{val}</Text>
              <Text style={styles.metricLabel}>{label}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>PRÓXIMAS PARTIDAS</Text>
      <Card accent={colors.teal}>
        <Text style={styles.emptyMsg}>Nenhuma partida agendada</Text>
      </Card>

      <Text style={styles.sectionTitle}>ACESSO RÁPIDO</Text>
      {[
        { label: 'Meu Time',  sub: 'Gerenciar equipes e elenco' },
        { label: 'Atletas',   sub: 'Cadastro e documentação' },
        { label: 'Súmulas',   sub: 'Súmulas e resultados' },
      ].map(({ label, sub }) => (
        <View key={label} style={styles.quickItem}>
          <View style={{ flex: 1 }}>
            <Text style={styles.quickLabel}>{label}</Text>
            <Text style={styles.quickSub}>{sub}</Text>
          </View>
          <ChevronRight color={colors.muted} size={18} />
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 20 },

  topBar: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 },
  topLeft: {},
  greeting: { color: colors.muted, fontSize: 13 },
  h1: { color: colors.text, fontSize: 30, fontWeight: '900', letterSpacing: -0.5 },
  logoutBtn: { padding: 9, backgroundColor: colors.surface2, borderRadius: 11, borderWidth: 1, borderColor: colors.border },

  teamBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 20,
  },
  teamDot: { width: 10, height: 10, borderRadius: 5 },
  teamBannerText: { color: colors.textDim, fontWeight: '700', fontSize: 14 },

  sectionTitle: { color: colors.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginBottom: 10, marginTop: 4 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  metricCard: {
    width: '30.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'flex-start',
    gap: 6,
  },
  metricIcon: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  metricValue: { fontSize: 26, fontWeight: '900', lineHeight: 30 },
  metricLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },

  emptyMsg: { color: colors.muted, textAlign: 'center', paddingVertical: 8 },

  quickItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 10,
  },
  quickLabel: { color: colors.text, fontWeight: '800', fontSize: 15 },
  quickSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
