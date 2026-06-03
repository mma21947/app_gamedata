import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, Users, UserCheck } from 'lucide-react-native';
import { api } from '../api/client';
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

export function TeamEditScreen({ route }: any) {
  const team = route.params?.team || {};
  const [players, setPlayers] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const teamColor = team.color || team.cor || colors.teal;

  useEffect(() => {
    if (team?.id) {
      api.teamPlayers(team.id).then(r => setPlayers(r.results || r || [])).catch(() => {});
      api.teamStaff(team.id).then(r => setStaff(r.results || r || [])).catch(() => {});
    }
  }, [team?.id]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.banner, { backgroundColor: teamColor + '18', borderColor: teamColor + '44' }]}>
          <View style={[styles.shieldWrap, { backgroundColor: teamColor + '33', borderColor: teamColor + '66' }]}>
            {team.shield_url
              ? <Image source={{ uri: team.shield_url }} style={styles.shieldImg} resizeMode="contain" />
              : <Shield color={teamColor} size={28} />
            }
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.teamName}>{team.name || team.nome || 'Equipe'}</Text>
            <View style={styles.tagsRow}>
              {[team.sport, team.genero || team.gender, team.category || team.categoria]
                .filter(Boolean)
                .map((t, i) => (
                  <View key={i} style={[styles.tag, { borderColor: teamColor + '55' }]}>
                    <Text style={[styles.tagText, { color: teamColor }]}>{t}</Text>
                  </View>
                ))}
            </View>
          </View>
        </View>

        <Section icon={Shield} title="Dados da Equipe" color={colors.teal}>
          <InfoRow label="Categoria" value={team.category || team.categoria} />
          <InfoRow label="Cidade" value={team.city || team.cidade} />
          <InfoRow label="Ginásio" value={team.venue || team.gym || team.ginasio} />
          <InfoRow label="Contato" value={team.contact || team.contato} />
          <InfoRow label="Telefone" value={team.phone || team.telefone} />
          <InfoRow label="E-mail" value={team.email} />
          {!(team.category || team.cidade || team.venue || team.contact) &&
            <Text style={styles.emptyText}>Nenhuma informação cadastrada.</Text>
          }
        </Section>

        <Section icon={Users} title={`Atletas (${players.length})`} color={colors.blue}>
          {players.length === 0
            ? <Text style={styles.emptyText}>Nenhum atleta vinculado</Text>
            : players.map((p: any) => (
              <View key={p.id} style={styles.personRow}>
                <View style={styles.personAvatar}>
                  <Text style={styles.personInitial}>{String(p.name || p.nome || '?')[0].toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.personName}>{p.name || p.nome}</Text>
                  <Text style={styles.personMeta}>{p.position || p.posicao || '—'}</Text>
                </View>
                <View style={[styles.statusDot, { backgroundColor: p.status === 'Inativo' ? colors.danger : colors.success }]} />
              </View>
            ))
          }
        </Section>

        <Section icon={UserCheck} title={`Comissão Técnica (${staff.length})`} color={colors.purple}>
          {staff.length === 0
            ? <Text style={styles.emptyText}>Nenhum membro cadastrado</Text>
            : staff.map((s: any) => (
              <View key={s.id} style={styles.personRow}>
                <View style={[styles.personAvatar, { backgroundColor: colors.purple + '33' }]}>
                  <Text style={[styles.personInitial, { color: colors.purple }]}>{String(s.name || s.nome || '?')[0].toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.personName}>{s.name || s.nome}</Text>
                  <Text style={styles.personMeta}>{s.role_display || s.role || s.funcao || '—'}</Text>
                </View>
              </View>
            ))
          }
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 32 },

  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 16,
  },
  shieldWrap: { width: 64, height: 64, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shieldImg: { width: 60, height: 60 },
  teamName: { color: colors.text, fontSize: 18, fontWeight: '900', marginBottom: 8 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { borderWidth: 1, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 11, fontWeight: '700' },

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

  personRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  personAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.tealDark + '55', alignItems: 'center', justifyContent: 'center' },
  personInitial: { color: colors.teal, fontWeight: '900', fontSize: 14 },
  personName: { color: colors.text, fontWeight: '700', fontSize: 14 },
  personMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },

  emptyText: { color: colors.muted, textAlign: 'center', paddingVertical: 12 },
});
