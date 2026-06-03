import React, { useEffect, useState } from "react";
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
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { api } from "../api/client";
import { AppButton } from "../components/AppButton";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { colors } from "../theme/colors";

function maskCPF(v: string) {
  return v.replace(/\D/g, "").slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}
function maskDate(v: string) {
  return v.replace(/\D/g, "").slice(0, 8)
    .replace(/(\d{2})(\d)/, "$1/$2")
    .replace(/(\d{2})(\d)/, "$1/$2");
}
function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
  return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}
function maskRG(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 9);
  if (d.length <= 2) return d;
  if (d.length <= 5) return d.replace(/(\d{2})(\d)/, "$1.$2");
  if (d.length <= 8) return d.replace(/(\d{2})(\d{3})(\d)/, "$1.$2.$3");
  return d.replace(/(\d{2})(\d{3})(\d{3})(\d{1})/, "$1.$2.$3-$4");
}
function maskTituloEleitor(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 12);
  if (d.length <= 4) return d;
  if (d.length <= 8) return d.replace(/(\d{4})(\d)/, "$1 $2");
  return d.replace(/(\d{4})(\d{4})(\d)/, "$1 $2 $3");
}
function dateToISO(v: string) {
  const p = v.split("/");
  if (p.length === 3 && p[2].length === 4) return `${p[2]}-${p[1]}-${p[0]}`;
  return "";
}

const POSITIONS: Record<string, { label: string; value: string }[]> = {
  volei: [
    { label: "Levantador(a)", value: "LEV" },
    { label: "Oposto(a)", value: "OPO" },
    { label: "Ponteiro(a)", value: "PON" },
    { label: "Central", value: "CEN" },
    { label: "Libero", value: "LIB" },
  ],
  futebol: [
    { label: "Goleiro(a)", value: "GOL" },
    { label: "Zagueiro(a)", value: "ZAG" },
    { label: "Lateral", value: "LAT" },
    { label: "Volante", value: "VOL" },
    { label: "Meia", value: "MEI" },
    { label: "Atacante", value: "ATA" },
  ],
  futsal: [
    { label: "Goleiro(a)", value: "GOL" },
    { label: "Fixo(a)", value: "FIX" },
    { label: "Ala", value: "ALA" },
    { label: "Pivo", value: "PIV" },
  ],
  basquete: [
    { label: "Armador(a)", value: "ARM" },
    { label: "Ala", value: "ALA" },
    { label: "Ala-Pivo", value: "ALP" },
    { label: "Pivo", value: "PIV" },
  ],
};
const ALL_POSITIONS = Object.values(POSITIONS).flat();

type DocKey = "photo" | "rg_doc" | "titulo_eleitor_arquivo" | "comprovante_endereco";
interface DocSlot { key: DocKey; label: string; icon: string; isImage: boolean; apiField: string; }
const DOC_SLOTS: DocSlot[] = [
  { key: "photo", label: "Foto do atleta", icon: "📷", isImage: true, apiField: "photo" },
  { key: "rg_doc", label: "RG / CNH", icon: "🪪", isImage: false, apiField: "doc_rg" },
  { key: "titulo_eleitor_arquivo", label: "Titulo de eleitor (arquivo)", icon: "🗳️", isImage: false, apiField: "titulo_eleitor_arquivo" },
  { key: "comprovante_endereco", label: "Comprovante de endereco", icon: "🏠", isImage: false, apiField: "doc_address" },
];

