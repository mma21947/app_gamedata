import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

export function PlayerEditScreen({ route }: any) {
  const player = route.params?.player || {};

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
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{String(player.name || player.nome || '?')[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.h1}>{player.name || player.nome || 'Atleta'}</Text>
          <Text style={[styles.status, { color: player.status === 'Inativo' ? colors.warning : colors.success }]}>
            {player.status || 'Ativo'}
          </Text>
        </View>
      </View>

      <Card title="Dados Pessoais">
        <Row label="CPF" value={player.cpf} />
        <Row label="Nascimento" value={player.birth_date || player.data_nascimento} />
        <Row label="Município" value={player.municipality || player.municipio} />
        <Row label="Telefone" value={player.phone || player.telefone} />
        <Row label="E-mail" value={player.email} />
      </Card>

      <Card title="Dados Esportivos">
        <Row label="Posição" value={player.position || player.posicao} />
        <Row label="Equipe" value={player.team_name || player.team || String(player.team_id || '-')} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '900', fontSize: 22 },
  h1: { color: colors.text, fontSize: 22, fontWeight: '900' },
  status: { fontWeight: '800', marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { color: colors.muted, fontSize: 13 },
  value: { color: colors.text, fontWeight: '700', fontSize: 13, maxWidth: '60%', textAlign: 'right' },
});
