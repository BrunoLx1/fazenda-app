import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../components/theme';
import { resumoMes, totalFolhaMes, maisfaltas } from '../database/db';

export default function RelatoriosScreen({ navigation }) {
  const now = new Date();
  const [ano, setAno]       = useState(now.getFullYear());
  const [mes, setMes]       = useState(now.getMonth() + 1);
  const [dados, setDados]   = useState({ resumo: [], total: 0, faltas: [] });

  const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

  const carregar = async () => {
    const [resumo, total, faltas] = await Promise.all([
      resumoMes(ano, mes),
      totalFolhaMes(ano, mes),
      maisfaltas(ano, mes),
    ]);
    setDados({ resumo, total, faltas });
  };

  useFocusEffect(useCallback(() => { carregar(); }, [ano, mes]));

  const mudarMes = (delta) => {
    let novoMes = mes + delta;
    let novoAno = ano;
    if (novoMes > 12) { novoMes = 1;  novoAno++; }
    if (novoMes < 1)  { novoMes = 12; novoAno--; }
    setMes(novoMes);
    setAno(novoAno);
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.headerWrap}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={s.title}>Relatórios</Text>
          <Text style={s.sub}>Análise do período</Text>
        </View>
      </View>

      {/* Seletor de mês */}
      <View style={s.mesSel}>
        <TouchableOpacity style={s.mesArrow} onPress={() => mudarMes(-1)}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={s.mesTitulo}>{MESES[mes-1]} {ano}</Text>
        <TouchableOpacity style={s.mesArrow} onPress={() => mudarMes(1)}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.scroll}>

        {/* Total da folha */}
        <View style={s.totalCard}>
          <View>
            <Text style={s.totalLabel}>TOTAL DA FOLHA</Text>
            <Text style={s.totalPeriodo}>{MESES[mes-1]} {ano}</Text>
          </View>
          <Text style={s.totalVal}>R$ {dados.total.toFixed(2)}</Text>
        </View>

        {/* Por funcionário */}
        {dados.resumo.length > 0 && (
          <>
            <Text style={s.sectionTitle}>RESUMO POR FUNCIONÁRIO</Text>
            {dados.resumo.map((r, i) => (
              <View key={i} style={s.funcCard}>
                <View style={s.funcTop}>
                  <View style={s.avatar}>
                    <Text style={s.avatarText}>{r.nome[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.funcNome}>{r.nome}</Text>
                    <Text style={s.funcFunc}>{r.funcao}</Text>
                  </View>
                  <Text style={s.funcTotal}>R$ {Number(r.total).toFixed(2)}</Text>
                </View>
                <View style={s.funcStats}>
                  <View style={s.fStat}>
                    <Text style={[s.fStatVal, { color: colors.verde }]}>{r.presencas}</Text>
                    <Text style={s.fStatLabel}>Presenças</Text>
                  </View>
                  <View style={s.fStat}>
                    <Text style={[s.fStatVal, { color: colors.vermelho }]}>{r.faltas}</Text>
                    <Text style={s.fStatLabel}>Faltas</Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Mais faltas */}
        {dados.faltas.length > 0 && (
          <>
            <Text style={s.sectionTitle}>⚠️ MAIS FALTAS NO MÊS</Text>
            <View style={s.card}>
              {dados.faltas.map((r, i) => (
                <View key={i} style={[s.faltaRow, i < dados.faltas.length - 1 && s.faltaRowBorder]}>
                  <Text style={s.faltaPos}>{i + 1}°</Text>
                  <Text style={s.faltaNome}>{r.nome}</Text>
                  <View style={s.faltaBadge}>
                    <Text style={s.faltaBadgeText}>{r.faltas} falta{r.faltas > 1 ? 's' : ''}</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {dados.resumo.length === 0 && (
          <View style={s.empty}>
            <Text style={{ fontSize: 36 }}>📭</Text>
            <Text style={s.emptyText}>Nenhum dado em {MESES[mes-1]} {ano}</Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: colors.bg },
  scroll:     { padding: 16, paddingBottom: 60 },

  headerWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 8 },
  backBtn:    { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.border, ...shadow },
  title:      { fontSize: 22, fontWeight: '800', color: colors.text },
  sub:        { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  mesSel:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, paddingVertical: 12, backgroundColor: colors.card, borderBottomWidth: 1.5, borderColor: colors.border },
  mesArrow:   { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.border },
  mesTitulo:  { fontSize: 18, fontWeight: '800', color: colors.text, minWidth: 120, textAlign: 'center' },

  totalCard:  { backgroundColor: colors.verde, borderRadius: 16, padding: 18, marginBottom: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...shadow },
  totalLabel: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '700', letterSpacing: 1 },
  totalPeriodo:{ fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  totalVal:   { fontSize: 26, fontWeight: '800', color: '#fff' },

  sectionTitle:{ fontSize: 11, fontWeight: '700', color: colors.textMuted, letterSpacing: 1, marginBottom: 10, textTransform: 'uppercase' },

  funcCard:   { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  funcTop:    { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar:     { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.verdeBg, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '800', color: colors.verde },
  funcNome:   { fontSize: 14, fontWeight: '700', color: colors.text },
  funcFunc:   { fontSize: 12, color: colors.textMuted },
  funcTotal:  { fontSize: 18, fontWeight: '800', color: colors.verde },
  funcStats:  { flexDirection: 'row', gap: 8 },
  fStat:      { flex: 1, alignItems: 'center', backgroundColor: colors.bg, borderRadius: 8, padding: 8 },
  fStatVal:   { fontSize: 18, fontWeight: '800' },
  fStatLabel: { fontSize: 10, color: colors.textMuted, marginTop: 1 },

  card:       { backgroundColor: colors.card, borderRadius: 14, padding: 4, marginBottom: 20, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  faltaRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  faltaRowBorder:{ borderBottomWidth: 1, borderColor: colors.bg },
  faltaPos:   { fontSize: 14, fontWeight: '800', color: colors.textMuted, width: 24 },
  faltaNome:  { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  faltaBadge: { backgroundColor: colors.vermelhoBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  faltaBadgeText:{ fontSize: 12, fontWeight: '700', color: colors.vermelho },

  empty:      { alignItems: 'center', paddingTop: 60 },
  emptyText:  { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 12 },
});
