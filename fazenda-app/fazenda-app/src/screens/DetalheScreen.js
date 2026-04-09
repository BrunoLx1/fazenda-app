import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  SafeAreaView, TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, situacaoConfig, shadow } from '../components/theme';
import { salvarLancamento, excluirLancamento, calcularValor } from '../database/db';

export default function DetalheScreen({ navigation, route }) {
  const { item, data } = route.params;
  const f = item.funcionario;

  const [situacao,   setSituacao]   = useState(item.situacao || 'P');
  const [valorExtra, setValorExtra] = useState(String(item.valor_extra || ''));
  const [observacao, setObservacao] = useState(item.observacao || '');
  const [salvando,   setSalvando]   = useState(false);

  const extra = parseFloat(valorExtra.replace(',', '.')) || 0;
  const valorFinal = calcularValor(situacao, f.valor_diaria, extra);

  const cfg = situacaoConfig[situacao];

  const salvar = async () => {
    setSalvando(true);
    try {
      await salvarLancamento({
        data,
        funcionario_id: f.id,
        situacao,
        valor_base:  f.valor_diaria,
        valor_extra: extra,
        observacao,
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar.');
    }
    setSalvando(false);
  };

  const excluir = () => {
    if (!item.id_lancamento) { navigation.goBack(); return; }
    Alert.alert(
      'Excluir lançamento',
      `Remover lançamento de ${f.nome} em ${data}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: async () => {
            await excluirLancamento(item.id_lancamento);
            navigation.goBack();
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={s.title}>Lançamento</Text>
            <Text style={s.sub}>{data}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

          {/* Funcionário */}
          <View style={s.heroCard}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{f.nome[0].toUpperCase()}</Text>
            </View>
            <View>
              <Text style={s.heroNome}>{f.nome}</Text>
              <Text style={s.heroFunc}>{f.funcao}</Text>
              <Text style={s.heroDiaria}>Diária: R$ {Number(f.valor_diaria).toFixed(2)}</Text>
            </View>
          </View>

          {/* Situação */}
          <View style={s.card}>
            <Text style={s.sectionTitle}>SITUAÇÃO DO DIA</Text>
            <View style={s.sitBtns}>
              {[
                { k: 'P', label: 'Presente', icon: 'checkmark-circle' },
                { k: 'F', label: 'Falta',    icon: 'close-circle' },
                { k: 'M', label: 'Meia',     icon: 'remove-circle' },
                { k: 'E', label: 'Extra',    icon: 'add-circle' },
              ].map(op => {
                const opcfg = situacaoConfig[op.k];
                const ativo = situacao === op.k;
                return (
                  <TouchableOpacity
                    key={op.k}
                    style={[s.sitBtn, { backgroundColor: ativo ? opcfg.cor : colors.bg, borderColor: ativo ? opcfg.cor : colors.border }]}
                    onPress={() => setSituacao(op.k)}
                  >
                    <Ionicons name={op.icon} size={22} color={ativo ? '#fff' : colors.textMuted} />
                    <Text style={[s.sitKey,  { color: ativo ? '#fff' : colors.textMuted }]}>{op.k}</Text>
                    <Text style={[s.sitLabel,{ color: ativo ? 'rgba(255,255,255,0.85)' : colors.textMuted }]}>{op.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Valor destaque */}
          <View style={[s.valorCard, { backgroundColor: cfg.bg }]}>
            <Text style={[s.valorLabel, { color: cfg.cor }]}>VALOR DO DIA</Text>
            <Text style={[s.valorVal,   { color: cfg.cor }]}>R$ {valorFinal.toFixed(2)}</Text>
            {situacao === 'E' && extra > 0 && (
              <Text style={[s.valorDetalhe, { color: cfg.cor }]}>
                Base: R$ {Number(f.valor_diaria).toFixed(2)} + Extra: R$ {extra.toFixed(2)}
              </Text>
            )}
          </View>

          {/* Extra e obs */}
          <View style={s.card}>
            <Text style={s.sectionTitle}>DETALHES</Text>
            <View style={s.field}>
              <Text style={s.label}>VALOR EXTRA (R$)</Text>
              <TextInput
                style={s.input}
                value={valorExtra}
                onChangeText={setValorExtra}
                placeholder="0,00"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
              />
            </View>
            <View style={s.field}>
              <Text style={s.label}>OBSERVAÇÃO</Text>
              <TextInput
                style={[s.input, { height: 72, textAlignVertical: 'top', paddingTop: 10 }]}
                value={observacao}
                onChangeText={setObservacao}
                placeholder="Ex: saiu cedo, serviço extra..."
                placeholderTextColor={colors.textMuted}
                multiline
              />
            </View>
          </View>

          {/* Botões */}
          <View style={s.btnRow}>
            <TouchableOpacity style={s.btnCancel} onPress={() => navigation.goBack()}>
              <Text style={s.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btnSave, salvando && { opacity: 0.6 }]} onPress={salvar} disabled={salvando}>
              <Ionicons name="save" size={18} color="#fff" />
              <Text style={s.btnSaveText}>{salvando ? 'Salvando...' : 'Salvar'}</Text>
            </TouchableOpacity>
          </View>

          {item.id_lancamento ? (
            <TouchableOpacity style={s.btnDelete} onPress={excluir}>
              <Ionicons name="trash-outline" size={16} color={colors.vermelho} />
              <Text style={s.btnDeleteText}>Excluir lançamento</Text>
            </TouchableOpacity>
          ) : null}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.bg },
  scroll:  { padding: 16, paddingBottom: 48 },

  header:  { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, ...shadow },
  title:   { fontSize: 20, fontWeight: '800', color: colors.text },
  sub:     { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  heroCard: { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 12, flexDirection: 'row', gap: 14, alignItems: 'center', borderWidth: 1.5, borderColor: colors.border, ...shadow },
  avatar:   { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.verdeBg, alignItems: 'center', justifyContent: 'center' },
  avatarText:{ fontSize: 24, fontWeight: '800', color: colors.verde },
  heroNome: { fontSize: 17, fontWeight: '800', color: colors.text },
  heroFunc: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  heroDiaria:{ fontSize: 13, color: colors.verde, fontWeight: '600', marginTop: 2 },

  card:         { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: colors.textMuted, letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase' },

  sitBtns: { flexDirection: 'row', gap: 8 },
  sitBtn:  { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, gap: 4 },
  sitKey:  { fontSize: 18, fontWeight: '800' },
  sitLabel:{ fontSize: 10, fontWeight: '600' },

  valorCard:    { borderRadius: 16, padding: 20, marginBottom: 12, alignItems: 'center' },
  valorLabel:   { fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 },
  valorVal:     { fontSize: 36, fontWeight: '800' },
  valorDetalhe: { fontSize: 12, marginTop: 4, opacity: 0.8 },

  field:   { marginBottom: 14 },
  label:   { fontSize: 11, fontWeight: '700', color: colors.textMuted, marginBottom: 6, letterSpacing: 0.5 },
  input:   { backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, padding: 12, fontSize: 14, color: colors.text },

  btnRow:       { flexDirection: 'row', gap: 10, marginBottom: 10 },
  btnCancel:    { flex: 1, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, padding: 16, alignItems: 'center' },
  btnCancelText:{ fontSize: 15, fontWeight: '700', color: colors.text },
  btnSave:      { flex: 2, backgroundColor: colors.verde, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnSaveText:  { fontSize: 15, fontWeight: '700', color: '#fff' },

  btnDelete:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 12, borderWidth: 1.5, borderColor: '#FCCDD0', backgroundColor: colors.vermelhoBg },
  btnDeleteText: { fontSize: 15, fontWeight: '700', color: colors.vermelho },
});
