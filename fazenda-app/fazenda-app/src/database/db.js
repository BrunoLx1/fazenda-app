import * as SQLite from 'expo-sqlite';

let db = null;

export async function getDB() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('fazenda.db');
    await initDB(db);
  }
  return db;
}

async function initDB(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS funcionarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      apelido TEXT,
      funcao TEXT,
      valor_diaria REAL NOT NULL DEFAULT 0,
      chave_pix TEXT,
      tipo_chave_pix TEXT DEFAULT 'CPF',
      telefone TEXT,
      observacao TEXT,
      ativo INTEGER NOT NULL DEFAULT 1,
      criado_em TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS lancamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL,
      funcionario_id INTEGER NOT NULL,
      situacao TEXT NOT NULL DEFAULT 'P',
      valor_base REAL NOT NULL DEFAULT 0,
      valor_extra REAL NOT NULL DEFAULT 0,
      valor_final REAL NOT NULL DEFAULT 0,
      observacao TEXT,
      criado_em TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (funcionario_id) REFERENCES funcionarios(id)
    );

    CREATE TABLE IF NOT EXISTS fechamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data_inicio TEXT NOT NULL,
      data_fim TEXT NOT NULL,
      funcionario_id INTEGER NOT NULL,
      dias_trabalhados INTEGER DEFAULT 0,
      faltas INTEGER DEFAULT 0,
      meias_diarias INTEGER DEFAULT 0,
      extras INTEGER DEFAULT 0,
      total_pagar REAL DEFAULT 0,
      pago INTEGER DEFAULT 0,
      data_pagamento TEXT,
      criado_em TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (funcionario_id) REFERENCES funcionarios(id)
    );
  `);
}

// ─── FUNCIONÁRIOS ────────────────────────────────────────────────

export async function listarFuncionarios(apenasAtivos = false) {
  const db = await getDB();
  const where = apenasAtivos ? 'WHERE ativo = 1' : '';
  return await db.getAllAsync(
    `SELECT * FROM funcionarios ${where} ORDER BY nome ASC`
  );
}

export async function buscarFuncionario(id) {
  const db = await getDB();
  return await db.getFirstAsync(
    'SELECT * FROM funcionarios WHERE id = ?', [id]
  );
}

export async function criarFuncionario(dados) {
  const db = await getDB();
  const result = await db.runAsync(
    `INSERT INTO funcionarios
      (nome, apelido, funcao, valor_diaria, chave_pix, tipo_chave_pix, telefone, observacao, ativo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      dados.nome,
      dados.apelido || '',
      dados.funcao || '',
      dados.valor_diaria || 0,
      dados.chave_pix || '',
      dados.tipo_chave_pix || 'CPF',
      dados.telefone || '',
      dados.observacao || '',
      dados.ativo !== undefined ? dados.ativo : 1,
    ]
  );
  return result.lastInsertRowId;
}

export async function atualizarFuncionario(id, dados) {
  const db = await getDB();
  await db.runAsync(
    `UPDATE funcionarios SET
      nome = ?, apelido = ?, funcao = ?, valor_diaria = ?,
      chave_pix = ?, tipo_chave_pix = ?, telefone = ?, observacao = ?, ativo = ?
     WHERE id = ?`,
    [
      dados.nome,
      dados.apelido || '',
      dados.funcao || '',
      dados.valor_diaria || 0,
      dados.chave_pix || '',
      dados.tipo_chave_pix || 'CPF',
      dados.telefone || '',
      dados.observacao || '',
      dados.ativo !== undefined ? dados.ativo : 1,
      id,
    ]
  );
}

export async function excluirFuncionario(id) {
  const db = await getDB();
  await db.runAsync('DELETE FROM funcionarios WHERE id = ?', [id]);
}

// ─── LANÇAMENTOS ─────────────────────────────────────────────────

export async function listarLancamentosDodia(data) {
  const db = await getDB();
  return await db.getAllAsync(
    `SELECT l.*, f.nome, f.funcao, f.valor_diaria, f.apelido
     FROM lancamentos l
     JOIN funcionarios f ON f.id = l.funcionario_id
     WHERE l.data = ?
     ORDER BY f.nome ASC`,
    [data]
  );
}

export async function buscarLancamento(data, funcionarioId) {
  const db = await getDB();
  return await db.getFirstAsync(
    'SELECT * FROM lancamentos WHERE data = ? AND funcionario_id = ?',
    [data, funcionarioId]
  );
}

