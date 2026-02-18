import express from 'express';
import cors from 'cors';
import { getDb } from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

const STATUS_VALIDOS = [
  'Novo Lead',
  'Orçamento Enviado',
  'Negociação',
  'Fechado',
  'Executado',
  'Cancelado',
];

app.use(cors());
app.use(express.json());

function calcularTotal(numeroConvidados, valorPorPessoa) {
  const convidados = Number(numeroConvidados) || 0;
  const valor = Number(valorPorPessoa) || 0;
  return Number((convidados * valor).toFixed(2));
}

function validarFuncionario(payload) {
  const erros = [];
  const cpf = String(payload.cpf || '').replace(/\D/g, '');

  if (!payload.nome?.trim()) erros.push('Nome é obrigatório.');
  if (!cpf || cpf.length !== 11) erros.push('CPF obrigatório com 11 dígitos.');
  if (!payload.telefone?.trim()) erros.push('Telefone é obrigatório.');

  return { erros, cpf };
}

function validarEvento(payload) {
  const erros = [];
  const numeroConvidados = Number(payload.numero_convidados);
  const valorPorPessoa = Number(payload.valor_por_pessoa);

  if (!payload.tipo_evento?.trim()) erros.push('Tipo de evento é obrigatório.');
  if (!payload.contratante?.trim()) erros.push('Contratante é obrigatório.');
  if (!payload.data_hora) erros.push('Data e hora são obrigatórias.');
  if (Number.isNaN(numeroConvidados) || numeroConvidados < 0) {
    erros.push('Número de convidados deve ser número não negativo.');
  }
  if (Number.isNaN(valorPorPessoa) || valorPorPessoa < 0) {
    erros.push('Valor por pessoa deve ser número não negativo.');
  }
  if (payload.status && !STATUS_VALIDOS.includes(payload.status)) {
    erros.push('Status inválido.');
  }

  return { erros, numeroConvidados, valorPorPessoa };
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// CRUD Funcionários
app.get('/funcionarios', async (req, res) => {
  const db = await getDb();
  const q = String(req.query.q || '').trim();

  if (!q) {
    const rows = await db.all('SELECT * FROM funcionarios ORDER BY id DESC');
    return res.json(rows);
  }

  const termo = `%${q}%`;
  const rows = await db.all(
    `SELECT * FROM funcionarios
     WHERE nome LIKE ? OR bairro LIKE ? OR telefone LIKE ?
     ORDER BY id DESC`,
    [termo, termo, termo],
  );
  return res.json(rows);
});

app.post('/funcionarios', async (req, res) => {
  const db = await getDb();
  const { erros, cpf } = validarFuncionario(req.body);
  if (erros.length) return res.status(400).json({ erros });

  try {
    const result = await db.run(
      `INSERT INTO funcionarios (nome, bairro, rg, cpf, telefone)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.body.nome.trim(),
        req.body.bairro?.trim() || '',
        req.body.rg?.trim() || '',
        cpf,
        req.body.telefone.trim(),
      ],
    );

    const created = await db.get('SELECT * FROM funcionarios WHERE id = ?', [result.lastID]);
    return res.status(201).json(created);
  } catch (error) {
    if (String(error.message).includes('UNIQUE constraint failed')) {
      return res.status(409).json({ erro: 'CPF já cadastrado.' });
    }
    return res.status(500).json({ erro: 'Erro ao criar funcionário.' });
  }
});

app.put('/funcionarios/:id', async (req, res) => {
  const db = await getDb();
  const { erros, cpf } = validarFuncionario(req.body);
  if (erros.length) return res.status(400).json({ erros });

  try {
    const result = await db.run(
      `UPDATE funcionarios
       SET nome = ?, bairro = ?, rg = ?, cpf = ?, telefone = ?
       WHERE id = ?`,
      [
        req.body.nome.trim(),
        req.body.bairro?.trim() || '',
        req.body.rg?.trim() || '',
        cpf,
        req.body.telefone.trim(),
        req.params.id,
      ],
    );

    if (!result.changes) return res.status(404).json({ erro: 'Funcionário não encontrado.' });
    const updated = await db.get('SELECT * FROM funcionarios WHERE id = ?', [req.params.id]);
    return res.json(updated);
  } catch (error) {
    if (String(error.message).includes('UNIQUE constraint failed')) {
      return res.status(409).json({ erro: 'CPF já cadastrado.' });
    }
    return res.status(500).json({ erro: 'Erro ao atualizar funcionário.' });
  }
});

app.delete('/funcionarios/:id', async (req, res) => {
  const db = await getDb();
  const result = await db.run('DELETE FROM funcionarios WHERE id = ?', [req.params.id]);
  if (!result.changes) return res.status(404).json({ erro: 'Funcionário não encontrado.' });
  return res.status(204).send();
});

// CRUD Eventos
app.get('/eventos', async (req, res) => {
  const db = await getDb();
  const q = String(req.query.q || '').trim();
  const status = String(req.query.status || '').trim();

  const params = [];
  let where = 'WHERE 1=1';

  if (q) {
    where += ' AND (contratante LIKE ? OR telefone_contratante LIKE ? OR tipo_evento LIKE ? OR data_hora LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }

  if (status) {
    where += ' AND status = ?';
    params.push(status);
  }

  const rows = await db.all(
    `SELECT * FROM eventos ${where} ORDER BY datetime(data_hora) ASC`,
    params,
  );
  return res.json(rows);
});

app.get('/eventos/:id', async (req, res) => {
  const db = await getDb();
  const row = await db.get('SELECT * FROM eventos WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ erro: 'Evento não encontrado.' });
  return res.json(row);
});

app.post('/eventos', async (req, res) => {
  const db = await getDb();
  const { erros, numeroConvidados, valorPorPessoa } = validarEvento(req.body);
  if (erros.length) return res.status(400).json({ erros });

  const total = calcularTotal(numeroConvidados, valorPorPessoa);

  const result = await db.run(
    `INSERT INTO eventos (
      tipo_evento, contratante, telefone_contratante, data_hora, endereco,
      numero_convidados, valor_por_pessoa, total_receber, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.body.tipo_evento.trim(),
      req.body.contratante.trim(),
      req.body.telefone_contratante?.trim() || '',
      req.body.data_hora,
      req.body.endereco?.trim() || '',
      numeroConvidados,
      valorPorPessoa,
      total,
      req.body.status || 'Novo Lead',
    ],
  );

  const created = await db.get('SELECT * FROM eventos WHERE id = ?', [result.lastID]);
  return res.status(201).json(created);
});

app.put('/eventos/:id', async (req, res) => {
  const db = await getDb();
  const { erros, numeroConvidados, valorPorPessoa } = validarEvento(req.body);
  if (erros.length) return res.status(400).json({ erros });

  const total = calcularTotal(numeroConvidados, valorPorPessoa);

  const result = await db.run(
    `UPDATE eventos SET
      tipo_evento = ?,
      contratante = ?,
      telefone_contratante = ?,
      data_hora = ?,
      endereco = ?,
      numero_convidados = ?,
      valor_por_pessoa = ?,
      total_receber = ?,
      status = ?
    WHERE id = ?`,
    [
      req.body.tipo_evento.trim(),
      req.body.contratante.trim(),
      req.body.telefone_contratante?.trim() || '',
      req.body.data_hora,
      req.body.endereco?.trim() || '',
      numeroConvidados,
      valorPorPessoa,
      total,
      req.body.status || 'Novo Lead',
      req.params.id,
    ],
  );

  if (!result.changes) return res.status(404).json({ erro: 'Evento não encontrado.' });
  const updated = await db.get('SELECT * FROM eventos WHERE id = ?', [req.params.id]);
  return res.json(updated);
});

app.patch('/eventos/:id/status', async (req, res) => {
  const db = await getDb();
  const status = String(req.body.status || '');

  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  const result = await db.run('UPDATE eventos SET status = ? WHERE id = ?', [status, req.params.id]);
  if (!result.changes) return res.status(404).json({ erro: 'Evento não encontrado.' });
  const updated = await db.get('SELECT * FROM eventos WHERE id = ?', [req.params.id]);
  return res.json(updated);
});

app.delete('/eventos/:id', async (req, res) => {
  const db = await getDb();
  const result = await db.run('DELETE FROM eventos WHERE id = ?', [req.params.id]);
  if (!result.changes) return res.status(404).json({ erro: 'Evento não encontrado.' });
  return res.status(204).send();
});

// Vínculo N:N entre eventos e funcionários
app.get('/eventos/:id/funcionarios', async (req, res) => {
  const db = await getDb();
  const rows = await db.all(
    `SELECT f.*
     FROM eventos_funcionarios ef
     JOIN funcionarios f ON f.id = ef.funcionario_id
     WHERE ef.evento_id = ?
     ORDER BY f.nome ASC`,
    [req.params.id],
  );
  return res.json(rows);
});

app.post('/eventos/:id/funcionarios', async (req, res) => {
  const db = await getDb();
  const funcionarioId = Number(req.body.funcionario_id);

  if (!funcionarioId) {
    return res.status(400).json({ erro: 'funcionario_id é obrigatório.' });
  }

  try {
    await db.run(
      'INSERT INTO eventos_funcionarios (evento_id, funcionario_id) VALUES (?, ?)',
      [req.params.id, funcionarioId],
    );
    return res.status(201).json({ mensagem: 'Funcionário vinculado com sucesso.' });
  } catch (error) {
    if (String(error.message).includes('UNIQUE constraint failed')) {
      return res.status(409).json({ erro: 'Funcionário já está vinculado ao evento.' });
    }
    return res.status(500).json({ erro: 'Erro ao vincular funcionário.' });
  }
});

app.delete('/eventos/:id/funcionarios/:funcionarioId', async (req, res) => {
  const db = await getDb();
  const result = await db.run(
    'DELETE FROM eventos_funcionarios WHERE evento_id = ? AND funcionario_id = ?',
    [req.params.id, req.params.funcionarioId],
  );

  if (!result.changes) {
    return res.status(404).json({ erro: 'Vínculo não encontrado.' });
  }

  return res.status(204).send();
});

app.listen(PORT, () => {
  // Log simples para facilitar diagnóstico local.
  console.log(`Servidor CRM Buffet rodando em http://localhost:${PORT}`);
});
