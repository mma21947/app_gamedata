import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../api/client';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
  return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}

function MaskedField({ label, value, onChangeText, placeholder, mask, keyboardType, maxLength }: {
  label: string; value: string; onChangeText: (v: string) => void;
  placeholder: string; mask: (v: string) => string;
  keyboardType?: "default" | "numeric" | "phone-pad"; maxLength?: number;
}) {
  return (
    <View style={mf.wrap}>
      <Text style={mf.label}>{label}</Text>
      <TextInput
        style={mf.input}
        value={value}
        onChangeText={v => onChangeText(mask(v))}
        placeholder={placeholder}
        placeholderTextColor="#6b7280"
        keyboardType={keyboardType || "default"}
        maxLength={maxLength}
      />
    </View>
  );
}


// ─── Constantes ───────────────────────────────────────────────────────────────

const SPORTS = [
  { label: 'Vôlei', value: 'volei' },
  { label: 'Futebol', value: 'futebol' },
  { label: 'Futsal', value: 'futsal' },
  { label: 'Basquete', value: 'basquete' },
];

const GENDERS = [
  { label: 'Masculino', value: 'masculino' },
  { label: 'Feminino', value: 'feminino' },
  { label: 'Misto', value: 'misto' },
];

const CATEGORIES = [
  { label: 'Sub-13', value: 'sub13' },
  { label: 'Sub-15', value: 'sub15' },
  { label: 'Sub-17', value: 'sub17' },
  { label: 'Adulto', value: 'adulto' },
  { label: '58+', value: 'master58' },
  { label: '68+', value: 'master68' },
];

const STAFF_ROLES = [
  { label: 'Técnico', value: 'tecnico' },
  { label: 'Auxiliar Técnico', value: 'auxiliar' },
  { label: 'Analista de Desempenho', value: 'analista' },
  { label: 'Preparador Físico', value: 'preparador' },
  { label: 'Fisioterapeuta', value: 'fisio' },
  { label: 'Médico', value: 'medico' },
  { label: 'Dirigente', value: 'dirigente' },
  { label: 'Outro', value: 'outro' },
];