export async function salvarLancamento(dados) {
  const db = await getDB();
  const existente = await buscarLancamento(dados.data, dados.funcionario_id);

  const valorFinal = calcularValor(dados.situacao, dados.valor_base, dados.valor_extra || 0);

  if (existente) {
    await db.runAsync(
      `UPDATE lancamentos SET
        situacao = ?, valor_base = ?, valor_extra = ?, valor_final = ?, observacao = ?
       WHERE data = ? AND funcionario_id = ?`,
      [
        dados.situacao,
        dados.valor_base,
        dados.valor_extra || 0,
        valorFinal,
        dados.observacao || '',
        dados.data,
        dados.funcionario_id,
      ]
    );
    return existente.id;
  } else {
    const result = await db.runAsync(
      `INSERT INTO lancamentos
        (data, funcionario_id, situacao, valor_base, valor_extra, valor_final, observacao)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.data,
        dados.funcionario_id,
        dados.situacao,
        dados.valor_base,
        dados.valor_extra || 0,
        valorFinal,
        dados.observacao || '',
      ]
    );
    return result.lastInsertRowId;
  }
}

export async function excluirLancamento(id) {
  const db = await getDB();
  await db.runAsync('DELETE FROM lancamentos WHERE id = ?', [id]);
}

export function calcularValor(situacao, valorBase, valorExtra = 0) {
  let valor = 0;
  if (situacao === 'P') valor = valorBase;
  else if (situacao === 'F') valor = 0;
  else if (situacao === 'M') valor = valorBase * 0.5;
  else if (situacao === 'E') valor = valorBase;
  return valor + (valorExtra || 0);
}

// ─── FECHAMENTO ──────────────────────────────────────────────────

export async function calcularFechamento(dataInicio, dataFim, funcionarioId = null) {
  const db = await getDB();

  let query = `
    SELECT
      f.id as funcionario_id,
      f.nome,
      f.funcao,
      f.chave_pix,
      f.tipo_chave_pix,
      COUNT(CASE WHEN l.situacao IN ('P','E') THEN 1 END) as dias_trabalhados,
      COUNT(CASE WHEN l.situacao = 'F' THEN 1 END) as faltas,
      COUNT(CASE WHEN l.situacao = 'M' THEN 1 END) as meias_diarias,
      COUNT(CASE WHEN l.situacao = 'E' THEN 1 END) as extras,
      COALESCE(SUM(l.valor_final), 0) as total_pagar
    FROM funcionarios f
    LEFT JOIN lancamentos l ON l.funcionario_id = f.id
      AND l.data BETWEEN ? AND ?
    WHERE f.ativo = 1
  `;
  const params = [dataInicio, dataFim];

  if (funcionarioId) {
    query += ' AND f.id = ?';
    params.push(funcionarioId);
  }

  query += ' GROUP BY f.id ORDER BY f.nome ASC';

  return await db.getAllAsync(query, params);
}

// ─── RELATÓRIOS ──────────────────────────────────────────────────

export async function resumoMes(ano, mes) {
  const db = await getDB();
  const inicio = `${ano}-${String(mes).padStart(2,'0')}-01`;
  const fim = `${ano}-${String(mes).padStart(2,'0')}-31`;

  return await db.getAllAsync(
    `SELECT
       f.nome, f.funcao,
       COUNT(CASE WHEN l.situacao IN ('P','E') THEN 1 END) as presencas,
       COUNT(CASE WHEN l.situacao = 'F' THEN 1 END) as faltas,
       COALESCE(SUM(l.valor_final), 0) as total
     FROM funcionarios f
     LEFT JOIN lancamentos l ON l.funcionario_id = f.id AND l.data BETWEEN ? AND ?
     WHERE f.ativo = 1
     GROUP BY f.id
     ORDER BY f.nome ASC`,
    [inicio, fim]
  );
}

export async function totalFolhaMes(ano, mes) {
  const db = await getDB();
  const inicio = `${ano}-${String(mes).padStart(2,'0')}-01`;
  const fim = `${ano}-${String(mes).padStart(2,'0')}-31`;
  const row = await db.getFirstAsync(
    `SELECT COALESCE(SUM(valor_final), 0) as total FROM lancamentos WHERE data BETWEEN ? AND ?`,
    [inicio, fim]
  );
  return row?.total || 0;
}

export async function maisfaltas(ano, mes) {
  const db = await getDB();
  const inicio = `${ano}-${String(mes).padStart(2,'0')}-01`;
  const fim = `${ano}-${String(mes).padStart(2,'0')}-31`;
  return await db.getAllAsync(
    `SELECT f.nome,
       COUNT(CASE WHEN l.situacao = 'F' THEN 1 END) as faltas
     FROM funcionarios f
     JOIN lancamentos l ON l.funcionario_id = f.id AND l.data BETWEEN ? AND ?
     WHERE f.ativo = 1
     GROUP BY f.id
     HAVING faltas > 0
     ORDER BY faltas DESC
     LIMIT 5`,
    [inicio, fim]
  );
}
