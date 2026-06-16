-- ============================================================
--  Agenda Telefônica — Script de criação do banco de dados
--  Projeto: PUC Goiás — Programação Orientada a Objetos
--  Banco de dados: PostgreSQL
--  Versão: 1.0
-- ============================================================
--
--  INSTRUÇÕES:
--  1. Criar um banco de dados vazio no PostgreSQL:
--       CREATE DATABASE agenda;
--  2. Conectar ao banco criado:
--       \c agenda
--  3. Executar este script:
--       \i banco.sql
--
--  O script cria tudo do zero e pode ser executado em banco vazio.
-- ============================================================


-- Apagar tabela se existir (útil para recriar do zero)
DROP TABLE IF EXISTS contacts;

-- Criar tabela principal de contatos
CREATE TABLE contacts (
  id          SERIAL        PRIMARY KEY,
  nome        TEXT          NOT NULL,
  telefone    TEXT          NOT NULL,
  email       TEXT          NOT NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- Índices para buscas eficientes
CREATE INDEX idx_contacts_nome     ON contacts (nome);
CREATE INDEX idx_contacts_email    ON contacts (email);
CREATE INDEX idx_contacts_created  ON contacts (created_at DESC);

-- ============================================================
--  Dados de exemplo para teste
--  Descomente as linhas abaixo para popular o banco
-- ============================================================

-- INSERT INTO contacts (nome, telefone, email) VALUES
--   ('Ana Paula Ferreira',    '(62) 99821-3045', 'ana.paula@email.com'),
--   ('Carlos Eduardo Souza',  '(11) 98765-4321', 'carlos.souza@email.com'),
--   ('Fernanda Lima',         '(21) 97654-3210', 'fernanda.lima@email.com'),
--   ('João Pedro Alves',      '(85) 99123-7654', 'joao.pedro@email.com'),
--   ('Maria Oliveira',        '(31) 98877-6655', 'maria.oliveira@email.com');

-- ============================================================
--  Verificação
-- ============================================================
SELECT 'Banco de dados criado com sucesso.' AS status;
SELECT COUNT(*) AS total_contatos FROM contacts;
