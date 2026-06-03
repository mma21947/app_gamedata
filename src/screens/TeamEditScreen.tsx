import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '../api/client';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

export function TeamEditScreen({ route, navigation }: any) {
  const team = route.params?.team || {};
  const [players, setPlayers] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);

  useEffect(() => {
    if (team?.id) {
      api.teamPlayers(team.id).then(r => setPlayers(r.results || r || [])).catch(() => {});
      api.teamStaff(team.id).then(r => setStaff(r.results || r || [])).catch(() => {});
    }
  }, [team?.id]);

  function Row({ label, value }: { label: string; value: string }) {
    return (
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value || '-'}</Text>
      </View>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: team.color || team.cor || colors.blue }]}>
          <Text style={styles.badgeText}>{team.acronym || team.sigla || '?'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.h1}>{team.name || team.nome || 'Equipe'}</Text>
          <Text style={styles.sub}>{team.sport || team.modalidade || '-'} • {team.gender || team.genero || '-'}</Text>
        </View>
      </View>

      <Card title="Dados da Equipe">
        <Row label="Categoria" value={team.category || team.categoria} />
        <Row label="Cidade" value={team.city || team.cidade} />
        <Row label="Ginásio" value={team.gym || team.ginasio} />
        <Row label="Contato" value={team.contact || team.contato} />
        <Row label="Telefone" value={team.phone || team.telefone} />
        <Row label="E-mail" value={team.email} />
      </Card>

      <Card title="Atletas" subtitle={`${players.length} atleta(s) nesta equipe`}>
        {players.length === 0 && <Text style={styles.empty}>Nenhum atleta vinculado</Text>}
        {players.map((p: any) => (
          <View key={p.id} style={styles.playerRow}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{String(p.name || p.nome || '?')[0]}</Text></View>
            <View>
              <Text style={styles.playerName}>{p.name || p.nome}</Text>
              <Text style={styles.playerMeta}>{p.position || p.posicao || '-'} • {p.status || 'Ativo'}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Card title="Comissão Técnica">
        {staff.length === 0 && <Text style={styles.empty}>Nenhum membro cadastrado</Text>}
        {staff.map((s: any) => (
          <View key={s.id} style={styles.playerRow}>
            <Text style={styles.playerName}>{s.name || s.nome}</Text>
            <Text style={styles.playerMeta}>{s.role || s.funcao || '-'} • {s.phone || s.telefone || '-'}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  badge: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  h1: { color: colors.text, fontSize: 22, fontWeight: '900' },
  sub: { color: colors.muted, marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { color: colors.muted, fontSize: 13 },
  value: { color: colors.text, fontWeight: '700', fontSize: 13, maxWidth: '60%', textAlign: 'right' },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '900' },
  playerName: { color: colors.text, fontWeight: '700' },
  playerMeta: { color: colors.muted, fontSize: 12 },
  empty: { color: colors.muted, textAlign: 'center', paddingVertical: 8 }
});
