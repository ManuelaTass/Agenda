# Documentação Técnica — Agenda Telefônica
**Projeto:** PUC Goiás — Programação Orientada a Objetos  
**Tecnologias:** Node.js, TypeScript, React, PostgreSQL, Drizzle ORM, Express  

---

## Sumário

1. [Visão Geral do Sistema](#1-visão-geral-do-sistema)  
2. [Estrutura do Projeto](#2-estrutura-do-projeto)  
3. [Banco de Dados](#3-banco-de-dados)  
4. [API REST — Servidor](#4-api-rest--servidor)  
5. [Frontend — Interface Web](#5-frontend--interface-web)  
6. [Tratamento de Exceções](#6-tratamento-de-exceções)  
7. [Detecção de Duplicatas](#7-detecção-de-duplicatas)  
8. [Exportação SQL](#8-exportação-sql)  
9. [Fluxo Completo de uma Operação](#9-fluxo-completo-de-uma-operação)  
10. [Tecnologias Utilizadas](#10-tecnologias-utilizadas)  

---

## 1. Visão Geral do Sistema

A **Agenda Telefônica** é uma aplicação web full-stack para gerenciar contatos pessoais. O sistema permite:

- **Cadastrar** contatos com nome, telefone e e-mail
- **Listar** todos os contatos em ordem alfabética com agrupamento por letra
- **Buscar** contatos em tempo real pelo nome
- **Editar** dados de um contato existente
- **Excluir** contatos com confirmação
- **Detectar duplicatas** por e-mail ou telefone (impedindo cadastros repetidos)
- **Exportar** o banco de dados em formato `.sql`
- **Visualizar** datas de cadastro e última atualização de cada contato

A aplicação segue a arquitetura **cliente-servidor**:
- O **backend** (servidor Express) gerencia o banco de dados e expõe uma API REST.
- O **frontend** (React + Vite) consome a API e renderiza a interface.

---

## 2. Estrutura do Projeto

O projeto é organizado como um **monorepo pnpm**, onde cada pacote tem responsabilidade única:

```
/
├── artifacts/
│   ├── agenda/          # Frontend React (interface do usuário)
│   └── api-server/      # Backend Express (servidor da API)
│
├── lib/
│   ├── db/              # Schema do banco de dados (Drizzle ORM)
│   ├── api-spec/        # Contrato da API (OpenAPI YAML)
│   ├── api-client-react/# Hooks React gerados automaticamente (Orval)
│   └── api-zod/         # Schemas de validação Zod gerados (Orval)
│
├── banco.sql            # Script SQL para recriar o banco do zero
├── DOCUMENTACAO.md      # Este documento
└── README.md            # Instruções de instalação e uso
```

**Por que monorepo?**  
Permite compartilhar código entre frontend e backend (ex: tipos TypeScript, schemas de validação) sem duplicação, garantindo consistência automática.

---

## 3. Banco de Dados

### 3.1 Schema (Drizzle ORM)

**Arquivo:** `lib/db/src/schema/contacts.ts`

O Drizzle ORM define a estrutura da tabela em TypeScript, e a ferramenta `drizzle-kit` gera as migrações SQL automaticamente.

```typescript
export const contactsTable = pgTable("contacts", {
  id:        serial("id").primaryKey(),
  nome:      text("nome").notNull(),
  telefone:  text("telefone").notNull(),
  email:     text("email").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
             .$onUpdate(() => new Date()),
});
```

### 3.2 Campos da Tabela

| Campo        | Tipo SQL    | Descrição                                               |
|--------------|-------------|--------------------------------------------------------|
| `id`         | SERIAL PK   | Identificador único, autoincrementado pelo PostgreSQL  |
| `nome`       | TEXT        | Nome completo do contato (obrigatório)                 |
| `telefone`   | TEXT        | Número de telefone (obrigatório)                       |
| `email`      | TEXT        | Endereço de e-mail (obrigatório)                       |
| `created_at` | TIMESTAMPTZ | Data/hora de cadastro, preenchida automaticamente      |
| `updated_at` | TIMESTAMPTZ | Data/hora da última edição, atualizada automaticamente |

### 3.3 Índices

Os índices aceleram as consultas mais frequentes:

```sql
CREATE INDEX idx_contacts_nome     ON contacts (nome);      -- Buscas por nome
CREATE INDEX idx_contacts_email    ON contacts (email);     -- Verificação de duplicata de e-mail
CREATE INDEX idx_contacts_telefone ON contacts (telefone);  -- Verificação de duplicata de telefone
CREATE INDEX idx_contacts_created  ON contacts (created_at DESC); -- Ordenação cronológica
```

### 3.4 `$onUpdate` — Atualização Automática de Data

O campo `updatedAt` usa `$onUpdate(() => new Date())`. Isso instrui o Drizzle ORM a **inserir automaticamente a data atual** sempre que um `UPDATE` for executado naquele registro, sem que o desenvolvedor precise lembrar de passar o valor manualmente.

---

## 4. API REST — Servidor

**Arquivo principal:** `artifacts/api-server/src/routes/contacts.ts`

Todos os endpoints seguem o padrão REST e usam o prefixo `/api/contacts`.

### 4.1 Listar Contatos

```
GET /api/contacts?search=termo
```

Retorna todos os contatos. Se o parâmetro `search` for informado, filtra pelo nome usando `ILIKE` (busca parcial, sem distinção de maiúsculas).

**Código-chave:**
```typescript
const contacts = await db
  .select()
  .from(contactsTable)
  .where(search ? ilike(contactsTable.nome, `%${search}%`) : undefined)
  .orderBy(contactsTable.nome);
```

**Resposta:** `200 OK` com array de contatos em JSON.

---

### 4.2 Buscar Contato por ID

```
GET /api/contacts/:id
```

Retorna os dados completos de um único contato pelo seu `id`.

**Tratamento de exceção:** Se o `id` não existir no banco, retorna `404 Not Found` com `{ "error": "Contact not found" }`.

---

### 4.3 Cadastrar Contato (com verificação de duplicata)

```
POST /api/contacts
Body: { "nome": "...", "telefone": "...", "email": "..." }
```

**Fluxo de execução:**
1. Valida os campos recebidos com Zod (`CreateContactBody.safeParse`)
2. Se inválido → `400 Bad Request`
3. Consulta o banco: existe algum contato com **mesmo e-mail ou mesmo telefone**?
4. Se sim → `409 Conflict` com mensagem: `"Este e-mail já está cadastrado para o contato 'Nome'."`
5. Se não → insere no banco e retorna `201 Created` com os dados do novo contato

**Código da verificação de duplicata:**
```typescript
const [duplicate] = await db
  .select()
  .from(contactsTable)
  .where(
    or(
      ilike(contactsTable.email, parsed.data.email),
      eq(contactsTable.telefone, parsed.data.telefone),
    ),
  )
  .limit(1);

if (duplicate) {
  const field = duplicate.email.toLowerCase() === parsed.data.email.toLowerCase()
    ? "e-mail" : "telefone";
  return res.status(409).json({
    error: `Este ${field} já está cadastrado para o contato "${duplicate.nome}".`,
  });
}
```

---

### 4.4 Editar Contato (com verificação de duplicata)

```
PATCH /api/contacts/:id
Body: { "nome": "...", "telefone": "...", "email": "..." }
```

**Fluxo de execução:**
1. Valida o `id` e os campos do body
2. Verifica duplicata — mas ignora o **próprio contato** sendo editado (usando `ne(contactsTable.id, id)`)
3. Se duplicata com outro contato → `409 Conflict`
4. Se não → atualiza e retorna o contato atualizado

A lógica `ne` (not equal) é essencial: sem ela, editar um contato sem alterar o e-mail ou telefone geraria falso positivo de duplicata consigo mesmo.

---

### 4.5 Excluir Contato

```
DELETE /api/contacts/:id
```

Remove o contato do banco permanentemente.

**Tratamento de exceção:** Se o `id` não existir → `404 Not Found`.  
**Resposta de sucesso:** `204 No Content` (sem body).

---

### 4.6 Estatísticas

```
GET /api/contacts/stats
```

Retorna um resumo da agenda para exibição no painel lateral:

```json
{
  "total": 6,
  "recentCount": 2,
  "todayCount": 1
}
```

| Campo         | Descrição                                          |
|---------------|----------------------------------------------------|
| `total`       | Total de contatos cadastrados                      |
| `recentCount` | Contatos adicionados nos últimos 7 dias            |
| `todayCount`  | Contatos adicionados hoje (desde meia-noite)       |

---

### 4.7 Exportar SQL

```
GET /api/contacts/export
```

Gera e retorna um arquivo `.sql` com todos os dados do banco. O arquivo pode ser usado para recriar o banco com os mesmos dados em outro computador.

**Formato do arquivo gerado:**
```sql
-- [cabeçalho com data de exportação]
DROP TABLE IF EXISTS contacts;
CREATE TABLE contacts (...);
INSERT INTO contacts VALUES (...), (...), ...;
```

O servidor envia o arquivo com o header `Content-Disposition: attachment; filename="banco.sql"`, fazendo o navegador baixar automaticamente.

---

### 4.8 Serialização de Dados (`serializeContact`)

Todos os endpoints que retornam contatos passam os dados pela função `serializeContact`, que converte os timestamps de objetos `Date` para strings ISO 8601, garantindo compatibilidade com JSON:

```typescript
function serializeContact(c: typeof contactsTable.$inferSelect) {
  return {
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}
```

---

## 5. Frontend — Interface Web

**Diretório:** `artifacts/agenda/src/`

### 5.1 Componente Principal — `home.tsx`

É o componente raiz da aplicação. Coordena toda a lógica de estado e composição dos demais componentes.

**Responsabilidades:**
- Buscar a lista de contatos (com filtro de busca)
- Buscar todos os contatos (sem filtro) para detectar duplicatas
- Agrupar contatos por letra inicial
- Gerenciar qual contato está selecionado
- Controlar abertura do formulário de cadastro
- Exibir/ocultar o banner de duplicatas

**Layout:**
```
┌─────────────────┬──────────────────────────────────────────────┐
│  Barra lateral  │  Área principal                              │
│  (escura)       │                                              │
│                 │  [Banner de duplicatas — se houver]          │
│  Logo           │                                              │
│  Estatísticas   │  Contatos (N)                                │
│  Campo de busca │  ┌─────────────────────────────────────────┐ │
│                 │  │ Nome    │ E-mail       │ Telefone        │ │
│  Novo Contato   │  ├─────────────────────────────────────────┤ │
│  Exportar .sql  │  │ A                                       │ │
│                 │  ├─────────────────────────────────────────┤ │
│                 │  │ Ana...  │ ana@...      │ (62) 9...       │ │
└─────────────────┴──────────────────────────────────────────────┘
```

**Detecção de duplicatas no frontend:**

A função `useMemo` compara todos os contatos entre si por e-mail (case-insensitive) e por telefone (exato), construindo um conjunto (`Set`) de IDs duplicados:

```typescript
const duplicateIds = useMemo(() => {
  const emailMap = new Map<string, number>();
  const phoneMap = new Map<string, number>();
  const dupIds  = new Set<number>();

  for (const c of allContacts) {
    // E-mail (ignora maiúsculas/minúsculas)
    const emailKey = c.email.toLowerCase();
    if (emailMap.has(emailKey)) {
      dupIds.add(c.id);
      dupIds.add(emailMap.get(emailKey)!);
    } else {
      emailMap.set(emailKey, c.id);
    }

    // Telefone (exato)
    if (phoneMap.has(c.telefone)) {
      dupIds.add(c.id);
      dupIds.add(phoneMap.get(c.telefone)!);
    } else {
      phoneMap.set(c.telefone, c.id);
    }
  }
  return dupIds;
}, [allContacts]);
```

**Funções auxiliares exportadas:**

- `getAvatarClass(name, dark)` — Retorna classes CSS de cor para o avatar circular, com base na primeira letra do nome. O parâmetro `dark` alterna entre versão clara (para fundo branco) e escura (para fundo escuro).
- `getInitials(name)` — Extrai as iniciais do nome (máx. 2 letras).

---

### 5.2 Componente de Formulário — `contact-form.tsx`

Usado tanto para **cadastrar** quanto para **editar** contatos. Recebe `contactId` (opcional): se informado, o formulário opera em modo de edição.

**Validação local (Zod + React Hook Form):**
```typescript
const formSchema = z.object({
  nome:     z.string().min(1, "Nome é obrigatório"),
  telefone: z.string().min(1, "Telefone é obrigatório"),
  email:    z.string().min(1, "E-mail é obrigatório").email("E-mail inválido"),
});
```

Os erros de validação são exibidos **abaixo de cada campo** em vermelho, antes mesmo de o formulário ser enviado ao servidor.

**Tratamento de duplicata (HTTP 409):**

Quando o servidor retorna status 409, o componente exibe um aviso em âmbar **dentro do formulário** (não como notificação efêmera), com a mensagem exata do servidor. O aviso desaparece automaticamente quando o usuário começa a digitar:

```typescript
function getDuplicateMessage(error: unknown): string | null {
  if (typeof error === "object" && error !== null
      && "status" in error
      && (error as { status: number }).status === 409) {
    return (error as { data?: { error?: string } }).data?.error
           ?? "Este contato já está cadastrado.";
  }
  return null;
}
```

---

### 5.3 Componente de Detalhes — `contact-detail.tsx`

Exibe as informações completas de um contato selecionado. Integra edição e exclusão no mesmo componente.

**Estados internos:**
- `isEditing` — alterna entre visualização e formulário de edição
- `copied` — indica qual campo foi copiado para a área de transferência (`"phone"` ou `"email"`)

**Funcionalidades:**
- **Avatar colorido** com iniciais do nome
- **Copiar para área de transferência** (telefone e e-mail), com ícone de confirmação (✓ verde por 2 segundos)
- **Datas formatadas** em português: "Adicionado em 15 de junho de 2025"
- **Edição inline** — ao clicar em Editar, o formulário aparece no lugar dos detalhes
- **Exclusão com confirmação** — dialog de alerta antes de deletar

**Formatação de datas:**
```typescript
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const createdDate = format(
  new Date(contact.createdAt),
  "d 'de' MMMM 'de' yyyy",
  { locale: ptBR }
);
```

---

### 5.4 Hooks Personalizados

**`use-debounce.ts`** — Atrasa a atualização de um valor por N milissegundos. Usado na busca: o servidor só é consultado 300ms após o usuário parar de digitar, evitando chamadas excessivas à API.

```typescript
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}
```

**`use-mobile.ts`** — Detecta se a tela é mobile (largura < 768px). Usado para adaptar o layout.

---

## 6. Tratamento de Exceções

O sistema trata exceções em duas camadas:

### 6.1 Camada de API (Backend)

| Situação                          | Código HTTP | Resposta                                        |
|-----------------------------------|-------------|-------------------------------------------------|
| Campos obrigatórios ausentes      | `400`       | `{ "error": "Validation failed" }`              |
| Contato com mesmo e-mail/telefone | `409`       | `{ "error": "Este e-mail já está cadastrado para o contato 'X'." }` |
| Contato não encontrado por ID     | `404`       | `{ "error": "Contact not found" }`             |
| Erro interno do servidor          | `500`       | `{ "error": "Internal server error" }`         |
| Operação bem-sucedida (criar)     | `201`       | Dados do contato criado em JSON                 |
| Operação bem-sucedida (atualizar) | `200`       | Dados do contato atualizado em JSON             |
| Exclusão bem-sucedida             | `204`       | Sem corpo                                       |

### 6.2 Camada de Frontend

O cliente HTTP personalizado (`custom-fetch.ts`) encapsula todos os erros HTTP em uma classe `ApiError`:

```typescript
export class ApiError<T = unknown> extends Error {
  readonly status:     number;   // Código HTTP (ex: 409)
  readonly statusText: string;   // Texto do status (ex: "Conflict")
  readonly data:       T | null; // Body da resposta parseado
  readonly response:   Response; // Objeto Response original
}
```

O componente `ContactForm` inspeciona o `status` do `ApiError` para distinguir erro de duplicata (409) de outros erros:

```typescript
onError: (error) => {
  const msg = getDuplicateMessage(error);
  if (msg) {
    setDuplicateError(msg); // Exibe aviso dentro do formulário
  } else {
    toast({ title: "Erro ao cadastrar contato", variant: "destructive" });
  }
}
```

---

## 7. Detecção de Duplicatas

O sistema implementa detecção de duplicatas em **dois níveis**:

### 7.1 Nível de API — Prevenção (antes de salvar)

Ao cadastrar ou editar, o backend consulta o banco **antes** de executar o `INSERT` ou `UPDATE`:

- Verifica se já existe contato com o **mesmo e-mail** (sem distinção de maiúsculas, usando `ILIKE`)
- Verifica se já existe contato com o **mesmo telefone** (exato)
- Na edição, exclui o próprio contato da verificação (`ne(contactsTable.id, id)`)
- Retorna **HTTP 409** com nome do contato conflitante

### 7.2 Nível de Frontend — Detecção visual (após listar)

A interface detecta e sinaliza duplicatas **já existentes** na agenda (cadastradas antes da validação existir, ou via outra ferramenta):

- Analisa todos os contatos carregados e identifica pares com mesmo e-mail ou telefone
- Exibe um **banner azul** no topo da lista informando a quantidade de contatos duplicados
- Marca cada linha duplicada com fundo âmbar e badge "Duplicado"
- Botão **"Ver"** filtra a tabela para mostrar apenas os contatos duplicados
- Botão **"Dispensar"** oculta o banner

---

## 8. Exportação SQL

**Endpoint:** `GET /api/contacts/export`  
**Arquivo de saída:** `banco.sql`

O servidor gera dinamicamente um script SQL com:

1. Cabeçalho com data e hora da exportação
2. `DROP TABLE IF EXISTS contacts` — para recriar do zero
3. `CREATE TABLE` com todos os campos e tipos
4. `INSERT INTO` com todos os contatos atualmente cadastrados
5. `SELECT COUNT(*)` para verificação

**Formato dos valores no INSERT:**
```sql
INSERT INTO contacts (nome, telefone, email, created_at, updated_at) VALUES
  ('Maria Silva', '(62) 99821-3045', 'maria@email.com',
   '2025-06-15T10:30:00.000Z', '2025-06-15T10:30:00.000Z'),
  ...
```

O arquivo é enviado com o header:
```
Content-Disposition: attachment; filename="banco.sql"
Content-Type: application/sql
```

---

## 9. Fluxo Completo de uma Operação

### Exemplo: Cadastrar um novo contato

```
Usuário clica "Novo Contato"
         │
         ▼
Dialog abre com ContactForm
         │
Usuário preenche: nome, telefone, e-mail
         │
Usuário clica "Cadastrar"
         │
         ▼
React Hook Form valida com Zod
   ├── Inválido → exibe erro abaixo do campo (sem chamar API)
   └── Válido   ──────────────────────────────────────────────┐
                                                               │
         ▼                                                     │
useCreateContact().mutate({ data }) ◄──────────────────────────┘
         │
         ▼
customFetch → POST /api/contacts (JSON)
         │
         ▼
Express recebe requisição
   ├── Zod valida body → 400 se inválido
   ├── Consulta banco → duplicata? → 409 se sim
   └── db.insert() → 201 com dados do contato criado
         │
         ▼
Resposta chega no frontend
   ├── Sucesso (201):
   │     - Invalida cache de contatos (React Query refetch)
   │     - Toast verde "Contato cadastrado com sucesso"
   │     - Dialog fecha
   └── Erro (409):
         - Exibe aviso âmbar dentro do formulário
         - Dialog permanece aberto para correção
```

---

## 10. Tecnologias Utilizadas

| Tecnologia          | Versão | Função                                            |
|---------------------|--------|--------------------------------------------------|
| **Node.js**         | 24     | Ambiente de execução do servidor                 |
| **TypeScript**      | 5.9    | Tipagem estática em todo o projeto               |
| **Express**         | 5      | Framework HTTP do servidor (API REST)            |
| **PostgreSQL**      | 16+    | Banco de dados relacional                        |
| **Drizzle ORM**     | 0.41   | ORM type-safe para PostgreSQL                    |
| **Zod**             | 3      | Validação de schemas em runtime (API + frontend) |
| **React**           | 19     | Biblioteca de interface de usuário               |
| **Vite**            | 6      | Bundler e servidor de desenvolvimento            |
| **TanStack Query**  | 5      | Gerenciamento de estado de servidor (cache, sync)|
| **Orval**           | 7      | Geração de código a partir do OpenAPI (hooks)    |
| **Tailwind CSS**    | 4      | Estilização por classes utilitárias              |
| **shadcn/ui**       | —      | Componentes de interface acessíveis (Radix UI)   |
| **date-fns**        | 4      | Formatação de datas em português                 |
| **pnpm**            | 10     | Gerenciador de pacotes (workspaces)              |

### Por que essas tecnologias?

- **Drizzle ORM** oferece queries totalmente tipadas — erros de SQL são detectados em tempo de compilação, não em produção.
- **TanStack Query** gerencia cache automaticamente: quando um contato é criado, a lista é atualizada sem precisar recarregar a página.
- **Orval** gera hooks React a partir do arquivo OpenAPI — o contrato da API está sempre em sincronia com o código do frontend.
- **Zod** valida dados tanto no frontend (antes de enviar) quanto no backend (ao receber), garantindo consistência mesmo em requisições diretas à API.
