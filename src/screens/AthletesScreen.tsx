import React, { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Search, Users } from 'lucide-react-native';
import { api } from '../api/client';

const PALETTE = ['#0f766e','#1d4ed8','#7e22ce','#9f1239','#b45309','#065f46','#1e40af','#6b21a8'];
function avatarBg(name: string) {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

const STATUS: Record<string,{label:string;color:string}> = {
  ativo:   {label:'Ativo',  color:'#4ade80'},
  Ativo:   {label:'Ativo',  color:'#4ade80'},
  active:  {label:'Ativo',  color:'#4ade80'},
  inativo: {label:'Inativo',color:'#f87171'},
  Inativo: {label:'Inativo',color:'#f87171'},
  inactive:{label:'Inativo',color:'#f87171'},
};

export function AthletesScreen({ navigation }: any) {
  const [q, setQ] = useState('');
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    try { setLoading(true); const r = await api.players(); setPlayers(r.results || r || []); } catch { } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useFocusEffect(useCallback(() => { load(); }, []));

  const filtered = players.filter(p =>
    String(p.name || p.nome || '').toLowerCase().includes(q.toLowerCase()) ||
    String(p.cpf || '').includes(q)
  );

  return (
    <SafeAreaView style={s.safe}>
      {/* ━━━ HEADER ━━━ */}
      <View style={s.header}>
        <View style={s.headerAccent} />
        <View style={s.headerRow}>
          <View>
            <Text style={s.title}>Atletas</Text>
            <Text style={s.sub}>{players.length} atleta(s) cadastrado(s)</Text>
          </View>
          <Pressable style={s.addBtn} onPress={() => navigation.navigate('CadastrarAtleta')}>
            <Plus size={15} color="#fff" />
            <Text style={s.addBtnText}>Novo</Text>
          </Pressable>
        </View>
      </View>

      {/* ━━━ BUSCA ━━━ */}
      <View style={s.searchBar}>
        <Search size={16} color="#7a94b4" />
        <TextInput
          style={s.searchInput}
          placeholder="Buscar por nome ou CPF..."
          placeholderTextColor="#7a94b4"
          value={q}
          onChangeText={setQ}
        />
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#14b8a6" />}
      >
        {filtered.map(p => {
          const name = p.name || p.nome || 'Atleta';
          const initials = name.split(' ').slice(0,2).map((w:string)=>w[0]||'').join('').toUpperCase();
          const st = STATUS[p.status||'Ativo'] || {label: p.status_display || p.status || 'Ativo', color:'#f59e0b'};

          return (
            <Pressable key={p.id} onPress={() => navigation.navigate('DetalheAtleta', { player: p })}>
              {({ pressed }) => (
                <View style={[s.card, pressed && {opacity:0.82}]}>
                  {(p.photo || p.photo_url)
                    ? <Image source={{uri: p.photo || p.photo_url}} style={s.avatar} />
                    : <View style={[s.avatarFallback, {backgroundColor: avatarBg(name)}]}><Text style={s.initials}>{initials||'?'}</Text></View>
                  }
                  <View style={s.info}>
                    <Text style={s.name} numberOfLines={1}>{name}</Text>
                    <Text style={s.pos} numberOfLines={1}>{p.position || p.posicao || '—'}</Text>
                    <Text style={s.team} numberOfLines={1}>{p.team_name || p.team || '—'}</Text>
                  </View>
                  <View style={s.right}>
                    <View style={[s.badge, {borderColor: st.color+'60', backgroundColor: st.color+'18'}]}>
                      <Text style={[s.badgeText, {color: st.color}]}>{st.label}</Text>
                    </View>
                    {p.cpf ? <Text style={s.cpf}>{p.cpf}</Text> : null}
                  </View>
                </View>
              )}
            </Pressable>
          );
        })}

        {!filtered.length && !loading && (
          <View style={s.empty}>
            <Users color="#243348" size={56} />
            <Text style={s.emptyTitle}>{q ? 'Sem resultados' : 'Nenhum atleta'}</Text>
            <Text style={s.emptyText}>{q ? `Sem resultados para "${q}"` : 'Cadastre o primeiro atleta.'}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#060e1a' },

  header: { backgroundColor: '#0d1a2b', borderBottomWidth: 1, borderBottomColor: '#243348', overflow: 'hidden' },
  headerAccent: { height: 4, backgroundColor: '#14b8a6' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 },
  title: { color: '#eef4ff', fontSize: 22, fontWeight: '900' },
  sub: { color: '#7a94b4', fontSize: 13, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#14b8a6', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#152032', borderBottomWidth: 1, borderBottomColor: '#243348', paddingHorizontal: 16, paddingVertical: 12 },
  searchInput: { flex: 1, color: '#eef4ff', fontSize: 14 },

  scroll: { padding: 14, paddingBottom: 40 },

  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#0d1a2b', borderWidth: 1, borderColor: '#243348', borderRadius: 16, padding: 14, marginBottom: 10 },
  avatar: { width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: '#14b8a6' },
  avatarFallback: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#fff', fontWeight: '900', fontSize: 20 },
  info: { flex: 1, gap: 3 },
  name: { color: '#eef4ff', fontWeight: '900', fontSize: 15 },
  pos: { color: '#14b8a6', fontWeight: '700', fontSize: 12 },
  team: { color: '#7a94b4', fontSize: 12 },
  right: { alignItems: 'flex-end', gap: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '800' },
  cpf: { color: '#7a94b4', fontSize: 10 },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { color: '#c8d8f0', fontSize: 18, fontWeight: '800' },
  emptyText: { color: '#7a94b4', textAlign: 'center', maxWidth: 240, lineHeight: 22 },
});