function StepDot({ step, current }: { step: number; current: number }) {
  return (
    <View style={[dot.circle, current >= step && dot.active]}>
      <Text style={dot.text}>{step}</Text>
    </View>
  );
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

function SelectorField({ label, options, value, placeholder, onPress }: {
  label: string; options: { label: string; value: string }[];
  value: string; placeholder: string; onPress: () => void;
}) {
  const found = options.find(o => o.value === value);
  return (
    <View style={sel.wrap}>
      <Text style={sel.label}>{label}</Text>
      <Pressable style={sel.button} onPress={onPress}>
        <Text style={[sel.value, !found && sel.placeholder]} numberOfLines={1}>
          {found ? found.label : placeholder}
        </Text>
        <Text style={sel.arrow}>▾</Text>
      </Pressable>
    </View>
  );
}

function SelectorModal({ visible, title, options, value, onSelect, onClose }: {
  visible: boolean; title: string; options: { label: string; value: string }[];
  value: string; onSelect: (v: string) => void; onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={mo.overlay} onPress={onClose}>
        <View style={mo.sheet}>
          <Text style={mo.title}>{title}</Text>
          <ScrollView>
            {options.map(o => (
              <Pressable key={o.value} style={[mo.option, value === o.value && mo.optionActive]}
                onPress={() => { onSelect(o.value); onClose(); }}>
                <Text style={[mo.optionText, value === o.value && mo.optionTextActive]}>{o.label}</Text>
                {value === o.value && <Text style={mo.check}>✓</Text>}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

function SearchModal({ visible, title, options, value, onSelect, onClose }: {
  visible: boolean; title: string; options: { label: string; value: string }[];
  value: string; onSelect: (label: string, value: string) => void; onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()));
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={mo.overlay} onPress={onClose}>
        <View style={mo.sheet}>
          <Text style={mo.title}>{title}</Text>
          <TextInput style={mo.searchInput} placeholder="Buscar..." placeholderTextColor="#6b7280"
            value={search} onChangeText={setSearch} autoFocus />
          <ScrollView keyboardShouldPersistTaps="handled">
            {filtered.length === 0 && <Text style={mo.emptyText}>Nenhum resultado.</Text>}
            {filtered.map(o => (
              <Pressable key={o.value} style={[mo.option, value === o.value && mo.optionActive]}
                onPress={() => { onSelect(o.label, o.value); onClose(); setSearch(""); }}>
                <Text style={[mo.optionText, value === o.value && mo.optionTextActive]}>{o.label}</Text>
                {value === o.value && <Text style={mo.check}>✓</Text>}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

export function PlayerCreateScreen({ navigation }: any) {
  const [step, setStep] = useState(1);

  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [teams, setTeams] = useState<{ label: string; value: string }[]>([]);
  const [teamId, setTeamId] = useState("");
  const [teamLabel, setTeamLabel] = useState("");
  const [position, setPosition] = useState("");
  const [availablePositions, setAvailablePositions] = useState(ALL_POSITIONS);
  const [teamModal, setTeamModal] = useState(false);
  const [positionModal, setPositionModal] = useState(false);

  const [docs, setDocs] = useState<Partial<Record<DocKey, { uri: string; name: string; type: string }>>>({});
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [rgNumber, setRgNumber] = useState("");
  const [tituloEleitorNumber, setTituloEleitorNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState<DocKey | null>(null);

  useEffect(() => {
    api.teams().then((r: any) => setTeams((r.results || r || []).map((t: any) => ({
      label: t.name + "  (" + (t.sport || "") + " · " + (t.category || "") + ")",
      value: String(t.id),
    })))).catch(() => {});

    AsyncStorage.getItem("@cioeste:user").then(raw => {
      if (!raw) return;
      try {
        const user = JSON.parse(raw);
        const us: string[] = user.sports?.length ? user.sports : user.sport ? [user.sport] : [];
        if (us.length > 0) {
          const f = us.flatMap((s: string) => POSITIONS[s] || []);
          if (f.length > 0) setAvailablePositions(f);
        }
      } catch {}
    });
  }, []);

  function validateStep1() {
    if (!name.trim()) { Alert.alert("Atenção", "Informe o nome do atleta."); return false; }
    if (cpf && cpf.replace(/\D/g, "").length !== 11) { Alert.alert("Atenção", "CPF inválido."); return false; }
    if (birthDate && birthDate.replace(/\D/g, "").length !== 8) { Alert.alert("Atenção", "Data inválida. Use DD/MM/AAAA."); return false; }
    return true;
  }

  function validateStep2() {
    if (!teamId) { Alert.alert("Atenção", "Selecione o time do atleta."); return false; }
    if (!position) { Alert.alert("Atenção", "Selecione a posição do atleta."); return false; }
    return true;
  }

  async function pickPhoto() {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") { Alert.alert("Permissão negada", "Permita o acesso à galeria."); return; }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"] as any,
        allowsEditing: true, aspect: [1, 1], quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const file = { uri: asset.uri, name: asset.fileName || ("foto_" + Date.now() + ".jpg"), type: (asset.mimeType as string) || "image/jpeg" };
        setPhotoPreview(asset.uri);
        setDocs(prev => ({ ...prev, photo: file }));
      }
    } catch (e: any) { Alert.alert("Erro", "Não foi possível abrir a galeria."); }
  }

  async function pickDocument(slot: DocSlot) {
    if (slot.isImage) { await pickPhoto(); return; }
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ["image/*", "application/pdf"], copyToCacheDirectory: true });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const file = { uri: asset.uri, name: asset.name || ("doc_" + slot.key + "_" + Date.now()), type: asset.mimeType || "application/octet-stream" };
        setDocs(prev => ({ ...prev, [slot.key]: file }));
      }
    } catch (e: any) { Alert.alert("Erro", "Não foi possível selecionar o arquivo."); }
  }

  async function handleSubmit() {
    if (!validateStep2()) return;
    setLoading(true);
    try {
      const birthISO = dateToISO(birthDate);
      const created = await api.createPlayer({
        name: name.trim(),
        cpf: cpf.replace(/\D/g, "") || undefined,
        birth_date: birthISO || undefined,
        municipality: municipality.trim() || undefined,
        phone: phone.replace(/\D/g, "") || undefined,
        email: email.trim() || undefined,
        team: Number(teamId),
        position: position || undefined,
        rg: rgNumber.trim() || undefined,
        titulo_eleitor: tituloEleitorNumber.trim() || undefined,
      });
      const playerId: number = created?.id;
      for (const [key, file] of Object.entries(docs) as [DocKey, any][]) {
        const slot = DOC_SLOTS.find(s => s.key === key);
        if (!slot || !playerId) continue;
        try {
          setUploadingDoc(key);
          await (api as any).uploadPlayerDoc(playerId, slot.apiField, file);
        } catch (e) { console.warn("[PlayerCreate] Falha doc", key, e); }
      }
      setUploadingDoc(null);
      Alert.alert("✅ Atleta cadastrado!", `"${name}" foi cadastrado com sucesso.`, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert("Erro", err?.message || "Não foi possível cadastrar o atleta.");
    } finally { setLoading(false); setUploadingDoc(null); }
  }

  function renderStep1() {
    return (
      <React.Fragment>
        <Card title="Dados Pessoais">
          <TextField label="Nome completo *" value={name} onChangeText={setName} placeholder="Nome do atleta" autoCapitalize="words" />
          <MaskedField label="CPF" value={cpf} onChangeText={setCpf} placeholder="000.000.000-00" mask={maskCPF} keyboardType="numeric" maxLength={14} />
          <MaskedField label="Data de nascimento" value={birthDate} onChangeText={setBirthDate} placeholder="DD/MM/AAAA" mask={maskDate} keyboardType="numeric" maxLength={10} />
          <TextField label="Municipio" value={municipality} onChangeText={setMunicipality} placeholder="ex: OSASCO" autoCapitalize="characters" />
        </Card>
        <Card title="Contato">
          <MaskedField label="Telefone" value={phone} onChangeText={setPhone} placeholder="(11) 99999-0000" mask={maskPhone} keyboardType="phone-pad" maxLength={15} />
          <TextField label="E-mail" value={email} onChangeText={setEmail} placeholder="atleta@email.com" keyboardType="email-address" autoCapitalize="none" />
        </Card>
        <AppButton title="Proximo: Dados Esportivos →" onPress={() => { if (validateStep1()) setStep(2); }} style={{ marginBottom: 32 }} />
      </React.Fragment>
    );
  }

  function renderStep2() {
    return (
      <React.Fragment>
        <Card title="Vinculo com Time">
          <SelectorField label="Time *" options={teams} value={teamId} placeholder="Selecione o time" onPress={() => setTeamModal(true)} />
        </Card>
        <Card title="Dados Esportivos">
          <SelectorField label="Posicao *" options={availablePositions} value={position} placeholder="Selecione a posicao" onPress={() => setPositionModal(true)} />
        </Card>
        <View style={st.navRow}>
          <AppButton title="← Voltar" onPress={() => setStep(1)} variant="secondary" style={{ flex: 1 }} />
          <AppButton title="Proximo: Documentos →" onPress={() => { if (validateStep2()) setStep(3); }} style={{ flex: 1 }} />
        </View>
      </React.Fragment>
    );
  }

  function renderStep3() {
    return (
      <React.Fragment>
        <Card title="Documentos do Atleta">
          <Text style={st.docHint}>Selecione fotos ou PDFs. Todos os documentos sao opcionais, mas recomendados para validacao cadastral.</Text>
          {DOC_SLOTS.map(slot => {
            const file = docs[slot.key];
            const isUp = uploadingDoc === slot.key;
            return (
              <View key={slot.key}>
                <View style={st.docRow}>
                  {slot.key === "photo" && photoPreview
                    ? <Image source={{ uri: photoPreview }} style={st.photoThumb} />
                    : <View style={st.docIconBox}><Text style={{ fontSize: 26 }}>{slot.icon}</Text></View>
                  }
                  <View style={{ flex: 1 }}>
                    <Text style={st.docLabel}>{slot.label}</Text>
                    {file
                      ? <Text style={st.docFileName} numberOfLines={1}>✅ {file.name}</Text>
                      : <Text style={st.docEmpty}>Nenhum arquivo selecionado</Text>
                    }
                  </View>
                  <Pressable style={[st.docBtn, isUp && { opacity: 0.5 }]} onPress={() => pickDocument(slot)} disabled={isUp}>
                    <Text style={st.docBtnText}>{file ? "Trocar" : "Selecionar"}</Text>
                  </Pressable>
                </View>
                {slot.key === "rg_doc" && (
                  <View style={mf.wrap}>
                    <Text style={mf.label}>Número do RG / CNH</Text>
                    <TextInput
                      style={mf.input}
                      value={rgNumber}
                      onChangeText={v => setRgNumber(maskRG(v))}
                      placeholder="ex: 12.345.678-9"
                      placeholderTextColor="#6b7280"
                      keyboardType="default"
                      maxLength={12}
                    />
                  </View>
                )}
                {slot.key === "titulo_eleitor_arquivo" && (
                  <View style={mf.wrap}>
                    <Text style={mf.label}>Número do Título de Eleitor</Text>
                    <TextInput
                      style={mf.input}
                      value={tituloEleitorNumber}
                      onChangeText={v => setTituloEleitorNumber(maskTituloEleitor(v))}
                      placeholder="ex: 0000 0000 0000"
                      placeholderTextColor="#6b7280"
                      keyboardType="default"
                      maxLength={14}
                    />
                  </View>
                )}
              </View>
            );
          })}
        </Card>
        <Card title="Resumo">
          {([
            ["Atleta", name],
            cpf ? ["CPF", cpf] : null,
            birthDate ? ["Nascimento", birthDate] : null,
            municipality ? ["Municipio", municipality] : null,
            teamLabel ? ["Time", teamLabel] : null,
            position ? ["Posicao", availablePositions.find(p => p.value === position)?.label || position] : null,
            rgNumber ? ["RG / CNH Nº", rgNumber] : null,
            tituloEleitorNumber ? ["Título Eleitor Nº", tituloEleitorNumber] : null,
            Object.keys(docs).length > 0 ? ["Documentos", Object.keys(docs).length + " selecionado(s)"] : null,
          ] as ([string, string] | null)[]).filter((x): x is [string, string] => x !== null).map(([l, v]) => (
            <View key={l} style={st.summaryRow}>
              <Text style={st.summaryLabel}>{l}</Text>
              <Text style={st.summaryValue} numberOfLines={2}>{v}</Text>
            </View>
          ))}
        </Card>
        <View style={st.navRow}>
          <AppButton title="← Voltar" onPress={() => setStep(2)} variant="secondary" style={{ flex: 1 }} />
          <AppButton title={loading ? "⏳ Cadastrando..." : "✓ Cadastrar Atleta"} onPress={handleSubmit} loading={loading} style={{ flex: 1 }} />
        </View>
      </React.Fragment>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <Text style={st.title}>Novo Atleta</Text>
        <Text style={st.subtitle}>Preencha as informacoes abaixo</Text>
        <View style={st.steps}>
          <StepDot step={1} current={step} />
          <View style={[st.stepLine, step >= 2 && st.stepLineActive]} />
          <StepDot step={2} current={step} />
          <View style={[st.stepLine, step >= 3 && st.stepLineActive]} />
          <StepDot step={3} current={step} />
        </View>
        <View style={st.stepLabels}>
          <Text style={[st.stepLabel, step === 1 && st.stepLabelActive]}>Dados Pessoais</Text>
          <Text style={[st.stepLabel, step === 2 && st.stepLabelActive]}>Dados Esportivos</Text>
          <Text style={[st.stepLabel, step === 3 && st.stepLabelActive]}>Documentos</Text>
        </View>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        <SearchModal visible={teamModal} title="Selecionar Time" options={teams} value={teamId}
          onSelect={(l, v) => { setTeamLabel(l); setTeamId(v); }} onClose={() => setTeamModal(false)} />
        <SelectorModal visible={positionModal} title="Posicao" options={availablePositions}
          value={position} onSelect={setPosition} onClose={() => setPositionModal(false)} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  title: { color: colors.text, fontSize: 26, fontWeight: "900", marginBottom: 2 },
  subtitle: { color: colors.muted, marginBottom: 20 },
  steps: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.border },
  stepLineActive: { backgroundColor: colors.teal },
  stepLabels: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  stepLabel: { color: colors.muted, fontSize: 10, fontWeight: "700", flex: 1, textAlign: "center" },
  stepLabelActive: { color: colors.teal },
  navRow: { flexDirection: "row", gap: 10, marginBottom: 32 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.border },
  summaryLabel: { color: colors.muted, fontSize: 13 },
  summaryValue: { color: colors.text, fontWeight: "700", fontSize: 13, maxWidth: "60%", textAlign: "right" },
  docHint: { color: colors.muted, fontSize: 12, marginBottom: 14, lineHeight: 18 },
  docRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  docIconBox: { width: 48, height: 48, borderRadius: 12, backgroundColor: colors.surface2, alignItems: "center", justifyContent: "center" },
  docLabel: { color: colors.text, fontWeight: "700", fontSize: 13, marginBottom: 2 },
  docFileName: { color: colors.teal, fontSize: 11 },
  docEmpty: { color: colors.muted, fontSize: 11 },
  docBtn: { backgroundColor: colors.tealDark, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  docBtnText: { color: "#fff", fontWeight: "800", fontSize: 12 },
  photoThumb: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: colors.teal },
});
const mo = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "75%" },
  title: { color: colors.text, fontWeight: "900", fontSize: 18, marginBottom: 16, textAlign: "center" },
  searchInput: { backgroundColor: "#091426", borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, color: colors.text, fontSize: 15, marginBottom: 10 },
  emptyText: { color: colors.muted, textAlign: "center", paddingVertical: 20 },
  option: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  optionActive: { backgroundColor: colors.tealDark + "33" },
  optionText: { color: colors.text, fontSize: 15 },
  optionTextActive: { color: colors.teal, fontWeight: "800" },
  check: { color: colors.teal, fontWeight: "900" },
});
const sel = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: { color: colors.muted, fontWeight: "800", letterSpacing: 0.8, marginBottom: 6, textTransform: "uppercase", fontSize: 12 },
  button: { backgroundColor: "#091426", borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, minHeight: 46, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  value: { color: colors.text, fontWeight: "600", flex: 1 },
  placeholder: { color: colors.muted },
  arrow: { color: colors.muted, fontSize: 16 },
});
const mf = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: { color: colors.muted, fontWeight: "800", letterSpacing: 0.8, marginBottom: 6, textTransform: "uppercase", fontSize: 12 },
  input: { backgroundColor: "#091426", borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, minHeight: 46, color: colors.text, fontSize: 15 },
});
const dot = StyleSheet.create({
  circle: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.border, alignItems: "center", justifyContent: "center" },
  active: { backgroundColor: colors.teal },
  text: { color: colors.text, fontWeight: "900", fontSize: 13 },
});
