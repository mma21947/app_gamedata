import React, { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarCheck, Check, Clock, LogOut, ShieldAlert, Trophy, Users } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

const METRICS = [
  { key: 'clubs',     label: 'Clubes',     Icon: Trophy,       color: '#2dd4bf', bg: '#042f2e', border: '#14b8a6' },
  { key: 'teams',     label: 'Equipes',    Icon: Users,        color: '#93c5fd', bg: '#1e3a5f', border: '#3b82f6' },
  { key: 'matches',   label: 'Partidas',   Icon: CalendarCheck,color: '#d8b4fe', bg: '#3b0764', border: '#8b5cf6' },
  { key: 'finished',  label: 'Finalizadas',Icon: Check,        color: '#86efac', bg: '#052e16', border: '#22c55e' },
  { key: 'scheduled', label: 'Agendadas',  Icon: Clock,        color: '#fde68a', bg: '#451a03', border: '#f59e0b' },
  { key: 'pending',   label: 'Pendentes',  Icon: ShieldAlert,  color: '#fca5a5', bg: '#450a0a', border: '#ef4444' },
];

export function DashboardScreen({ onLogout }: { onLogout?: () => void }) {
  const [data, setData] = useState<any>({});
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<any>({});

  async function load() {
    setRefreshing(true);
    try {
      const stored = await AsyncStorage.getItem('@cioeste:user');
      if (stored) setUser(JSON.parse(stored));
      const [g, t, m] = await Promise.allSettled([api.dashboard(), api.teamDashboard(), api.matchesDashboard()]);
      setData({
        general:    g.status === 'fulfilled' ? g.value : {},
        teamSummary:t.status === 'fulfilled' ? t.value : {},
        matchStats: m.status === 'fulfilled' ? m.value : {},
      });
    } finally { setRefreshing(false); }
  }
  useEffect(() => { load(); }, []);

  const clubName = user.club_name || user.nome || '';
  const firstName = clubName.split(' ')[0] || 'Dashboard';

  return (
    <SafeAreaView style={s.safe}>
      {/* ━━━ HERO BANNER ━━━ */}
      <View style={s.hero}>
        <View style={s.heroAccent} />
        <View style={s.heroContent}>
          <View style={s.heroText}>
            <Text style={s.heroLabel}>BEM-VINDO</Text>
            <Text style={s.heroName} numberOfLines={2}>{clubName || 'Cioeste GO'}</Text>
            {user.sport
              ? <View style={s.sportTag}><Text style={s.sportTagText}>{String(user.sport).toUpperCase()}</Text></View>
              : null
            }
          </View>
          {onLogout && (
            <Pressable onPress={onLogout} style={s.logoutBtn} hitSlop={12}>
              <LogOut color="#f87171" size={20} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor="#14b8a6" />}
      >
        {/* ━━━ METRICS GRID ━━━ */}
        <Text style={s.section}>ESTATÍSTICAS GERAIS</Text>
        <View style={s.grid}>
          {METRICS.map(({ key, label, Icon, color, bg, border }) => {
            const val = data.general?.[key] ?? data.matchStats?.[key] ?? 0;
            return (
              <View key={key} style={[s.metricCard, { backgroundColor: bg, borderColor: border }]}>
                <Icon color={color} size={22} />
                <Text style={[s.metricNum, { color }]}>{val}</Text>
                <Text style={s.metricLabel}>{label}</Text>
              </View>
            );
          })}
        </View>

        {/* ━━━ MEU TIME ━━━ */}
        {data.teamSummary?.team_name ? (
          <>
            <Text style={s.section}>MINHA EQUIPE</Text>
            <View style={[s.teamCard, { borderLeftColor: data.teamSummary.team_color || '#14b8a6' }]}>
              <View style={[s.teamDot, { backgroundColor: data.teamSummary.team_color || '#14b8a6' }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.teamName}>{data.teamSummary.team_name}</Text>
                {data.teamSummary.players_count != null &&
                  <Text style={s.teamSub}>{data.teamSummary.players_count} atleta(s)</Text>}
              </View>
            </View>
          </>
        ) : null}

        {/* ━━━ PRÓXIMAS PARTIDAS ━━━ */}
        <Text style={s.section}>PRÓXIMAS PARTIDAS</Text>
        <View style={s.emptyBox}>
          <CalendarCheck color="#243348" size={40} />
          <Text style={s.emptyText}>Nenhuma partida agendada</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#060e1a' },

  /* Hero */
  hero: { backgroundColor: '#0d1a2b', borderBottomWidth: 1, borderBottomColor: '#243348', overflow: 'hidden' },
  heroAccent: { height: 4, backgroundColor: '#14b8a6', width: '100%' },
  heroContent: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', padding: 20, paddingTop: 14 },
  heroText: { flex: 1, gap: 6 },
  heroLabel: { color: '#7a94b4', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  heroName: { color: '#eef4ff', fontSize: 24, fontWeight: '900', letterSpacing: -0.5, lineHeight: 28 },
  sportTag: { alignSelf: 'flex-start', backgroundColor: '#14b8a622', borderWidth: 1, borderColor: '#14b8a655', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  sportTagText: { color: '#14b8a6', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  logoutBtn: { padding: 10, backgroundColor: '#ef444415', borderRadius: 12, borderWidth: 1, borderColor: '#ef444440', marginLeft: 12 },

  scroll: { padding: 16, paddingBottom: 40 },

  section: { color: '#7a94b4', fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 12, marginTop: 8 },

  /* Metrics */
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  metricCard: { width: '30.5%', borderWidth: 1.5, borderRadius: 16, padding: 14, gap: 8 },
  metricNum: { fontSize: 30, fontWeight: '900', lineHeight: 34 },
  metricLabel: { color: '#7a94b4', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },

  /* Team */
  teamCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#0d1a2b', borderWidth: 1, borderColor: '#243348', borderRadius: 14, padding: 16, borderLeftWidth: 4, marginBottom: 24 },
  teamDot: { width: 12, height: 12, borderRadius: 6 },
  teamName: { color: '#eef4ff', fontWeight: '900', fontSize: 16 },
  teamSub: { color: '#7a94b4', fontSize: 13, marginTop: 3 },

  /* Empty */
  emptyBox: { backgroundColor: '#0d1a2b', borderWidth: 1, borderColor: '#243348', borderRadius: 14, padding: 36, alignItems: 'center', gap: 12 },
  emptyText: { color: '#7a94b4', fontSize: 14 },
});
