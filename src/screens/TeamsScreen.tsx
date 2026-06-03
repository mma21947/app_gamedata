import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Shield } from 'lucide-react-native';
import { api } from '../api/client';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { colors } from '../theme/colors';

export function TeamsScreen({ navigation }: any) {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    try { setLoading(true); const r = await api.teams(); setTeams(r.results || r || []); } catch { } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useFocusEffect(useCallback(() => { load(); }, []));

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.teal} />}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.h1}>Meu Time</Text>
          <Text style={styles.sub}>Equipes vinculadas ao clube</Text>
        </View>
        <Pressable style={styles.newBtn} onPress={() => navigation.navigate('CadastrarEquipe')}>
          <Plus size={16} color={colors.text} />
          <Text style={styles.newBtnText}>Nova</Text>
        </Pressable>
      </View>
      {teams.map(team => (
        <Pressable key={team.id} onPress={() => navigation.navigate('DetalheEquipe', { team })}>
          <Card>
            <View style={styles.row}>
              <View style={[styles.badge, { backgroundColor: team.color || team.cor || colors.blue }]}>
                {team.shield_url ? (
                  <Image
                    source={{ uri: team.shield_url }}
                    style={styles.shieldImg}
                    resizeMode="contain"
                  />
                ) : (
                  <Shield color="#fff" size={18} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{team.name || team.nome || 'Equipe'}</Text>
                <Text style={styles.meta}>{team.sport || team.modalidade || 'vôlei'} • {team.gender || team.genero || '-'} • {team.category || team.categoria || '-'}</Text>
                <Text style={styles.meta}>{team.city || team.cidade || '-'}</Text>
              </View>
            </View>
          </Card>
        </Pressable>
      ))}
      {!teams.length && <Card><Text style={styles.empty}>Nenhuma equipe encontrada.</Text></Card>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.teal, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  newBtnText: { color: colors.text, fontWeight: '800', fontSize: 13 },
  h1: { color: colors.text, fontSize: 26, fontWeight: '900' },
  sub: { color: colors.muted, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shieldImg: { width: 42, height: 42, borderRadius: 21 },
  name: { color: colors.text, fontWeight: '900', fontSize: 16 },
  meta: { color: colors.muted, marginTop: 3 },
  empty: { color: colors.muted, textAlign: 'center' }
});
