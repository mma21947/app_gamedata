import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClipboardList } from 'lucide-react-native';
import { api } from '../api/client';

const ST: Record<string,{label:string;color:string;bg:string}> = {
  agendado:     {label:'Agendado',   color:'#93c5fd',bg:'#1e3a5f'},
  finalizado:   {label:'Finalizado', color:'#86efac',bg:'#052e16'},
  em_andamento: {label:'🔴 Ao Vivo', color:'#fca5a5',bg:'#450a0a'},
  cancelado:    {label:'Cancelado',  color:'#7a94b4',bg:'#0d1a2b'},
};
function getStatus(raw: string) {
  const k = (raw||'').toLowerCase().replace(/\s+/g,'_');
  return ST[k] || {label: raw||'Agendado', color:'#fde68a', bg:'#451a03'};
}

export function SumulasScreen() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  function load() {
    setLoading(true);
    api.matches().then(r => setMatches(r.results||r||[])).catch(()=>{}).finally(()=>setLoading(false));
  }
  useEffect(()=>{ load(); },[]);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <View style={s.headerAccent} />
        <View style={s.headerInner}>
          <Text style={s.title}>Súmulas</Text>
          <Text style={s.sub}>{matches.length} partida(s)</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#14b8a6" />}
      >
        {matches.map(m => {
          const home = m.home_team?.name || m.home_team_name || 'Casa';
          const away = m.away_team?.name || m.away_team_name || 'Visitante';
          const st = getStatus(m.status);
          const hasScore = m.home_score != null;

          return (
            <View key={m.id} style={s.card}>
              <View style={s.cardTop}>
                <Text style={s.comp} numberOfLines={1}>{m.competition?.name || m.round_number || 'Competição'}</Text>
                <View style={[s.stBadge, {backgroundColor: st.bg, borderColor: st.color+'55'}]}>
                  <Text style={[s.stText, {color: st.color}]}>{st.label}</Text>
                </View>
              </View>

              <View style={s.matchRow}>
                <Text style={s.teamL} numberOfLines={2}>{home}</Text>
                <View style={s.scoreBox}>
                  {hasScore
                    ? <><Text style={s.score}>{m.home_score}</Text><Text style={s.sep}>×</Text><Text style={s.score}>{m.away_score}</Text></>
                    : <Text style={s.vs}>VS</Text>
                  }
                </View>
                <Text style={s.teamR} numberOfLines={2}>{away}</Text>
              </View>

              <View style={s.footer}>
                <Text style={s.footerDate}>{[m.date, m.time].filter(Boolean).join(' • ')}</Text>
                <View style={[s.sumulaPill,
                  m.sumula_uploaded
                    ? {borderColor:'#4ade8055',backgroundColor:'#4ade8012'}
                    : {borderColor:'#243348',backgroundColor:'transparent'}
                ]}>
                  <Text style={[s.sumulaText,{color: m.sumula_uploaded ? '#4ade80' : '#7a94b4'}]}>
                    {m.sumula_uploaded ? '✓ Enviada' : '✗ Pendente'}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        {!matches.length && !loading && (
          <View style={s.empty}>
            <ClipboardList color="#243348" size={56} />
            <Text style={s.emptyTitle}>Nenhuma súmula</Text>
            <Text style={s.emptyText}>As partidas aparecerão aqui.</Text>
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
  headerInner: { paddingHorizontal: 20, paddingVertical: 14 },
  title: { color: '#eef4ff', fontSize: 22, fontWeight: '900' },
  sub: { color: '#7a94b4', fontSize: 13, marginTop: 2 },

  scroll: { padding: 14, paddingBottom: 40 },

  card: { backgroundColor: '#0d1a2b', borderWidth: 1, borderColor: '#243348', borderRadius: 16, marginBottom: 12, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#243348' },
  comp: { color: '#7a94b4', fontSize: 12, fontWeight: '700', flex: 1 },
  stBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  stText: { fontSize: 11, fontWeight: '800' },

  matchRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 18, gap: 8 },
  teamL: { flex: 1, color: '#eef4ff', fontWeight: '900', fontSize: 14, lineHeight: 20 },
  teamR: { flex: 1, color: '#eef4ff', fontWeight: '900', fontSize: 14, lineHeight: 20, textAlign: 'right' },
  scoreBox: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 84, justifyContent: 'center' },
  score: { color: '#14b8a6', fontSize: 30, fontWeight: '900' },
  sep: { color: '#7a94b4', fontSize: 20, fontWeight: '700' },
  vs: { color: '#7a94b4', fontWeight: '900', fontSize: 16 },

  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#152032', borderTopWidth: 1, borderTopColor: '#243348' },
  footerDate: { color: '#7a94b4', fontSize: 11, flex: 1 },
  sumulaPill: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  sumulaText: { fontSize: 11, fontWeight: '700' },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { color: '#c8d8f0', fontSize: 18, fontWeight: '800' },
  emptyText: { color: '#7a94b4', textAlign: 'center' },
});
