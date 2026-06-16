# Agenda Telefônica

Aplicação web de gerenciamento de contatos desenvolvida como projeto acadêmico para a disciplina de Programação Orientada a Objetos — PUC Goiás.

Permite cadastrar, consultar, editar e excluir contatos, com persistência em banco de dados PostgreSQL e exportação do script SQL.

---

## Tecnologias utilizadas

| Camada | Tecnologia |
|--------|-----------|
| Front-end | React 19 + TypeScript + Vite |
| Estilização | Tailwind CSS + shadcn/ui |
| Back-end | Node.js 24 + Express 5 |
| Banco de dados | PostgreSQL |
| ORM | Drizzle ORM |
| Validação | Zod |
| Gerenciador de pacotes | pnpm (workspaces) |

---

## Funcionalidades

### CRUD completo
- **Cadastrar** contato (nome, telefone, e-mail obrigatórios)
- **Listar** todos os contatos em ordem alfabética, agrupados por letra
- **Buscar** contato por nome, telefone ou e-mail em tempo real
- **Exibir** detalhes completos do contato (com datas de cadastro e atualização)
- **Editar** nome, telefone e e-mail
- **Excluir** contato com confirmação

### Recursos adicionais
- Agrupamento alfabético na lista de contatos
- Copiar telefone/e-mail com um clique
- Estatísticas de contatos cadastrados e adicionados hoje
- Exportação do banco completo em formato `.sql`
- Tratamento de erros com mensagens em português
- Validação de formulários no front-end e no back-end

---

## Estrutura do banco de dados

```sql
CREATE TABLE contacts (
  id          SERIAL    PRIMARY KEY,
  nome        TEXT      NOT NULL,
  telefone    TEXT      NOT NULL,
  email       TEXT      NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

## Como executar (Replit — recomendado)

A forma mais simples de executar o projeto é pelo **Replit**, onde o ambiente já está configurado:

1. Abrir o projeto no Replit
2. Clicar em **Run**
3. Acessar a aplicação pela aba **Webview**

Nenhuma instalação adicional é necessária. O banco de dados PostgreSQL é provisionado automaticamente pelo Replit.

---

## Como executar localmente

### Pré-requisitos

- [Node.js 20+](https://nodejs.org/)
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
- [PostgreSQL 14+](https://www.postgresql.org/)

### 1. Clonar o repositório

```bash
git clone <url-do-repositorio>
cd agenda-telefonica
```

### 2. Instalar dependências

```bash
pnpm install
```

### 3. Criar o banco de dados

No PostgreSQL, crie um banco de dados vazio:

```sql
CREATE DATABASE agenda;
```

Execute o script de criação das tabelas:

```bash
psql -d agenda -f banco.sql
```

Ou dentro do psql:

```sql
\c agenda
\i banco.sql
```

### 4. Configurar variáveis de ambiente

Crie o arquivo `.env` na raiz do projeto:

```env
DATABASE_URL=postgresql://usuario:senha@localhost:5432/agenda
SESSION_SECRET=sua_chave_secreta_aqui
```

Substitua `usuario`, `senha` e `agenda` pelos dados do seu PostgreSQL.

### 5. Aplicar o schema via Drizzle (alternativa ao banco.sql)

```bash
pnpm --filter @workspace/db run push
```

### 6. Executar a aplicação

Iniciar o servidor de API:

```bash
pnpm --filter @workspace/api-server run dev
```

Iniciar o front-end (em outro terminal):

```bash
pnpm --filter @workspace/agenda run dev
```

A aplicação estará disponível em `http://localhost:5173`.

---

## Script SQL (banco.sql)

O arquivo `banco.sql` na raiz do projeto cria toda a estrutura do banco do zero:

- Remove a tabela anterior (se existir)
- Cria a tabela `contacts` com todos os campos
- Cria índices para buscas eficientes
- Inclui dados de exemplo (comentados)

**Para testar em banco vazio:**

