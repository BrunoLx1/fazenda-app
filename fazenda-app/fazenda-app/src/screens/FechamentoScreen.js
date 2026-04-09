import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  SafeAreaView, Alert, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../components/theme';
import { calcularFechamento, listarFuncionarios } from '../database/db';

function primeiroDiaMes() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`;
}
function hoje() { return new Date().toISOString().split('T')[0]; }

function formatarBR(iso) {
  if (!iso) return '';
  const [a,m,d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export default function FechamentoScreen({ navigation }) {
  const [dataInicio, setDataInicio] = useState(primeiroDiaMes());
  const [dataFim,    setDataFim]    = useState(hoje());
  const [resultado,  setResultado]  = useState([]);
  const [gerado,     setGerado]     = useState(false);
  const [carregando, setCarregando] = useState(false);

  const gerar = async () => {
    setCarregando(true);
    try {
      const rows = await calcularFechamento(dataInicio, dataFim);
      setResultado(rows.filter(r => r.dias_trabalhados > 0 || r.faltas > 0 || r.meias_diarias > 0));
      setGerado(true);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível calcular o fechamento.');
    }
    setCarregando(false);
  };

  const compartilhar = async (item) => {
    const texto = [
      `📋 FECHAMENTO — ${formatarBR(dataInicio)} a ${formatarBR(dataFim)}`,
      `👷 ${item.nome} (${item.funcao})`,
      ``,
      `✅ Dias trabalhados: ${item.dias_trabalhados}`,
      `❌ Faltas: ${item.faltas}`,
      `🌗 Meias diárias: ${item.meias_diarias}`,
      `⚡ Extras: ${item.extras}`,
      ``,
      `💵 TOTAL: R$ ${Number(item.total_pagar).toFixed(2)}`,
      ``,
      item.chave_pix ? `🔑 Pix (${item.tipo_chave_pix}): ${item.chave_pix}` : '',
    ].filter(Boolean).join('\n');
    await Share.share({ message: texto });
  };

  const compartilharTudo = async () => {
    const totalGeral = resultado.reduce((s, r) => s + Number(r.total_pagar), 0);
    const linhas = resultado.map(r =>
      `${r.nome}: R$ ${Number(r.total_pagar).toFixed(2)} (${r.dias_trabalhados}d, ${r.faltas}f)`
    );
    const texto = [
      `📋 FECHAMENTO — ${formatarBR(dataInicio)} a ${formatarBR(dataFim)}`,
      ``,
      ...linhas,
      ``,
      `💵 TOTAL GERAL: R$ ${totalGeral.toFixed(2)}`,
    ].join('\n');
    await Share.share({ message: texto });
  };

  const renderCard = ({ item }) => (
    <View style={s.card}>
      <View style={s.cardHeader}>
        <View>
          <Text style={s.nome}>{item.nome}</Text>
          <Text style={s.func}>{item.funcao}</Text>
          {item.chave_pix ? <Text style={s.pix}>Pix ({item.tipo_chave_pix}): {item.chave_pix}</Text> : null}
        </View>
        <Text style={s.total}>R$ {Number(item.total_pagar).toFixed(2)}</Text>
      </View>

      <View style={s.grid}>
        {[
          { l: 'Trabalhados', v: item.dias_trabalhados, cor: colors.verde },
          { l: 'Faltas',      v: item.faltas,           cor: colors.vermelho },
          { l: 'Meias',       v: item.meias_diarias,    cor: '#92682A' },
          { l: 'Extras',      v: item.extras,           cor: colors.azul },
        ].map((c, i) => (
          <View key={i} style={s.gridItem}>
            <Text style={[s.gridVal, { color: c.cor }]}>{c.v}</Text>
            <Text style={s.gridLabel}>{c.l}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={s.shareBtn} onPress={() => compartilhar(item)}>
        <Ionicons name="share-outline" size={16} color={colors.verde} />
        <Text style={s.shareBtnText}>Compartilhar / Copiar</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.headerWrap}>
        <Text style={s.title}>Fechamento</Text>
        <Text style={s.sub}>Cálculo de pagamentos</Text>
      </View>

      {/* Filtros */}
      <View style={s.filterCard}>
        <Text style={s.filterTitle}>PERÍODO</Text>
        <View style={s.filterRow}>
          <TouchableOpacity style={s.datePicker} onPress={() => Alert.alert('Dica', 'Digite a data no formato AAAA-MM-DD ou implemente um datepicker.')}>
            <Ionicons name="calendar" size={16} color={colors.verde} />
            <Text style={s.dateText}>De: {formatarBR(dataInicio)}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.datePicker} onPress={() => Alert.alert('Dica', 'Digite a data no formato AAAA-MM-DD ou implemente um datepicker.')}>
            <Ionicons name="calendar" size={16} color={colors.verde} />
            <Text style={s.dateText}>Até: {formatarBR(dataFim)}</Text>
          </TouchableOpacity>
        </View>

        {/* Atalhos de período */}
        <View style={s.chips}>
          {[
            { l: 'Esta semana', fn: () => {
              const d = new Date(); const dia = d.getDay();
              const seg = new Date(d); seg.setDate(d.getDate() - dia + 1);
              setDataInicio(seg.toISOString().split('T')[0]); setDataFim(hoje());
            }},
            { l: 'Este mês', fn: () => { setDataInicio(primeiroDiaMes()); setDataFim(hoje()); }},
            { l: 'Últimos 7 dias', fn: () => {
              const d = new Date(); d.setDate(d.getDate() - 7);
              setDataInicio(d.toISOString().split('T')[0]); setDataFim(hoje());
            }},
          ].map((c, i) => (
            <TouchableOpacity key={i} style={s.chip} onPress={c.fn}>
              <Text style={s.chipText}>{c.l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={[s.gerarBtn, carregando && { opacity: 0.6 }]} onPress={gerar} disabled={carregando}>
          <Ionicons name="calculator" size={18} color="#fff" />
          <Text style={s.gerarBtnText}>{carregando ? 'Calculando...' : 'Gerar fechamento'}</Text>
        </TouchableOpacity>
      </View>

      {gerado && resultado.length > 0 && (
        <>
          {/* Total geral */}
          <View style={s.totalCard}>
            <View>
              <Text style={s.totalLabel}>TOTAL GERAL</Text>
              <Text style={s.totalPeriodo}>{formatarBR(dataInicio)} a {formatarBR(dataFim)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={s.totalVal}>
                R$ {resultado.reduce((s, r) => s + Number(r.total_pagar), 0).toFixed(2)}
              </Text>
              <TouchableOpacity onPress={compartilharTudo}>
                <Text style={s.totalShare}>Exportar tudo ↗</Text>
              </TouchableOpacity>
            </View>
          </View>

          <FlatList
            data={resultado}
            keyExtractor={item => String(item.funcionario_id)}
            renderItem={renderCard}
            contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: 100 }}
          />
        </>
      )}

      {gerado && resultado.length === 0 && (
        <View style={s.empty}>
          <Text style={{ fontSize: 36 }}>📭</Text>
          <Text style={s.emptyText}>Nenhum lançamento no período</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: colors.bg },
  headerWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title:      { fontSize: 24, fontWeight: '800', color: colors.text },
  sub:        { fontSize: 13, color: colors.textMuted, marginTop: 2 },

  filterCard: { backgroundColor: colors.card, margin: 16, marginTop: 8, borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  filterTitle:{ fontSize: 11, fontWeight: '700', color: colors.textMuted, letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' },
  filterRow:  { flexDirection: 'row', gap: 8, marginBottom: 10 },
  datePicker: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.bg, borderRadius: 10, padding: 12, borderWidth: 1.5, borderColor: colors.border },
  dateText:   { fontSize: 13, fontWeight: '600', color: colors.text },
  chips:      { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  chip:       { backgroundColor: colors.verdeBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  chipText:   { fontSize: 12, fontWeight: '600', color: colors.verde },
  gerarBtn:   { backgroundColor: colors.verde, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  gerarBtnText:{ fontSize: 15, fontWeight: '700', color: '#fff' },

  totalCard:  { backgroundColor: colors.verde, marginHorizontal: 16, marginBottom: 12, borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...shadow },
  totalLabel: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '700', letterSpacing: 1 },
  totalPeriodo:{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  totalVal:   { fontSize: 24, fontWeight: '800', color: '#fff' },
  totalShare: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 4, textDecorationLine: 'underline' },

  card:       { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  nome:       { fontSize: 15, fontWeight: '700', color: colors.text },
  func:       { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  pix:        { fontSize: 11, color: colors.verde, marginTop: 3, fontWeight: '600' },
  total:      { fontSize: 22, fontWeight: '800', color: colors.verde },

  grid:       { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: 10, padding: 10, marginBottom: 10 },
  gridItem:   { flex: 1, alignItems: 'center' },
  gridVal:    { fontSize: 18, fontWeight: '800' },
  gridLabel:  { fontSize: 10, color: colors.textMuted, marginTop: 2, fontWeight: '600' },

  shareBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 10, backgroundColor: colors.verdeBg, borderRadius: 10 },
  shareBtnText: { fontSize: 13, fontWeight: '700', color: colors.verde },

  empty:     { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 12 },
});