const PALETTE = [
  '#14b8a6', '#0f766e', '#2533ff', '#db2777',
  '#f59e0b', '#ef4444', '#22c55e', '#8b5cf6',
  '#0042a9', '#eb0f6e', '#1a7f4b', '#d97706',
];

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface StaffMember {
  key: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  registration: string;
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function SelectorModal({
  visible, title, options, value, onSelect, onClose,
}: {
  visible: boolean; title: string;
  options: { label: string; value: string }[];
  value: string; onSelect: (v: string) => void; onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={modal.overlay} onPress={onClose}>
        <View style={modal.sheet}>
          <Text style={modal.title}>{title}</Text>
          <ScrollView>
            {options.map(o => (
              <Pressable
                key={o.value}
                style={[modal.option, value === o.value && modal.optionActive]}
                onPress={() => { onSelect(o.value); onClose(); }}
              >
                <Text style={[modal.optionText, value === o.value && modal.optionTextActive]}>
                  {o.label}
                </Text>
                {value === o.value && <Text style={modal.check}>✓</Text>}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

function SelectorField({
  label, options, value, placeholder, onPress,
}: {
  label: string; options: { label: string; value: string }[];
  value: string; placeholder: string; onPress: () => void;
}) {
  const found = options.find(o => o.value === value);
  return (
    <View style={sel.wrap}>
      <Text style={sel.label}>{label}</Text>
      <Pressable style={sel.button} onPress={onPress}>
        <Text style={[sel.value, !found && sel.placeholder]}>
          {found ? found.label : placeholder}
        </Text>
        <Text style={sel.arrow}>▾</Text>
      </Pressable>
    </View>
  );
}

function VenueModal({
  visible, venues, value, onSelect, onClose,
}: {
  visible: boolean;
  venues: { label: string; value: string }[];
  value: string;
  onSelect: (label: string, value: string) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');
  const filtered = venues.filter(v =>
    v.label.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={modal.overlay} onPress={onClose}>
        <View style={modal.sheet}>
          <Text style={modal.title}>Ginásio / Local de Treino</Text>
          <TextInput
            style={modal.searchInput}
            placeholder="Buscar local..."
            placeholderTextColor="#6b7280"
            value={search}
            onChangeText={setSearch}
            autoFocus
          />
          <ScrollView keyboardShouldPersistTaps="handled">
            {filtered.length === 0 && (
              <Text style={modal.emptyText}>Nenhum local encontrado.</Text>
            )}
            {filtered.map(v => (
              <Pressable
                key={v.value}
                style={[modal.option, value === v.value && modal.optionActive]}
                onPress={() => { onSelect(v.label, v.value); onClose(); setSearch(''); }}
              >
                <Text style={[modal.optionText, value === v.value && modal.optionTextActive]}>
                  {v.label}
                </Text>
                {value === v.value && <Text style={modal.check}>✓</Text>}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

function StepDot({ step, current }: { step: number; current: number }) {  return (
    <View style={[dot.circle, current >= step && dot.active]}>
      <Text style={dot.text}>{step}</Text>
    </View>
  );
}


// ─── Tela principal ───────────────────────────────────────────────────────────

export function TeamCreateScreen({ navigation }: any) {
  const [step, setStep] = useState(1); // 1=Dados  2=Comissão  3=Escudo

  // Etapa 1 — Dados básicos
  const [clubs, setClubs] = useState<any[]>([]);
  const [venues, setVenues] = useState<{ label: string; value: string }[]>([]);
  const [venueModal, setVenueModal] = useState(false);
  const [availableSports, setAvailableSports] = useState(SPORTS); // filtrado pelo usuário
  const [clubId, setClubId] = useState('');
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [sport, setSport] = useState('');
  const [genero, setGenero] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [venue, setVenue] = useState('');
  const [venueId, setVenueId] = useState('');
  const [color, setColor] = useState(PALETTE[0]);
  const [logo, setLogo] = useState('');
  const [contact, setContact] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Modais de seleção
  const [openModal, setOpenModal] = useState<string | null>(null);

  // Etapa 2 — Comissão técnica
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffReg, setStaffReg] = useState('');
  const [staffRoleModal, setStaffRoleModal] = useState(false);

  // Etapa 3 — Escudo
  const [shieldUri, setShieldUri] = useState<string | null>(null);
  const [shieldName, setShieldName] = useState<string>('shield.jpg');
  const [shieldMime, setShieldMime] = useState<string>('image/jpeg');

  // Submissão
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Carregar clubes
    api.clubs?.()
      .then((r: any) => setClubs((r.results || r || []).map((c: any) => ({ label: c.name, value: String(c.id) }))))
      .catch(() => {});

    // Carregar venues (locais de treino)
    api.venues?.()
      .then((r: any) => setVenues((r.results || r || []).map((v: any) => ({ label: v.name, value: String(v.id) }))))
      .catch(() => {});

    // Carregar usuário salvo e filtrar modalidades
    AsyncStorage.getItem('@cioeste:user').then(raw => {
      if (!raw) return;
      try {
        const user = JSON.parse(raw);
        // sports é array com todas as modalidades do usuário; sport é a principal
        const userSports: string[] = user.sports?.length
          ? user.sports
          : user.sport ? [user.sport] : [];

        if (userSports.length > 0) {
          const filtered = SPORTS.filter(s => userSports.includes(s.value));
          if (filtered.length > 0) {
            setAvailableSports(filtered);
            // Pré-selecionar se só tiver uma
            if (filtered.length === 1) setSport(filtered[0].value);
          }
        }
      } catch { /* JSON inválido – usa SPORTS completo */ }
    });
  }, []);

  async function pickShieldImage() {
    // Solicitar permissão de galeria
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para selecionar o escudo.');
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'] as any,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      console.log('[ImagePicker] result:', JSON.stringify(result));
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        console.log('[ImagePicker] uri:', asset.uri, 'mimeType:', asset.mimeType, 'fileName:', asset.fileName);
        setShieldUri(asset.uri);
        const filename = asset.fileName || asset.uri.split('/').pop() || 'shield.jpg';
        const mime = asset.mimeType || (asset.uri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
        setShieldName(filename);
        setShieldMime(mime);
      }
    } catch (err: any) {
      console.error('[ImagePicker] erro:', err?.message, err);
      Alert.alert('Erro', `Não foi possível abrir a galeria:\n${err?.message || 'Erro desconhecido'}`);
    }
  }

  // ── Validações por etapa ──────────────────────────────────────────────────

  function validateStep1() {
    if (!clubId) { Alert.alert('Atenção', 'Selecione um clube.'); return false; }
    if (!name.trim()) { Alert.alert('Atenção', 'Informe o nome da equipe.'); return false; }
    if (!sport) { Alert.alert('Atenção', 'Selecione a modalidade.'); return false; }
    if (!genero) { Alert.alert('Atenção', 'Selecione o gênero.'); return false; }
    if (!category) { Alert.alert('Atenção', 'Selecione a categoria.'); return false; }
    return true;
  }

  function validateStep2() {
    return true; // Comissão é opcional
  }

  // ── Ações ─────────────────────────────────────────────────────────────────

  function addStaff() {
    if (!staffName.trim()) { Alert.alert('Atenção', 'Informe o nome do membro.'); return; }
    if (!staffRole) { Alert.alert('Atenção', 'Selecione a função.'); return; }
    setStaffList(prev => [...prev, {
      key: Date.now().toString(),
      name: staffName.trim(),
      role: staffRole,
      phone: staffPhone,
      email: staffEmail,
      registration: staffReg,
    }]);
    setStaffName(''); setStaffRole(''); setStaffPhone('');
    setStaffEmail(''); setStaffReg('');
  }

  function removeStaff(key: string) {
    setStaffList(prev => prev.filter(s => s.key !== key));
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      // 1. Criar time
      const team = await api.createTeam({
        club: Number(clubId),
        name: name.trim(),
        short_name: shortName.trim(),
        sport,
        genero,
        category,
        city: city.trim(),
        venue: venue.trim(),
        color,
        logo: logo.trim() || name.trim().substring(0, 4).toUpperCase(),
        contact: contact.trim(),
        phone: phone.trim(),
        email: email.trim(),
      });

      const teamId: number = team.id;

      // 2. Cadastrar comissão técnica
      for (const s of staffList) {
        await api.createStaff({
          team: teamId,
          name: s.name,
          role: s.role,
          phone: s.phone,
          email: s.email,
          registration: s.registration,
        });
      }

      // 3. Upload de escudo (se selecionado)
      if (shieldUri) {
        try {
          console.log('[Shield] Iniciando upload:', shieldUri, shieldName, shieldMime);
          const form = new FormData();
          form.append('shield', { uri: shieldUri, name: shieldName, type: shieldMime } as any);
          console.log('[Shield] FormData montado, enviando para team', teamId);
          await api.uploadTeamShield(teamId, form);
          console.log('[Shield] Upload concluído com sucesso.');
        } catch (shieldErr: any) {
          console.error('[Shield] Erro no upload:', shieldErr?.message, shieldErr);
          // Escudo falhou mas time foi criado — avisar o usuário
          Alert.alert(
            'Time criado!',
            `A equipe foi cadastrada, mas houve um erro ao enviar o escudo:\n${shieldErr?.message || 'Erro desconhecido'}\n\nVocê pode adicionar o escudo depois editando a equipe.`,
            [{ text: 'OK', onPress: () => navigation.goBack() }]
          );
          return;
        }
      }

      Alert.alert('✅ Time cadastrado!', `"${name}" foi criado com sucesso.`, [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err: any) {
      Alert.alert('Erro', err?.message || 'Não foi possível cadastrar o time.');
    } finally {
      setLoading(false);
    }
  }

  // ── Render por etapa ──────────────────────────────────────────────────────

  function renderStep1() {
    return (
      <>
        <Card title="Identificação">
          <SelectorField
            label="Clube *"
            options={clubs}
            value={clubId}
            placeholder="Selecione o clube"
            onPress={() => setOpenModal('club')}
          />
          <TextField label="Nome da Equipe *" value={name} onChangeText={setName} placeholder="ex: OSASCO SUB-17 FEM" autoCapitalize="characters" />
          <TextField label="Sigla (até 8 caracteres)" value={shortName} onChangeText={t => setShortName(t.substring(0, 8))} placeholder="ex: OSC-17F" autoCapitalize="characters" />
        </Card>

        <Card title="Modalidade">
          <SelectorField label="Esporte *" options={availableSports} value={sport} placeholder="Selecione o esporte" onPress={() => setOpenModal('sport')} />
          <SelectorField label="Gênero *" options={GENDERS} value={genero} placeholder="Selecione o gênero" onPress={() => setOpenModal('genero')} />
          <SelectorField label="Categoria *" options={CATEGORIES} value={category} placeholder="Selecione a categoria" onPress={() => setOpenModal('category')} />
        </Card>

        <Card title="Local">
          <TextField label="Cidade" value={city} onChangeText={setCity} placeholder="ex: OSASCO" autoCapitalize="characters" />
          <View style={sel.wrap}>
            <Text style={sel.label}>Ginásio / Local de Treino</Text>
            <Pressable style={sel.button} onPress={() => setVenueModal(true)}>
              <Text style={[sel.value, !venue && sel.placeholder]} numberOfLines={1}>
                {venue || 'Selecione o local'}
              </Text>
              <Text style={sel.arrow}>▾</Text>
            </Pressable>
          </View>
        </Card>

        <Card title="Identidade Visual">
          <TextField label="Sigla do avatar (até 4 chars)" value={logo} onChangeText={t => setLogo(t.substring(0, 4).toUpperCase())} placeholder="ex: OSC" autoCapitalize="characters" />
          <Text style={st.label}>Cor principal</Text>
          <View style={st.palette}>
            {PALETTE.map(c => (
              <Pressable key={c} onPress={() => setColor(c)} style={[st.swatch, { backgroundColor: c }, color === c && st.swatchActive]} />
            ))}
          </View>
          <View style={[st.preview, { backgroundColor: color }]}>
            <Text style={st.previewText}>{logo || name.substring(0, 4).toUpperCase() || 'TM'}</Text>
          </View>
        </Card>

        <Card title="Contato">
          <TextField label="Responsável" value={contact} onChangeText={setContact} placeholder="Nome do responsável" />
          <MaskedField
              label="Telefone"
              value={phone}
              onChangeText={setPhone}
              placeholder="(11) 99999-0000"
              keyboardType="phone-pad"
              mask={maskPhone}
              maxLength={15}
            />
          <TextField label="E-mail" value={email} onChangeText={setEmail} placeholder="time@clube.com.br" keyboardType="email-address" autoCapitalize="none" />
        </Card>

        <AppButton title="Próximo: Comissão Técnica →" onPress={() => { if (validateStep1()) setStep(2); }} style={{ marginBottom: 32 }} />
      </>
    );
  }

  function renderStep2() {
    return (
      <>
        <Card title="Adicionar Membro">
          <TextField label="Nome completo *" value={staffName} onChangeText={setStaffName} placeholder="Nome do membro" />
          <SelectorField label="Função *" options={STAFF_ROLES} value={staffRole} placeholder="Selecione a função" onPress={() => setStaffRoleModal(true)} />
          <MaskedField
              label="Telefone"
              value={phone}
              onChangeText={setPhone}
              placeholder="(11) 99999-0000"
              keyboardType="phone-pad"
              mask={maskPhone}
              maxLength={15}
            />
          <TextField label="E-mail" value={staffEmail} onChangeText={setStaffEmail} placeholder="email@exemplo.com" keyboardType="email-address" autoCapitalize="none" />
          <TextField label="Registro profissional" value={staffReg} onChangeText={setStaffReg} placeholder="ex: FVSP-001" />
          <AppButton title="+ Adicionar membro" onPress={addStaff} variant="secondary" />
        </Card>

        {staffList.length > 0 && (
          <Card title={`Comissão (${staffList.length} membro${staffList.length > 1 ? 's' : ''})`}>
            {staffList.map(s => {
              const roleLabel = STAFF_ROLES.find(r => r.value === s.role)?.label || s.role;
              return (
                <View key={s.key} style={st.staffRow}>
                  <View style={st.staffBadge}>
                    <Text style={st.staffBadgeText}>{s.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={st.staffName}>{s.name}</Text>
                    <Text style={st.staffMeta}>{roleLabel}{s.phone ? ` • ${s.phone}` : ''}</Text>
                  </View>
                  <Pressable onPress={() => removeStaff(s.key)} style={st.removeBtn}>
                    <Text style={st.removeText}>✕</Text>
                  </Pressable>
                </View>
              );
            })}
          </Card>
        )}

        {staffList.length === 0 && (
          <Card>
            <Text style={st.emptyHint}>Nenhum membro adicionado ainda.{'\n'}A comissão técnica é opcional.</Text>
          </Card>
        )}

        <View style={st.navRow}>
          <AppButton title="← Voltar" onPress={() => setStep(1)} variant="secondary" style={{ flex: 1 }} />
          <AppButton title="Próximo: Escudo →" onPress={() => { if (validateStep2()) setStep(3); }} style={{ flex: 1 }} />
        </View>
      </>
    );
  }

  function renderStep3() {
    return (
      <>
        <Card title="Escudo / Logo da Equipe" subtitle="Opcional — imagem PNG ou JPG, formato quadrado">
          {shieldUri ? (
            <View style={st.shieldPreviewWrap}>
              <Image source={{ uri: shieldUri }} style={st.shieldPreview} resizeMode="contain" />
              <View style={st.shieldActions}>
                <AppButton title="🖼 Trocar imagem" onPress={pickShieldImage} variant="secondary" style={{ flex: 1 }} />
                <AppButton title="✕ Remover" onPress={() => { setShieldUri(null); setShieldName('shield.jpg'); }} variant="danger" style={{ flex: 1 }} />
              </View>
            </View>
          ) : (
            <View style={st.shieldPlaceholder}>
              <Pressable onPress={pickShieldImage} style={[st.shieldPickerBtn, { backgroundColor: color }]}>
                <Text style={st.shieldPickerIcon}>📷</Text>
                <Text style={st.shieldPickerLabel}>Escolher Escudo</Text>
              </Pressable>
              <Text style={st.shieldHint}>Toque para selecionar uma imagem da galeria.{'\n'}Recomendado: formato quadrado, PNG ou JPG.</Text>
            </View>
          )}
        </Card>

        <Card title="Resumo do Cadastro">
          <View style={st.summaryRow}><Text style={st.summaryLabel}>Equipe</Text><Text style={st.summaryValue}>{name}</Text></View>
          <View style={st.summaryRow}><Text style={st.summaryLabel}>Esporte</Text><Text style={st.summaryValue}>{SPORTS.find(s => s.value === sport)?.label}</Text></View>
          <View style={st.summaryRow}><Text style={st.summaryLabel}>Gênero</Text><Text style={st.summaryValue}>{GENDERS.find(g => g.value === genero)?.label}</Text></View>
          <View style={st.summaryRow}><Text style={st.summaryLabel}>Categoria</Text><Text style={st.summaryValue}>{CATEGORIES.find(c => c.value === category)?.label}</Text></View>
          {city ? <View style={st.summaryRow}><Text style={st.summaryLabel}>Cidade</Text><Text style={st.summaryValue}>{city}</Text></View> : null}
          {venue ? <View style={st.summaryRow}><Text style={st.summaryLabel}>Ginásio</Text><Text style={st.summaryValue}>{venue}</Text></View> : null}
          <View style={st.summaryRow}><Text style={st.summaryLabel}>Comissão</Text><Text style={st.summaryValue}>{staffList.length} membro(s)</Text></View>
          <View style={[st.colorDot, { backgroundColor: color, alignSelf: 'flex-start', marginTop: 8 }]} />
        </Card>

        <View style={st.navRow}>
          <AppButton title="← Voltar" onPress={() => setStep(2)} variant="secondary" style={{ flex: 1 }} />
          <AppButton title="✓ Cadastrar Time" onPress={handleSubmit} loading={loading} style={{ flex: 1 }} />
        </View>
      </>
    );
  }

  // ── Render principal ──────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        {/* Header */}
        <Text style={st.title}>Nova Equipe</Text>
        <Text style={st.subtitle}>Preencha as informações abaixo</Text>

        {/* Step indicator */}
        <View style={st.steps}>
          <StepDot step={1} current={step} />
          <View style={[st.stepLine, step >= 2 && st.stepLineActive]} />
          <StepDot step={2} current={step} />
          <View style={[st.stepLine, step >= 3 && st.stepLineActive]} />
          <StepDot step={3} current={step} />
        </View>
        <View style={st.stepLabels}>
          <Text style={[st.stepLabel, step === 1 && st.stepLabelActive]}>Dados</Text>
          <Text style={[st.stepLabel, step === 2 && st.stepLabelActive]}>Comissão</Text>
          <Text style={[st.stepLabel, step === 3 && st.stepLabelActive]}>Escudo</Text>
        </View>

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}

        {/* Modais de seleção — Etapa 1 */}
        <SelectorModal visible={openModal === 'club'} title="Selecionar Clube" options={clubs} value={clubId} onSelect={setClubId} onClose={() => setOpenModal(null)} />
        <SelectorModal visible={openModal === 'sport'} title="Modalidade" options={availableSports} value={sport} onSelect={setSport} onClose={() => setOpenModal(null)} />
        <SelectorModal visible={openModal === 'genero'} title="Gênero" options={GENDERS} value={genero} onSelect={setGenero} onClose={() => setOpenModal(null)} />
        <SelectorModal visible={openModal === 'category'} title="Categoria" options={CATEGORIES} value={category} onSelect={setCategory} onClose={() => setOpenModal(null)} />

        {/* Modal de role do staff */}
        <SelectorModal visible={staffRoleModal} title="Função na Comissão" options={STAFF_ROLES} value={staffRole} onSelect={setStaffRole} onClose={() => setStaffRoleModal(false)} />

        {/* Modal de local (venue) com busca */}
        <VenueModal
          visible={venueModal}
          venues={venues}
          value={venueId}
          onSelect={(label, id) => { setVenue(label); setVenueId(id); }}
          onClose={() => setVenueModal(false)}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const st = StyleSheet.create({
  title: { color: colors.text, fontSize: 26, fontWeight: '900', marginBottom: 2 },
  subtitle: { color: colors.muted, marginBottom: 20 },

  steps: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.border },
  stepLineActive: { backgroundColor: colors.teal },
  stepLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  stepLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', flex: 1, textAlign: 'center' },
  stepLabelActive: { color: colors.teal },

  label: { color: colors.muted, fontWeight: '800', letterSpacing: 0.8, marginBottom: 8, textTransform: 'uppercase', fontSize: 12 },
  palette: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  swatch: { width: 32, height: 32, borderRadius: 8 },
  swatchActive: { borderWidth: 3, borderColor: colors.text },
  preview: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 4 },
  previewText: { color: '#fff', fontWeight: '900', fontSize: 16 },

  staffRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  staffBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.tealDark, alignItems: 'center', justifyContent: 'center' },
  staffBadgeText: { color: '#fff', fontWeight: '900' },
  staffName: { color: colors.text, fontWeight: '700' },
  staffMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  removeBtn: { padding: 6 },
  removeText: { color: colors.danger, fontWeight: '700' },

  emptyHint: { color: colors.muted, textAlign: 'center', lineHeight: 22 },
  navRow: { flexDirection: 'row', gap: 10, marginBottom: 32 },

  shieldPreviewWrap: { alignItems: 'center', gap: 12 },
  shieldPreview: { width: 160, height: 160, borderRadius: 16, borderWidth: 2, borderColor: colors.border },
  shieldActions: { flexDirection: 'row', gap: 8, width: '100%' },
  shieldPlaceholder: { alignItems: 'center', gap: 14, paddingVertical: 12 },
  shieldPickerBtn: { width: 120, height: 120, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 6 },
  shieldPickerIcon: { fontSize: 36 },
  shieldPickerLabel: { color: '#fff', fontWeight: '800', fontSize: 12 },
  shieldIcon: { width: 80, height: 80, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  shieldIconText: { color: '#fff', fontWeight: '900', fontSize: 22 },
  shieldHint: { color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 20 },

  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.border },
  summaryLabel: { color: colors.muted, fontSize: 13 },
  summaryValue: { color: colors.text, fontWeight: '700', fontSize: 13 },
  colorDot: { width: 20, height: 20, borderRadius: 6 },
});

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '70%' },
  title: { color: colors.text, fontWeight: '900', fontSize: 18, marginBottom: 16, textAlign: 'center' },
  searchInput: { backgroundColor: '#091426', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, color: colors.text, fontSize: 15, marginBottom: 10 },
  emptyText: { color: colors.muted, textAlign: 'center', paddingVertical: 20 },
  option: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  optionActive: { backgroundColor: colors.tealDark + '33' },
  optionText: { color: colors.text, fontSize: 15 },
  optionTextActive: { color: colors.teal, fontWeight: '800' },
  check: { color: colors.teal, fontWeight: '900' },
});

const sel = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: { color: colors.muted, fontWeight: '800', letterSpacing: 0.8, marginBottom: 6, textTransform: 'uppercase', fontSize: 12 },
  button: { backgroundColor: '#091426', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, minHeight: 46, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  value: { color: colors.text, fontWeight: '600' },
  placeholder: { color: colors.muted },
  arrow: { color: colors.muted, fontSize: 16 },
});

const mf = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: { color: colors.muted, fontWeight: "800", letterSpacing: 0.8, marginBottom: 6, textTransform: "uppercase", fontSize: 12 },
  input: { backgroundColor: "#091426", borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, minHeight: 46, color: colors.text, fontSize: 15 },
});

const dot = StyleSheet.create({
  circle: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: colors.teal },
  text: { color: colors.text, fontWeight: '900', fontSize: 13 },
});
