import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Dumbbell, FileText } from 'lucide-react-native';
import { colors } from '../theme/colors';

function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function Section({ icon: Icon, title, color = colors.teal, children }: { icon: any; title: string; color?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionIcon, { backgroundColor: color + '22' }]}>
          <Icon color={color} size={16} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

export function PlayerEditScreen({ route }: any) {
  const player = route.params?.player || {};
  const name = player.name || player.nome || 'Atleta';
  const initials = name.split(' ').slice(0, 2).map((w: string) => w[0] || '').join('').toUpperCase();
  const statusLabel = player.status_display || player.status || 'Ativo';
  const isActive = !['inativo', 'inactive'].includes((player.status || '').toLowerCase());

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.banner}>
          {(player.photo || player.photo_url)
            ? <Image source={{ uri: player.photo || player.photo_url }} style={styles.avatar} />
            : (
              <View style={styles.avatarFallback}>
                <Text style={styles.initials}>{initials || '?'}</Text>
              </View>
            )
          }
          <View style={{ flex: 1 }}>
            <Text style={styles.playerName}>{name}</Text>
            <Text style={styles.position}>{player.position || player.posicao || 'Posição não informada'}</Text>
            <View style={[styles.statusBadge, { backgroundColor: isActive ? colors.success + '22' : colors.danger + '22', borderColor: isActive ? colors.success + '66' : colors.danger + '66' }]}>
              <View style={[styles.statusDot, { backgroundColor: isActive ? colors.success : colors.danger }]} />
              <Text style={[styles.statusText, { color: isActive ? colors.success : colors.danger }]}>{statusLabel}</Text>
            </View>
          </View>
        </View>

        <Section icon={User} title="Dados Pessoais" color={colors.teal}>
          <InfoRow label="CPF" value={player.cpf} />
          <InfoRow label="Nascimento" value={player.birth_date || player.data_nascimento} />
          <InfoRow label="Município" value={player.municipality || player.municipio} />
          <InfoRow label="Telefone" value={player.phone || player.telefone} />
          <InfoRow label="E-mail" value={player.email} />
          {!player.cpf && !player.birth_date && !player.phone &&
            <Text style={styles.emptyText}>Dados pessoais não informados.</Text>
          }
        </Section>

        <Section icon={Dumbbell} title="Dados Esportivos" color={colors.blue}>
          <InfoRow label="Posição" value={player.position || player.posicao} />
          <InfoRow label="Número" value={player.number ? String(player.number) : undefined} />
          <InfoRow label="Equipe" value={player.team_name || player.team || String(player.team_id || '')} />
          {!player.position && !player.team_name &&
            <Text style={styles.emptyText}>Dados esportivos não informados.</Text>
          }
        </Section>

        <Section icon={FileText} title="Documentação" color={colors.purple}>
          <View style={styles.docGrid}>
            {[
              { label: 'RG', field: player.rg_doc || player.rg_url },
              { label: 'CPF', field: player.cpf_doc || player.cpf_url },
              { label: 'Atestado', field: player.medical_doc || player.atestado_url },
              { label: 'Foto', field: player.photo || player.photo_url },
            ].map(({ label, field }) => (
              <View key={label} style={[styles.docCell, { borderColor: field ? colors.success + '55' : colors.border }]}>
                <Text style={[styles.docStatus, { color: field ? colors.success : colors.muted }]}>{field ? '✓' : '✗'}</Text>
                <Text style={[styles.docLabel, { color: field ? colors.textDim : colors.muted }]}>{label}</Text>
              </View>
            ))}
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 32 },

  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 18, padding: 16, marginBottom: 16,
  },
  avatar: { width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: colors.teal },
  avatarFallback: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.tealDark, alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#fff', fontWeight: '900', fontSize: 24 },
  playerName: { color: colors.text, fontSize: 18, fontWeight: '900', marginBottom: 3 },
  position: { color: colors.teal, fontWeight: '700', fontSize: 13, marginBottom: 8 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 12, fontWeight: '800' },

  section: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 16, marginBottom: 14, overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  sectionIcon: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.text, fontWeight: '800', fontSize: 14 },
  sectionBody: { padding: 14 },

  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { color: colors.muted, fontSize: 13 },
  rowValue: { color: colors.text, fontWeight: '700', fontSize: 13, maxWidth: '60%', textAlign: 'right' },

  docGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  docCell: {
    width: '47%', borderWidth: 1, borderRadius: 12,
    padding: 12, alignItems: 'center', gap: 6, backgroundColor: colors.surface2,
  },
  docStatus: { fontSize: 20, fontWeight: '900' },
  docLabel: { fontSize: 12, fontWeight: '700' },

  emptyText: { color: colors.muted, textAlign: 'center', paddingVertical: 12 },
});
