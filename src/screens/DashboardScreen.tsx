import React, { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarCheck, Check, Clock, LogOut, ShieldAlert, Trophy, Users } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

const METRICS = [
  { key: 'clubs', label: 'Clubes', Icon: Trophy, color: '#2dd4bf', bg: '#042f2e', border: '#14b8a6' },
  { key: 'teams', label: 'Equipes', Icon: Users, color: '#93c5fd', bg: '#1e3a5f', border: '#3b82f6' },
  { key: 'matches', label: 'Partidas', Icon: CalendarCheck, color: '#d8b4fe', bg: '#3b0764', border: '#8b5cf6' },
  { key: 'finished', label: 'Finalizadas', Icon: Check, color: '#86efac', bg: '#052e16', border: '#22c55e' },
  { key: 'scheduled', label: 'Agendadas', Icon: Clock, color: '#fde68a', bg: '#451a03', border: '#f59e0b' },
  { key: 'pending', label: 'Pendentes', Icon: ShieldAlert, color: '#fca5a5', bg: '#450a0a', border: '#ef4444' },
];

export function DashboardScreen({ onLogout }: { onLogout?: () => void }) {
  const [data, setData] = useState<any>({});
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<any>({});
  const [recentResults, setRecentResults] = useState<any[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<any[]>([]);

  function normalizeStatus(status?: string) {
    return String(status || '').trim().toLowerCase();
  }

  function hasScore(match: any) {
    return match.home_score !== null && match.home_score !== undefined && match.away_score !== null && match.away_score !== undefined;
  }

  async function load() {
    setRefreshing(true);

    try {
      const stored = await AsyncStorage.getItem('@cioeste:user');
      if (stored) setUser(JSON.parse(stored));

      const [g, t, m, matchesResult] = await Promise.allSettled([
        api.dashboard(),
        api.teamDashboard(),
        api.matchesDashboard(),
        api.matches(),
      ]);

      setData({
        general: g.status === 'fulfilled' ? g.value : {},
        teamSummary: t.status === 'fulfilled' ? t.value : {},
        matchStats: m.status === 'fulfilled' ? m.value : {},
      });

      const matchesData =
        matchesResult.status === 'fulfilled'
          ? Array.isArray(matchesResult.value)
            ? matchesResult.value
            : matchesResult.value?.results || []
          : [];

      const finishedMatches = matchesData
        .filter((match: any) => normalizeStatus(match.status) === 'finalizado' || hasScore(match))
        .slice(0, 5);

      const scheduledMatches = matchesData
        .filter((match: any) => normalizeStatus(match.status) === 'agendado')
        .sort((a: any, b: any) => {
          const dateA = `${a.date || ''} ${a.time || ''}`;
          const dateB = `${b.date || ''} ${b.time || ''}`;
          return dateA.localeCompare(dateB);
        })
        .slice(0, 5);

      setRecentResults(finishedMatches);
      setUpcomingMatches(scheduledMatches);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const clubName = user.club_name || user.nome || '';

  // Função para retornar a data no formato BR
  function formatDateBR(date?: string) {
    if (!date) return '';
    const [year, month, day] = date.split('-');
    if (!year || !month || !day) return date;
    return `${day}/${month}/${year}`;
  }

  // Função para retornar a hora no formato HH:MM
  function formatTimeBR(time?: string) {
    if (!time) return '';
    return time.slice(0, 5);
  }

  return (
    <SafeAreaView style={s.safe}>
      {/* ━━━ HERO BANNER ━━━ */}
      <View style={s.hero}>
        <View style={s.heroAccent} />
        <View style={s.heroContent}>
          <View style={s.heroText}>
            <Text style={s.heroLabel}>BEM-VINDO</Text>
            <Text style={s.heroName} numberOfLines={2}>{clubName || 'Cioeste GO'}</Text>
            {user.sport ? (
              <View style={s.sportTag}>
                <Text style={s.sportTagText}>{String(user.sport).toUpperCase()}</Text>
              </View>
            ) : null}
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
                {data.teamSummary.players_count != null ? (
                  <Text style={s.teamSub}>{data.teamSummary.players_count} atleta(s)</Text>
                ) : null}
              </View>
            </View>
          </>
        ) : null}

        {/* ━━━ RESULTADOS DAS PARTIDAS ━━━ */}
        {recentResults.length > 0 ? (
          <>
            <Text style={s.section}>RESULTADOS DAS PARTIDAS</Text>

            <View style={s.resultsBox}>
              {recentResults.map((match) => (
                <View key={match.id} style={s.resultCard}>
                  {match.competition_name ? (
                    <Text style={s.resultCompetition} numberOfLines={1}>
                      Rodada {match.round_number} - {formatDateBR(match.date)} - {formatTimeBR(match.time)}
                    </Text>
                  ) : null}

                  <View style={s.resultTeams}>
                    <Text style={s.resultTeamName} numberOfLines={1}>
                      {match.home_team_name}
                    </Text>

                    <View style={s.scoreBox}>
                      <Text style={s.scoreText}>{match.home_score}</Text>
                      <Text style={s.scoreSeparator}>x</Text>
                      <Text style={s.scoreText}>{match.away_score}</Text>
                    </View>

                    <Text style={s.resultTeamName} numberOfLines={1}>
                      {match.away_team_name}
                    </Text>
                  </View>

                  {match.competition_name ? (
                    <Text style={s.resultCompetition} numberOfLines={1}>
                      {match.competition_name}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>
          </>
        ) : null}

        {/* ━━━ PRÓXIMAS PARTIDAS ━━━ */}
        {upcomingMatches.length > 0 ? (
          <>
            <Text style={s.section}>PRÓXIMAS PARTIDAS</Text>

            <View style={s.resultsBox}>
              {upcomingMatches.map((match) => (
                <View key={match.id} style={s.resultCard}>
                  {match.competition_name ? (
                    <Text style={s.resultCompetition} numberOfLines={1}>
                      Rodada {match.round_number} - {formatDateBR(match.date)} - {formatTimeBR(match.time)}
                    </Text>
                  ) : null}

                  <View style={s.resultTeams}>
                    <Text style={s.resultTeamName} numberOfLines={1}>
                      {match.home_team_name}
                    </Text>

                    <View style={s.scoreBox}>
                      <Text style={s.scoreText}>{formatTimeBR(match.time)}</Text>
                    </View>

                    <Text style={s.resultTeamName} numberOfLines={1}>
                      {match.away_team_name}
                    </Text>
                  </View>

                  {match.venue ? (
                    <Text style={s.resultCompetition} numberOfLines={1}>
                      {match.venue}
                    </Text>
                  ) : null}

                  {match.competition_name ? (
                    <Text style={s.resultCompetition} numberOfLines={1}>
                      {match.competition_name}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>
          </>
        ) : null}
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

  /* Results */
  resultsBox: {
    gap: 10,
    marginBottom: 24,
  },

  resultCard: {
    backgroundColor: '#0d1a2b',
    borderWidth: 1,
    borderColor: '#243348',
    borderRadius: 14,
    padding: 14,
  },

  resultTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  resultTeamName: {
    flex: 1,
    color: '#eef4ff',
    fontSize: 13,
    fontWeight: '800',
  },

  scoreBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#060e1a',
    borderWidth: 1,
    borderColor: '#14b8a655',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 78,
  },

  scoreText: {
    color: '#14b8a6',
    fontSize: 18,
    fontWeight: '900',
  },

  scoreSeparator: {
    color: '#7a94b4',
    fontSize: 13,
    fontWeight: '800',
    marginHorizontal: 6,
  },

  resultCompetition: {
    color: '#7a94b4',
    fontSize: 11,
    marginTop: 8,
    fontWeight: '700',
  },

  /* Team */
  teamCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#0d1a2b', borderWidth: 1, borderColor: '#243348', borderRadius: 14, padding: 16, borderLeftWidth: 4, marginBottom: 24 },
  teamDot: { width: 12, height: 12, borderRadius: 6 },
  teamName: { color: '#eef4ff', fontWeight: '900', fontSize: 16 },
  teamSub: { color: '#7a94b4', fontSize: 13, marginTop: 3 },

  /* Empty */
  emptyBox: { backgroundColor: '#0d1a2b', borderWidth: 1, borderColor: '#243348', borderRadius: 14, padding: 36, alignItems: 'center', gap: 12 },
  emptyText: { color: '#7a94b4', fontSize: 14 },
});
