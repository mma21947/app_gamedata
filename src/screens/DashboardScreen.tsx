import React, { useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { CalendarCheck, Check, Clock, LogOut, ShieldAlert, Trophy, Users } from 'lucide-react-native';
import { api } from '../api/client';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

const metrics = [
  ['clubs', 'Clubes', Trophy], ['teams', 'Equipes', Users], ['matches', 'Partidas', CalendarCheck],
  ['finished', 'Finalizadas', Check], ['scheduled', 'Agendadas', Clock], ['pending', 'Pendentes', ShieldAlert]
];

export function DashboardScreen({ onLogout }: { onLogout?: () => void }) {
  const [data, setData] = useState<any>({});
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    setRefreshing(true);
    try {
      const [general, teamSummary, matchStats] = await Promise.allSettled([api.dashboard(), api.teamDashboard(), api.matchesDashboard()]);
      setData({
        general: general.status === 'fulfilled' ? general.value : {},
        teamSummary: teamSummary.status === 'fulfilled' ? teamSummary.value : {},
        matchStats: matchStats.status === 'fulfilled' ? matchStats.value : {}
      });
    } finally { setRefreshing(false); }
  }
  useEffect(() => { load(); }, []);

  return (
    <Screen style={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor={colors.teal} />}>
      <View style={styles.header}>
        <View>
          <Text style={styles.h1}>Dashboard</Text>
          <Text style={styles.p}>Visão geral do seu clube/time</Text>
        </View>
        {onLogout && (
          <Pressable onPress={onLogout} style={styles.logoutBtn} hitSlop={8}>
            <LogOut color={colors.danger} size={22} />
          </Pressable>
        )}
      </View>
      <View style={styles.grid}>
        {metrics.map(([key, label, Icon]: any) => <Card key={key} style={styles.metric}><Icon color={colors.teal} size={20}/><Text style={styles.value}>{data.general?.[key] ?? data.matchStats?.[key] ?? 0}</Text><Text style={styles.label}>{label}</Text></Card>)}
      </View>
      <Card title="Próximas Partidas" subtitle="Agenda do seu time"><Text style={styles.empty}>Nenhuma partida agendada</Text></Card>
      <Card title="Top Aces" subtitle="Ranking da competição"><Text style={styles.empty}>Sem dados disponíveis</Text></Card>
      <Card title="Ações rápidas"><Text style={styles.action}>Meu Time • Atletas • Súmulas • Ranking</Text></Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 22 },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 },
  h1: { color: colors.text, fontSize: 28, fontWeight: '900' },
  p: { color: colors.muted },
  logoutBtn: { padding: 8, backgroundColor: colors.surface2, borderRadius: 10, borderWidth: 1, borderColor: colors.border, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metric: { width: '47%', minHeight: 104 },
  value: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 10 },
  label: { color: colors.muted, textTransform: 'uppercase', fontSize: 11 },
  empty: { color: colors.muted },
  action: { color: colors.text, fontWeight: '700' }
});
