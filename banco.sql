-- ============================================================
--  Agenda Telefônica — Script de criação do banco de dados
--  Projeto: PUC Goiás — Programação Orientada a Objetos
--  Banco de dados: PostgreSQL
--  Versão: 2.0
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
--  Qualquer execução anterior é apagada antes de recriar.
-- ============================================================


-- ============================================================
--  1. LIMPEZA (remove estrutura anterior se existir)
-- ============================================================

DROP TABLE IF EXISTS contacts;


-- ============================================================
--  2. CRIAÇÃO DA TABELA PRINCIPAL
-- ============================================================

CREATE TABLE contacts (
  id          SERIAL        PRIMARY KEY,            -- Chave primária autoincrementada
  nome        TEXT          NOT NULL,               -- Nome completo do contato (obrigatório)
  telefone    TEXT          NOT NULL,               -- Número de telefone (obrigatório)
  email       TEXT          NOT NULL,               -- E-mail do contato (obrigatório)
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(), -- Data/hora de cadastro (automático)
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()  -- Data/hora da última edição (automático)
);


-- ============================================================
--  3. ÍNDICES — Aceleram buscas e consultas frequentes
-- ============================================================

-- Busca por nome (parcial, usada na barra de pesquisa)
CREATE INDEX idx_contacts_nome ON contacts (nome);

-- Verificação de e-mail duplicado (usado antes de inserir/editar)
CREATE INDEX idx_contacts_email ON contacts (email);

-- Verificação de telefone duplicado (usado antes de inserir/editar)
CREATE INDEX idx_contacts_telefone ON contacts (telefone);

-- Ordenação por data de cadastro (mais recentes primeiro)
CREATE INDEX idx_contacts_created ON contacts (created_at DESC);


-- ============================================================
--  4. COMENTÁRIOS DE DOCUMENTAÇÃO
-- ============================================================

COMMENT ON TABLE contacts IS
  'Tabela principal da Agenda Telefônica. Armazena contatos com nome, telefone, e-mail e timestamps de auditoria.';

COMMENT ON COLUMN contacts.id         IS 'Identificador único gerado automaticamente pelo banco.';
COMMENT ON COLUMN contacts.nome       IS 'Nome completo do contato. Obrigatório.';
COMMENT ON COLUMN contacts.telefone   IS 'Número de telefone. Unicidade verificada pela aplicação antes de inserir/editar.';
COMMENT ON COLUMN contacts.email      IS 'Endereço de e-mail. Unicidade verificada pela aplicação antes de inserir/editar.';
COMMENT ON COLUMN contacts.created_at IS 'Data e hora em que o contato foi cadastrado. Preenchido automaticamente.';
COMMENT ON COLUMN contacts.updated_at IS 'Data e hora da última edição. Atualizado automaticamente pelo ORM.';


-- ============================================================
--  5. DADOS DE EXEMPLO (descomente para popular o banco)
-- ============================================================

-- INSERT INTO contacts (nome, telefone, email) VALUES
--   ('Ana Paula Ferreira',    '(62) 99821-3045', 'ana.paula@email.com'),
--   ('Carlos Eduardo Souza',  '(11) 98765-4321', 'carlos.souza@email.com'),
--   ('Fernanda Lima',         '(21) 97654-3210', 'fernanda.lima@email.com'),
--   ('João Pedro Alves',      '(85) 99123-7654', 'joao.pedro@email.com'),
--   ('Maria Oliveira',        '(31) 98877-6655', 'maria.oliveira@email.com');


-- ============================================================
--  6. VERIFICAÇÃO FINAL
-- ============================================================

SELECT 'Tabela criada com sucesso.' AS status;
SELECT COUNT(*) AS total_contatos FROM contacts;

-- Para verificar a estrutura completa da tabela, execute:
-- \d contacts


-- ============================================================
--  NOTAS TÉCNICAS
--  - Duplicatas de e-mail e telefone são prevenidas pela API
--    via HTTP 409 Conflict antes de qualquer INSERT ou UPDATE,
--    retornando o nome do contato conflitante na mensagem de erro.
--  - Não foram adicionadas constraints UNIQUE no banco para
--    permitir mensagens de erro personalizadas em português.
--  - O campo updated_at é atualizado pelo Drizzle ORM via
--    $onUpdate(() => new Date()) no schema da aplicação.
--  - TIMESTAMPTZ armazena fuso horário junto com data/hora,
--    substituindo o TIMESTAMP simples da versão 1.0.
-- ============================================================
