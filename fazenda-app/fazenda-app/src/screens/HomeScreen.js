import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../components/theme';
import { listarLancamentosDodia } from '../database/db';

function hoje() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

function formatarDataBR(iso) {
  const [ano, mes, dia] = iso.split('-');
  const semana = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const nomes  = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const d = new Date(iso + 'T12:00:00');
  return `${semana[d.getDay()]}, ${dia} ${nomes[+mes-1]} ${ano}`;
}

export default function HomeScreen({ navigation }) {
  const [resumo, setResumo] = useState({ presentes: 0, faltas: 0, meias: 0, total: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const carregar = async () => {
    const lancamentos = await listarLancamentosDodia(hoje());
    const presentes = lancamentos.filter(l => l.situacao === 'P' || l.situacao === 'E').length;
    const faltas    = lancamentos.filter(l => l.situacao === 'F').length;
    const meias     = lancamentos.filter(l => l.situacao === 'M').length;
    const total     = lancamentos.reduce((s, l) => s + (l.valor_final || 0), 0);
    setResumo({ presentes, faltas, meias, total });
  };

  useFocusEffect(useCallback(() => { carregar(); }, []));

  const onRefresh = async () => { setRefreshing(true); await carregar(); setRefreshing(false); };

  const botoes = [
    { icon: 'checkmark-circle', label: 'Lançar Presença', desc: 'Marcar o dia de hoje', tela: 'Presença', cor: colors.verde, primario: true },
    { icon: 'people',           label: 'Funcionários',    desc: 'Cadastro e edição',     tela: 'Funcionários' },
    { icon: 'cash',             label: 'Fechamento',      desc: 'Calcular pagamentos',   tela: 'Fechamento' },
    { icon: 'bar-chart',        label: 'Relatórios',      desc: 'Resumos e histórico',   tela: 'Relatorios' },
  ];

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        contentContainerStyle={s.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.verde} />}
      >
        {/* Logo */}
        <View style={s.logoWrap}>
          <View style={s.logoIcon}><Text style={{ fontSize: 36 }}>🌾</Text></View>
          <Text style={s.logoTitle}>FazendaApp</Text>
          <Text style={s.logoSub}>Controle de turno e pagamento</Text>
        </View>

        {/* Card data */}
        <View style={s.dateCard}>
          <View>
            <Text style={s.dateLabel}>HOJE</Text>
            <Text style={s.dateValue}>{formatarDataBR(hoje())}</Text>
          </View>
          <View style={s.dateBadge}>
            <Text style={s.dateBadgeText}>
              {resumo.presentes > 0 ? `${resumo.presentes} presentes` : 'Sem lançamentos'}
            </Text>
          </View>
        </View>

        {/* Botões */}
        <View style={s.grid}>
          {botoes.map((b, i) => (
            <TouchableOpacity
              key={i}
              style={[s.btn, b.primario && s.btnPrimario, i > 0 && !b.primario && s.btnMeta]}
              onPress={() => navigation.navigate(b.tela)}
              activeOpacity={0.8}
            >
              <Ionicons name={b.icon} size={b.primario ? 32 : 26} color={b.primario ? '#fff' : colors.verde} style={{ marginBottom: 8 }} />
              <Text style={[s.btnLabel, b.primario && s.btnLabelPrimario]}>{b.label}</Text>
              <Text style={[s.btnDesc, b.primario && s.btnDescPrimario]}>{b.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Resumo */}
        <View style={s.card}>
          <Text style={s.cardTitle}>RESUMO DO DIA</Text>
          {[
            { l: '✅ Presentes', v: resumo.presentes, cor: colors.verde },
            { l: '❌ Faltas',    v: resumo.faltas,    cor: colors.vermelho },
            { l: '🌗 Meias',    v: resumo.meias,     cor: '#92682A' },
            { l: '💵 Total',    v: `R$ ${resumo.total.toFixed(2)}`, cor: colors.text },
          ].map((row, i) => (
            <View key={i} style={s.statRow}>
              <Text style={s.statLabel}>{row.l}</Text>
              <Text style={[s.statVal, { color: row.cor }]}>{row.v}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: colors.bg },
  scroll:{ padding: 16, paddingBottom: 32 },

  logoWrap:  { alignItems: 'center', paddingVertical: 24 },
  logoIcon:  { width: 72, height: 72, borderRadius: 22, backgroundColor: colors.verde, alignItems: 'center', justifyContent: 'center', marginBottom: 10, ...{ elevation: 6 } },
  logoTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
  logoSub:   { fontSize: 13, color: colors.textMuted, marginTop: 2 },

  dateCard:  { backgroundColor: colors.verde, borderRadius: 16, padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, ...shadow },
  dateLabel: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  dateValue: { fontSize: 17, fontWeight: '800', color: '#fff', marginTop: 2 },
  dateBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  dateBadgeText: { fontSize: 12, color: '#fff', fontWeight: '600' },

  grid:          { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  btn:           { backgroundColor: colors.card, borderRadius: 16, padding: 18, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  btnPrimario:   { backgroundColor: colors.verde, borderColor: colors.verde, width: '100%' },
  btnMeta:       { width: '47%' },
  btnLabel:      { fontSize: 14, fontWeight: '700', color: colors.text },
  btnLabelPrimario: { color: '#fff', fontSize: 16 },
  btnDesc:       { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  btnDescPrimario:  { color: 'rgba(255,255,255,0.75)' },

  card:      { backgroundColor: colors.card, borderRadius: 16, padding: 18, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  cardTitle: { fontSize: 11, fontWeight: '700', color: colors.textMuted, letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' },
  statRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.bg },
  statLabel: { fontSize: 14, color: colors.textMuted },
  statVal:   { fontSize: 15, fontWeight: '700' },
});
