import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
  SafeAreaView, TextInput, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, situacaoConfig, shadow } from '../components/theme';
import {
  listarFuncionarios, listarLancamentosDodia, salvarLancamento,
} from '../database/db';

function hoje() {
  return new Date().toISOString().split('T')[0];
}

function formatarDataBR(iso) {
  const [ano, mes, dia] = iso.split('-');
  const semana = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const nomes  = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const d = new Date(iso + 'T12:00:00');
  return `${semana[d.getDay()]}, ${dia} ${nomes[+mes-1]}`;
}

export default function LancamentoScreen({ navigation }) {
  const [data, setData] = useState(hoje());
  const [busca, setBusca] = useState('');
  const [itens, setItens] = useState([]); // { funcionario, situacao, id_lancamento }
  const [salvando, setSalvando] = useState(false);

  const carregar = async () => {
    const funcs   = await listarFuncionarios(true);
    const lancs   = await listarLancamentosDodia(data);
    const lancMap = {};
    lancs.forEach(l => { lancMap[l.funcionario_id] = l; });

    const merged = funcs.map(f => ({
      funcionario:    f,
      situacao:       lancMap[f.id]?.situacao || null,
      valor_extra:    lancMap[f.id]?.valor_extra || 0,
      id_lancamento:  lancMap[f.id]?.id || null,
      observacao:     lancMap[f.id]?.observacao || '',
    }));
    setItens(merged);
  };

  useFocusEffect(useCallback(() => { carregar(); }, [data]));

  const setSituacao = (funcId, sit) => {
    setItens(prev => prev.map(i =>
      i.funcionario.id === funcId ? { ...i, situacao: sit } : i
    ));
  };

  const salvarTudo = async () => {
    const comSituacao = itens.filter(i => i.situacao !== null);
    if (comSituacao.length === 0) {
      Alert.alert('Atenção', 'Marque pelo menos um funcionário antes de salvar.');
      return;
    }
    setSalvando(true);
    try {
      for (const item of comSituacao) {
        await salvarLancamento({
          data,
          funcionario_id: item.funcionario.id,
          situacao:       item.situacao,
          valor_base:     item.funcionario.valor_diaria,
          valor_extra:    item.valor_extra,
          observacao:     item.observacao,
        });
      }
      Alert.alert('Salvo!', `${comSituacao.length} lançamento(s) registrado(s).`);
      carregar();
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar. Tente novamente.');
    }
    setSalvando(false);
  };

  const mudarData = (delta) => {
    const d = new Date(data + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    setData(d.toISOString().split('T')[0]);
  };

  const filtrados = itens.filter(i =>
    (i.funcionario.nome + ' ' + (i.funcionario.apelido || '')).toLowerCase().includes(busca.toLowerCase())
  );

  const presentes = itens.filter(i => i.situacao === 'P' || i.situacao === 'E').length;
  const faltas    = itens.filter(i => i.situacao === 'F').length;
  const meias     = itens.filter(i => i.situacao === 'M').length;
  const total     = itens.reduce((s, i) => {
    if (!i.situacao) return s;
    const cfg = situacaoConfig[i.situacao];
    return s + (i.funcionario.valor_diaria * cfg.fator) + (i.valor_extra || 0);
  }, 0);

  const renderItem = ({ item }) => {
    const f   = item.funcionario;
    const sit = item.situacao;

    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => navigation.navigate('Detalhe', { item, data, onSalvar: carregar })}
        activeOpacity={0.85}
      >
        <View style={s.cardTop}>
          <View>
            <Text style={s.nome}>{f.nome}</Text>
            <Text style={s.func}>{f.funcao} · R$ {Number(f.valor_diaria).toFixed(2)}/dia</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            {sit ? (
              <Text style={[s.valor, { color: situacaoConfig[sit].cor }]}>
                R$ {((f.valor_diaria * situacaoConfig[sit].fator) + (item.valor_extra || 0)).toFixed(2)}
              </Text>
            ) : (
              <Text style={s.semMarca}>—</Text>
            )}
          </View>
        </View>

        {/* Botões P / F / M / E */}
        <View style={s.sitBtns}>
          {['P', 'F', 'M', 'E'].map(op => {
            const cfg   = situacaoConfig[op];
            const ativo = sit === op;
            return (
              <TouchableOpacity
                key={op}
                style={[s.sitBtn, { backgroundColor: ativo ? cfg.cor : colors.bg, borderColor: ativo ? cfg.cor : colors.border }]}
                onPress={(e) => { e.stopPropagation?.(); setSituacao(f.id, op); }}
                activeOpacity={0.75}
              >
                <Text style={[s.sitBtnText, { color: ativo ? '#fff' : colors.textMuted }]}>{op}</Text>
              </TouchableOpacity>
            );
          })}
          {item.observacao ? (
            <Ionicons name="chatbubble-ellipses" size={16} color={colors.cinza} style={{ marginLeft: 4, alignSelf: 'center' }} />
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={s.safe}>
      {/* Day header */}
      <View style={s.dayHeader}>
        <TouchableOpacity onPress={() => mudarData(-1)} style={s.arrowBtn}>
          <Ionicons name="chevron-back" size={20} color="#fff" />
        </TouchableOpacity>
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Text style={s.dayTitle}>{formatarDataBR(data)}</Text>
          {data === hoje() && <Text style={s.dayHoje}>Hoje</Text>}
        </View>
        <TouchableOpacity onPress={() => mudarData(1)} style={s.arrowBtn}>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        {[
          { l: 'Pres.', v: presentes, cor: colors.verde },
          { l: 'Falta', v: faltas,    cor: colors.vermelho },
          { l: 'Meia',  v: meias,     cor: '#92682A' },
          { l: 'Total', v: `R$${total.toFixed(0)}`, cor: colors.text },
        ].map((st, i) => (
          <View key={i} style={s.stat}>
            <Text style={[s.statVal, { color: st.cor }]}>{st.v}</Text>
            <Text style={s.statLabel}>{st.l}</Text>
          </View>
        ))}
      </View>

      {/* Busca */}
      <View style={s.searchWrap}>
        <Ionicons name="search" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
        <TextInput
          style={s.searchInput}
          placeholder="Buscar..."
          placeholderTextColor={colors.textMuted}
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      <FlatList
        data={filtrados}
        keyExtractor={item => String(item.funcionario.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingTop: 8, paddingBottom: 120 }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={{ fontSize: 36 }}>👷</Text>
            <Text style={s.emptyText}>Nenhum funcionário ativo</Text>
            <Text style={s.emptySub}>Cadastre funcionários primeiro</Text>
          </View>
        }
      />

      {/* Salvar */}
      <View style={s.footerBar}>
        <TouchableOpacity style={[s.salvarBtn, salvando && { opacity: 0.6 }]} onPress={salvarTudo} disabled={salvando}>
          <Ionicons name="save" size={18} color="#fff" />
          <Text style={s.salvarText}>{salvando ? 'Salvando...' : 'Salvar lançamentos'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: colors.bg },

  dayHeader:  { backgroundColor: colors.verde, flexDirection: 'row', alignItems: 'center', padding: 14, paddingTop: 12 },
  arrowBtn:   { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.15)' },
  dayTitle:   { fontSize: 17, fontWeight: '800', color: '#fff' },
  dayHoje:    { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 1 },

  statsRow:   { flexDirection: 'row', backgroundColor: colors.card, borderBottomWidth: 1.5, borderColor: colors.border },
  stat:       { flex: 1, alignItems: 'center', paddingVertical: 10 },
  statVal:    { fontSize: 17, fontWeight: '800' },
  statLabel:  { fontSize: 10, color: colors.textMuted, marginTop: 1, fontWeight: '600' },

  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, marginHorizontal: 16, marginTop: 12, marginBottom: 4, borderRadius: 10, padding: 10, borderWidth: 1.5, borderColor: colors.border },
  searchInput:{ flex: 1, fontSize: 14, color: colors.text },

  card:       { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  cardTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  nome:       { fontSize: 15, fontWeight: '700', color: colors.text },
  func:       { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  valor:      { fontSize: 16, fontWeight: '800' },
  semMarca:   { fontSize: 16, color: colors.border, fontWeight: '700' },

  sitBtns:    { flexDirection: 'row', gap: 6 },
  sitBtn:     { flex: 1, paddingVertical: 9, borderRadius: 8, borderWidth: 1.5, alignItems: 'center' },
  sitBtnText: { fontSize: 14, fontWeight: '800' },

  empty:      { alignItems: 'center', paddingTop: 60 },
  emptyText:  { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 12 },
  emptySub:   { fontSize: 13, color: colors.textMuted, marginTop: 4 },

  footerBar:  { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, backgroundColor: colors.card, borderTopWidth: 1.5, borderColor: colors.border },
  salvarBtn:  { backgroundColor: colors.verde, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  salvarText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
