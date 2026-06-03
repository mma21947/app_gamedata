import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '../api/client';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

export function SumulasScreen() {
  const [matches, setMatches] = useState<any[]>([]);
  useEffect(() => { api.matches().then(r => setMatches(r.results || r || [])).catch(() => {}); }, []);

  return (
    <Screen>
      <Text style={styles.h1}>Súmulas</Text>
      <Text style={styles.p}>Acompanhe os eventos e status das súmulas</Text>
      {matches.map(m => (
        <Card
          key={m.id}
          title={`${m.home_team?.name || m.home_team || 'Casa'} x ${m.away_team?.name || m.away_team || 'Visitante'}`}
          subtitle={`${m.competition?.name || ''} • ${m.date || ''}`}
          right={<Text style={styles.badge}>{m.status || 'Agendado'}</Text>}
        >
          <View style={styles.footer}>
            <Text style={styles.meta}>Súmula: {m.sumula_uploaded ? '✓ Enviada' : '✗ Não enviada'}</Text>
            <Text style={[styles.placar, !!m.score_home && { color: colors.teal }]}>
              {m.score_home !== undefined ? `${m.score_home} x ${m.score_away}` : 'Sem placar'}
            </Text>
          </View>
        </Card>
      ))}
      {!matches.length && <Card><Text style={styles.empty}>Nenhuma súmula encontrada.</Text></Card>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { color: colors.text, fontSize: 26, fontWeight: '900' },
  p: { color: colors.muted, marginBottom: 14 },
  badge: { color: colors.warning, fontWeight: '900', fontSize: 12 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  meta: { color: colors.muted },
  placar: { color: colors.muted, fontWeight: '900' },
  empty: { color: colors.muted, textAlign: 'center' }
});
