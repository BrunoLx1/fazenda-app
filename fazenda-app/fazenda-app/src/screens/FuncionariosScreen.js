import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  FlatList, SafeAreaView, TextInput, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../components/theme';
import { listarFuncionarios, excluirFuncionario, atualizarFuncionario } from '../database/db';

export default function FuncionariosScreen({ navigation }) {
  const [funcionarios, setFuncionarios] = useState([]);
  const [busca, setBusca] = useState('');
  const [mostrarInativos, setMostrarInativos] = useState(false);

  const carregar = async () => {
    const lista = await listarFuncionarios(false);
    setFuncionarios(lista);
  };

  useFocusEffect(useCallback(() => { carregar(); }, []));

  const filtrados = funcionarios.filter(f => {
    const ativo = mostrarInativos ? true : f.ativo === 1;
    const nome  = (f.nome + ' ' + (f.apelido || '')).toLowerCase().includes(busca.toLowerCase());
    return ativo && nome;
  });

  const ativos   = filtrados.filter(f => f.ativo === 1);
  const inativos = filtrados.filter(f => f.ativo === 0);

  const confirmarExclusao = (func) => {
    Alert.alert(
      'Excluir funcionário',
      `Deseja excluir ${func.nome}? Todos os lançamentos serão mantidos.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: async () => {
            await excluirFuncionario(func.id);
            carregar();
          }
        },
      ]
    );
  };

  const toggleAtivo = async (func) => {
    const novo = func.ativo === 1 ? 0 : 1;
    await atualizarFuncionario(func.id, { ...func, ativo: novo });
    carregar();
  };

  const renderCard = ({ item: f }) => (
    <View style={s.card}>
      <TouchableOpacity
        style={s.cardTop}
        onPress={() => navigation.navigate('Cadastro', { funcionario: f })}
        activeOpacity={0.8}
      >
        <View style={s.avatar}>
          <Text style={s.avatarText}>{f.nome[0].toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.nome}>{f.nome}</Text>
          {f.apelido ? <Text style={s.apelido}>"{f.apelido}"</Text> : null}
          <Text style={s.func}>{f.funcao || 'Sem função'}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <View style={[s.badge, f.ativo ? s.badgeAtivo : s.badgeInativo]}>
            <Text style={[s.badgeText, { color: f.ativo ? colors.verde : colors.cinza }]}>
              {f.ativo ? 'Ativo' : 'Inativo'}
            </Text>
          </View>
          <Text style={s.diaria}>R$ {Number(f.valor_diaria).toFixed(2)}</Text>
          <Text style={s.diariaLabel}>por dia</Text>
        </View>
      </TouchableOpacity>

      {f.chave_pix ? (
        <View style={s.pixRow}>
          <Ionicons name="logo-bitcoin" size={14} color={colors.verde} />
          <Text style={s.pixText}>{f.tipo_chave_pix}: {f.chave_pix}</Text>
        </View>
      ) : null}

      <View style={s.acoes}>
        <TouchableOpacity style={s.acao} onPress={() => navigation.navigate('Cadastro', { funcionario: f })}>
          <Ionicons name="pencil" size={16} color={colors.azul} />
          <Text style={[s.acaoText, { color: colors.azul }]}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.acao} onPress={() => toggleAtivo(f)}>
          <Ionicons name={f.ativo ? 'pause-circle' : 'play-circle'} size={16} color={colors.cinza} />
          <Text style={[s.acaoText, { color: colors.cinza }]}>{f.ativo ? 'Desativar' : 'Ativar'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.acao} onPress={() => confirmarExclusao(f)}>
          <Ionicons name="trash" size={16} color={colors.vermelho} />
          <Text style={[s.acaoText, { color: colors.vermelho }]}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>Funcionários</Text>
        <Text style={s.sub}>{ativos.length} ativos</Text>
      </View>

      {/* Busca */}
      <View style={s.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          style={s.searchInput}
          placeholder="Buscar funcionário..."
          placeholderTextColor={colors.textMuted}
          value={busca}
          onChangeText={setBusca}
        />
        {busca ? (
          <TouchableOpacity onPress={() => setBusca('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Toggle inativos */}
      <TouchableOpacity style={s.toggleRow} onPress={() => setMostrarInativos(v => !v)}>
        <Ionicons name={mostrarInativos ? 'eye' : 'eye-off'} size={16} color={colors.textMuted} />
        <Text style={s.toggleText}>{mostrarInativos ? 'Ocultar inativos' : 'Mostrar inativos'}</Text>
      </TouchableOpacity>

      <FlatList
        data={[...ativos, ...inativos]}
        keyExtractor={item => String(item.id)}
        renderItem={renderCard}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={{ fontSize: 40 }}>👷</Text>
            <Text style={s.emptyText}>Nenhum funcionário cadastrado</Text>
            <Text style={s.emptySub}>Toque no + para adicionar</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={s.fab}
        onPress={() => navigation.navigate('Cadastro', { funcionario: null })}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title:  { fontSize: 24, fontWeight: '800', color: colors.text },
  sub:    { fontSize: 13, color: colors.textMuted, marginTop: 2 },

  searchWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, margin: 16, marginTop: 8, marginBottom: 4, borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  searchInput: { flex: 1, fontSize: 14, color: colors.text },

  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingBottom: 8 },
  toggleText:{ fontSize: 12, color: colors.textMuted },

  card:    { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1.5, borderColor: colors.border, ...shadow },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  avatar:  { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.verdeBg, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800', color: colors.verde },
  nome:    { fontSize: 15, fontWeight: '700', color: colors.text },
  apelido: { fontSize: 12, color: colors.textMuted, fontStyle: 'italic' },
  func:    { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  diaria:  { fontSize: 16, fontWeight: '800', color: colors.verde },
  diariaLabel: { fontSize: 10, color: colors.textMuted },

  badge:       { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20, marginBottom: 4 },
  badgeAtivo:  { backgroundColor: colors.verdeBg },
  badgeInativo:{ backgroundColor: colors.cinzaBg },
  badgeText:   { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },

  pixRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10, paddingHorizontal: 4 },
  pixText:{ fontSize: 12, color: colors.textMuted },

  acoes:   { flexDirection: 'row', gap: 8, borderTopWidth: 1, borderColor: colors.bg, paddingTop: 10 },
  acao:    { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 6, backgroundColor: colors.bg, borderRadius: 8 },
  acaoText:{ fontSize: 12, fontWeight: '600' },

  empty:     { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 16 },
  emptySub:  { fontSize: 13, color: colors.textMuted, marginTop: 4 },

  fab: { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 18, backgroundColor: colors.verde, alignItems: 'center', justifyContent: 'center', elevation: 8 },
});
