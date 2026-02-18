import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '..', 'buffet.db');

// Abre conexão única com SQLite para toda aplicação.
export async function getDb() {
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  await db.exec('PRAGMA foreign_keys = ON;');

  // Script de criação das tabelas obrigatórias do domínio.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS funcionarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      bairro TEXT,
      rg TEXT,
      cpf TEXT NOT NULL UNIQUE,
      telefone TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS eventos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo_evento TEXT NOT NULL,
      contratante TEXT NOT NULL,
      telefone_contratante TEXT,
      data_hora TEXT NOT NULL,
      endereco TEXT,
      numero_convidados INTEGER NOT NULL DEFAULT 0,
      valor_por_pessoa REAL NOT NULL DEFAULT 0,
      total_receber REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Novo Lead',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS eventos_funcionarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      evento_id INTEGER NOT NULL,
      funcionario_id INTEGER NOT NULL,
      UNIQUE(evento_id, funcionario_id),
      FOREIGN KEY(evento_id) REFERENCES eventos(id) ON DELETE CASCADE,
      FOREIGN KEY(funcionario_id) REFERENCES funcionarios(id) ON DELETE CASCADE
    );
  `);

  return db;
}
