import React, { useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { ClipboardList } from 'lucide-react-native';
import { api } from '../api/client';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  agendado:    { label: 'Agendado',    color: colors.blue },
  finalizado:  { label: 'Finalizado',  color: colors.success },
  em_andamento:{ label: 'Ao Vivo',     color: colors.danger },
  cancelado:   { label: 'Cancelado',   color: colors.muted },
};

function getStatus(raw: string) {
  const key = (raw || '').toLowerCase().replace(' ', '_');
  return STATUS_CONFIG[key] || { label: raw || 'Agendado', color: colors.warning };
}

export function SumulasScreen() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    api.matches().then(r => setMatches(r.results || r || [])).catch(() => {}).finally(() => setLoading(false));
  }
  useEffect(() => { load(); }, []);

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.teal} />}>
      <Text style={styles.h1}>Súmulas</Text>
      <Text style={styles.sub}>Partidas e status das súmulas</Text>

      {matches.map(m => {
        const home = m.home_team?.name || m.home_team || 'Casa';
        const away = m.away_team?.name || m.away_team || 'Visitante';
        const status = getStatus(m.status);
        const hasScore = m.home_score !== undefined && m.home_score !== null;

        return (
          <View key={m.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.competitionRow}>
                <Text style={styles.competition} numberOfLines={1}>
                  {m.competition?.name || m.competition || 'Competição'}
                </Text>
                <View style={[styles.statusBadge, { borderColor: status.color + '55', backgroundColor: status.color + '18' }]}>
                  <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                </View>
              </View>
              {m.date && <Text style={styles.date}>{m.date}{m.time ? ` • ${m.time}` : ''}</Text>}
            </View>

            <View style={styles.matchRow}>
              <Text style={styles.teamName} numberOfLines={2}>{home}</Text>
              <View style={styles.scoreWrap}>
                {hasScore
                  ? (
                    <View style={styles.scoreBox}>
                      <Text style={styles.scoreText}>{m.home_score}</Text>
                      <Text style={styles.scoreSep}>×</Text>
                      <Text style={styles.scoreText}>{m.away_score}</Text>
                    </View>
                  )
                  : <Text style={styles.vs}>VS</Text>
                }
              </View>
              <Text style={[styles.teamName, styles.teamRight]} numberOfLines={2}>{away}</Text>
            </View>

            <View style={styles.cardFooter}>
              <View style={[styles.sumulaPill, { borderColor: m.sumula_uploaded ? colors.success + '55' : colors.border }]}>
                <Text style={[styles.sumulaText, { color: m.sumula_uploaded ? colors.success : colors.muted }]}>
                  {m.sumula_uploaded ? '✓ Súmula enviada' : '✗ Sem súmula'}
                </Text>
              </View>
              {m.venue && <Text style={styles.venue} numberOfLines={1}>{m.venue}</Text>}
            </View>
          </View>
        );
      })}

      {!matches.length && !loading && (
        <View style={styles.empty}>
          <ClipboardList color={colors.border} size={48} />
          <Text style={styles.emptyTitle}>Nenhuma súmula</Text>
          <Text style={styles.emptyText}>As partidas e súmulas aparecerão aqui.</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  sub: { color: colors.muted, fontSize: 13, marginBottom: 18, marginTop: 2 },

  card: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 16, marginBottom: 12, overflow: 'hidden',
  },
  cardHeader: { padding: 12, paddingBottom: 8 },
  competitionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  competition: { color: colors.muted, fontSize: 12, fontWeight: '700', flex: 1 },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  statusText: { fontSize: 11, fontWeight: '800' },
  date: { color: colors.muted, fontSize: 11, marginTop: 4 },

  matchRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  teamName: { flex: 1, color: colors.text, fontWeight: '800', fontSize: 14, lineHeight: 20 },
  teamRight: { textAlign: 'right' },
  scoreWrap: { paddingHorizontal: 12 },
  scoreBox: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  scoreText: { color: colors.teal, fontSize: 22, fontWeight: '900' },
  scoreSep: { color: colors.muted, fontSize: 16, fontWeight: '700' },
  vs: { color: colors.muted, fontWeight: '900', fontSize: 14 },

  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface2,
  },
  sumulaPill: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  sumulaText: { fontSize: 11, fontWeight: '700' },
  venue: { color: colors.muted, fontSize: 11, flex: 1, textAlign: 'right' },

  empty: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyTitle: { color: colors.textDim, fontSize: 17, fontWeight: '800' },
  emptyText: { color: colors.muted, textAlign: 'center', maxWidth: 240, lineHeight: 20 },
});
