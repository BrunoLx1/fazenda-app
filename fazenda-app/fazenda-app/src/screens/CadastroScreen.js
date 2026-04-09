import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  SafeAreaView, TextInput, Switch, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../components/theme';
import { criarFuncionario, atualizarFuncionario } from '../database/db';

const FUNCOES    = ['Peão de campo', 'Tratorista', 'Auxiliar', 'Motorista', 'Vaqueiro', 'Outro'];
const TIPOS_PIX  = ['CPF', 'Telefone', 'E-mail', 'Aleatória'];

export default function CadastroScreen({ navigation, route }) {
  const editando = route.params?.funcionario || null;

  const [form, setForm] = useState({
    nome: '', apelido: '', funcao: 'Peão de campo',
    valor_diaria: '', chave_pix: '', tipo_chave_pix: 'CPF',
    telefone: '', observacao: '', ativo: 1,
  });

  useEffect(() => {
    if (editando) {
      setForm({
        nome:          editando.nome || '',
        apelido:       editando.apelido || '',
        funcao:        editando.funcao || 'Peão de campo',
        valor_diaria:  String(editando.valor_diaria || ''),
        chave_pix:     editando.chave_pix || '',
        tipo_chave_pix:editando.tipo_chave_pix || 'CPF',
        telefone:      editando.telefone || '',
        observacao:    editando.observacao || '',
        ativo:         editando.ativo !== undefined ? editando.ativo : 1,
      });
    }
  }, [editando]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const salvar = async () => {
    if (!form.nome.trim()) {
      Alert.alert('Atenção', 'O nome é obrigatório.');
      return;
    }
    const diaria = parseFloat(form.valor_diaria.replace(',', '.'));
    if (isNaN(diaria) || diaria < 0) {
      Alert.alert('Atenção', 'Informe um valor de diária válido.');
      return;
    }
    const dados = { ...form, valor_diaria: diaria };
    try {
      if (editando) {
        await atualizarFuncionario(editando.id, dados);
        Alert.alert('Salvo!', 'Funcionário atualizado com sucesso.');
      } else {
        await criarFuncionario(dados);
        Alert.alert('Salvo!', 'Funcionário cadastrado com sucesso.');
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar. Tente novamente.');
      console.error(e);
    }
  };

  const SectionTitle = ({ label }) => (
    <Text style={s.sectionTitle}>{label}</Text>
  );

  const Input = ({ label, ...props }) => (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput style={s.input} placeholderTextColor={colors.textMuted} {...props} />
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={s.title}>{editando ? 'Editar' : 'Novo'} Funcionário</Text>
            <Text style={s.sub}>{editando ? editando.nome : 'Preencha os dados abaixo'}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

          {/* Dados pessoais */}
          <View style={s.card}>
            <SectionTitle label="DADOS PESSOAIS" />
            <Input label="NOME COMPLETO *" value={form.nome} onChangeText={v => set('nome', v)} placeholder="Ex: João da Silva" />
            <Input label="APELIDO" value={form.apelido} onChangeText={v => set('apelido', v)} placeholder="Ex: Joãozinho" />
            <Input label="TELEFONE" value={form.telefone} onChangeText={v => set('telefone', v)} placeholder="(00) 00000-0000" keyboardType="phone-pad" />
          </View>

          {/* Função e diária */}
          <View style={s.card}>
            <SectionTitle label="TRABALHO" />
            <Text style={s.label}>FUNÇÃO</Text>
            <View style={s.chips}>
              {FUNCOES.map(f => (
                <TouchableOpacity
                  key={f}
                  style={[s.chip, form.funcao === f && s.chipAtivo]}
                  onPress={() => set('funcao', f)}
                >
                  <Text style={[s.chipText, form.funcao === f && s.chipTextAtivo]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Input
              label="VALOR DA DIÁRIA (R$) *"
              value={form.valor_diaria}
              onChangeText={v => set('valor_diaria', v)}
              placeholder="Ex: 160"
              keyboardType="numeric"
            />
          </View>

          {/* Pix */}
          <View style={s.card}>
            <SectionTitle label="PAGAMENTO (PIX)" />
            <Text style={s.label}>TIPO DA CHAVE</Text>
            <View style={s.chips}>
              {TIPOS_PIX.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[s.chip, form.tipo_chave_pix === t && s.chipAtivo]}
                  onPress={() => set('tipo_chave_pix', t)}
                >
                  <Text style={[s.chipText, form.tipo_chave_pix === t && s.chipTextAtivo]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Input
              label="CHAVE PIX"
              value={form.chave_pix}
              onChangeText={v => set('chave_pix', v)}
              placeholder="Digite a chave..."
              keyboardType={form.tipo_chave_pix === 'Telefone' ? 'phone-pad' : 'default'}
            />
          </View>

          {/* Obs e status */}
          <View style={s.card}>
            <SectionTitle label="OUTROS" />
            <View style={s.field}>
              <Text style={s.label}>OBSERVAÇÃO</Text>
              <TextInput
                style={[s.input, { height: 72, textAlignVertical: 'top', paddingTop: 10 }]}
                value={form.observacao}
                onChangeText={v => set('observacao', v)}
                placeholder="Informações adicionais..."
                placeholderTextColor={colors.textMuted}
                multiline
              />
            </View>
            <View style={s.switchRow}>
              <Text style={s.switchLabel}>Funcionário ativo</Text>
              <Switch
                value={form.ativo === 1}
                onValueChange={v => set('ativo', v ? 1 : 0)}
                trackColor={{ false: colors.border, true: colors.verde }}
                thumbColor="#fff"
              />
            </View>
          </View>

          {/* Botões */}
          <View style={s.btnRow}>
            <TouchableOpacity style={s.btnCancel} onPress={() => navigation.goBack()}>
              <Text style={s.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnSave} onPress={salvar}>
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={s.btnSaveText}>Salvar</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, paddingBottom: 48 },

  header:  { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, ...shadow },
  title:   { fontSize: 20, fontWeight: '800', color: colors.text },
  sub:     { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  card:         { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: colors.textMuted, letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase' },

  field: { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '700', color: colors.textMuted, marginBottom: 6, letterSpacing: 0.5 },
  input: { backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, padding: 12, fontSize: 14, color: colors.text },

  chips:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip:        { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.bg },
  chipAtivo:   { backgroundColor: colors.verde, borderColor: colors.verde },
  chipText:    { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  chipTextAtivo:{ color: '#fff' },

  switchRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  switchLabel: { fontSize: 14, fontWeight: '500', color: colors.text },

  btnRow:       { flexDirection: 'row', gap: 10, marginTop: 8 },
  btnCancel:    { flex: 1, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, padding: 16, alignItems: 'center' },
  btnCancelText:{ fontSize: 15, fontWeight: '700', color: colors.text },
  btnSave:      { flex: 2, backgroundColor: colors.verde, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnSaveText:  { fontSize: 15, fontWeight: '700', color: '#fff' },
});