```bash
# Criar banco vazio
psql -c "CREATE DATABASE agenda_teste;"

# Executar o script
psql -d agenda_teste -f banco.sql

# Verificar resultado
psql -d agenda_teste -c "SELECT * FROM contacts;"
```

O botão **Exportar .sql** na aplicação gera um arquivo com todos os contatos atuais, incluindo os comandos `INSERT` com os dados reais.

---

## Tratamento de exceções

| Situação | Tratamento |
|----------|-----------|
| Nome vazio | Erro de validação no formulário |
| Telefone vazio | Erro de validação no formulário |
| E-mail vazio ou inválido | Erro de validação no formulário |
| E-mail com formato inválido | Mensagem "E-mail inválido" |
| Contato não encontrado | Resposta HTTP 404 com mensagem |
| Erro de banco de dados | Mensagem de erro amigável para o usuário |
| Parâmetro de rota inválido | Resposta HTTP 400 com descrição |

---

## Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/contacts` | Listar contatos (parâmetro `?search=`) |
| `POST` | `/api/contacts` | Cadastrar novo contato |
| `GET` | `/api/contacts/:id` | Buscar contato por ID |
| `PATCH` | `/api/contacts/:id` | Atualizar contato |
| `DELETE` | `/api/contacts/:id` | Excluir contato |
| `GET` | `/api/contacts/stats` | Estatísticas (total e adicionados hoje) |
| `GET` | `/api/contacts/export` | Exportar banco em formato SQL |

---

## Testes realizados

### Teste de cadastro
- Preencher nome, telefone e e-mail → clicar em **Cadastrar**
- **Resultado esperado:** contato aparece na lista, mensagem "Contato cadastrado com sucesso"
- **Resultado obtido:** ✅ Funciona corretamente

### Teste de validação
- Tentar cadastrar com nome vazio → **Resultado:** mensagem de erro no campo
- Tentar cadastrar com telefone vazio → **Resultado:** mensagem de erro no campo
- Tentar cadastrar com e-mail inválido → **Resultado:** mensagem "E-mail inválido"
- **Resultado obtido:** ✅ Validação funciona em todos os casos

### Teste de busca
- Digitar nome parcial no campo de busca
- **Resultado esperado:** lista filtra em tempo real
- **Resultado obtido:** ✅ Busca funciona por nome, telefone e e-mail

### Teste de edição
- Selecionar contato → clicar em editar → alterar dados → **Salvar alterações**
- **Resultado esperado:** dados atualizados na lista e no painel de detalhes
- **Resultado obtido:** ✅ Edição funciona e exibe "Contato atualizado com sucesso"

### Teste de exclusão
- Selecionar contato → clicar em excluir → confirmar
- **Resultado esperado:** contato removido da lista, mensagem de confirmação
- **Resultado obtido:** ✅ Exclusão funciona, lista atualizada automaticamente

### Teste de persistência
- Cadastrar contato → fechar o navegador → reabrir a aplicação
- **Resultado esperado:** contato ainda presente na lista
- **Resultado obtido:** ✅ Dados persistem no PostgreSQL

### Teste do script SQL
- Criar banco vazio → executar `banco.sql` → verificar estrutura
- **Resultado esperado:** tabela criada corretamente sem erros
- **Resultado obtido:** ✅ Script executa sem erros em banco vazio

---

## Estrutura do projeto

```
/
├── artifacts/
│   ├── agenda/          # Front-end React + Vite
│   │   └── src/
│   │       ├── pages/   # Página principal (home.tsx)
│   │       └── components/  # ContactDetail, ContactForm
│   └── api-server/      # Back-end Express
│       └── src/
│           └── routes/  # contacts.ts — rotas da API
├── lib/
│   ├── db/              # Schema do banco (Drizzle ORM)
│   ├── api-spec/        # Especificação OpenAPI
│   ├── api-client-react/ # Hooks gerados automaticamente
│   └── api-zod/         # Schemas Zod gerados automaticamente
├── banco.sql            # Script SQL de criação do banco
└── README.md            # Esta documentação
```

---

## Autor

Desenvolvido como projeto acadêmico para PUC Goiás.
