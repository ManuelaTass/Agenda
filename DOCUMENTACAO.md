<!--
  FORMATAÇÃO ABNT (NBR 14724:2011)
  Fonte: Times New Roman ou Arial, tamanho 12
  Margens: Superior 3 cm | Esquerda 3 cm | Inferior 2 cm | Direita 2 cm
  Espaçamento: 1,5 entre linhas no corpo; simples nas referências e citações longas
  Recuo de parágrafo: 1,25 cm (primeira linha)
  Numeração de páginas: canto superior direito a partir da introdução
-->

---

<div align="center">

**PONTIFÍCIA UNIVERSIDADE CATÓLICA DE GOIÁS**
**ESCOLA DE CIÊNCIAS EXATAS E DA COMPUTAÇÃO**
**CURSO DE CIÊNCIA DA COMPUTAÇÃO**

<br><br><br><br>

**[NOME DO ESTUDANTE]**

<br><br><br><br><br>

**AGENDA TELEFÔNICA: DESENVOLVIMENTO DE UMA APLICAÇÃO WEB FULL-STACK PARA GERENCIAMENTO DE CONTATOS**

<br><br><br><br><br><br><br>

Goiânia
2025

</div>

---

<div align="center">

**[NOME DO ESTUDANTE]**

<br><br><br><br>

**AGENDA TELEFÔNICA: DESENVOLVIMENTO DE UMA APLICAÇÃO WEB FULL-STACK PARA GERENCIAMENTO DE CONTATOS**

<br><br><br>

</div>

Trabalho apresentado à disciplina de Programação Orientada a Objetos do Curso de Ciência da Computação da Pontifícia Universidade Católica de Goiás, como requisito parcial para obtenção de nota na unidade.

Professor(a): [NOME DO PROFESSOR]

<div align="center">

<br><br><br><br><br><br>

Goiânia
2025

</div>

---

## RESUMO

O presente trabalho descreve o projeto e a implementação de uma aplicação web denominada Agenda Telefônica, desenvolvida como projeto prático da disciplina de Programação Orientada a Objetos. O sistema possibilita o gerenciamento completo de contatos pessoais, contemplando as operações de criação, leitura, atualização e exclusão de registros — conjunto de operações conhecido pela sigla CRUD. A aplicação adota arquitetura cliente-servidor, na qual o servidor é construído com o framework Express sobre a plataforma Node.js e o cliente é implementado com a biblioteca React. A persistência dos dados é realizada em banco de dados relacional PostgreSQL, acessado por meio do mapeador objeto-relacional Drizzle ORM. O sistema incorpora mecanismos de validação de dados em duas camadas — na interface do usuário e no servidor —, tratamento estruturado de exceções com retorno de códigos HTTP semânticos, detecção e sinalização visual de contatos duplicados por e-mail ou número de telefone, busca em tempo real com debounce, visualização de contatos em tabela com agrupamento alfabético, campo de observações por contato e exportação dos dados em formato SQL. A adoção de TypeScript em todo o projeto garante tipagem estática e reduz erros em tempo de execução. Os resultados demonstram a viabilidade do stack tecnológico escolhido para aplicações CRUD modernas, bem como a aplicabilidade dos princípios de Programação Orientada a Objetos no desenvolvimento web full-stack.

**Palavras-chave:** Programação Orientada a Objetos. Aplicação Web. CRUD. Node.js. React. PostgreSQL.

---

## SUMÁRIO

1. [INTRODUÇÃO](#1-introdução)
2. [FUNDAMENTAÇÃO TEÓRICA](#2-fundamentação-teórica)
   - 2.1 [Arquitetura Cliente-Servidor](#21-arquitetura-cliente-servidor)
   - 2.2 [Transferência de Estado Representacional (REST)](#22-transferência-de-estado-representacional-rest)
   - 2.3 [Mapeamento Objeto-Relacional](#23-mapeamento-objeto-relacional)
   - 2.4 [Programação Orientada a Objetos no Desenvolvimento Web](#24-programação-orientada-a-objetos-no-desenvolvimento-web)
3. [TECNOLOGIAS UTILIZADAS](#3-tecnologias-utilizadas)
   - 3.1 [Backend](#31-backend)
   - 3.2 [Banco de Dados](#32-banco-de-dados)
   - 3.3 [Frontend](#33-frontend)
   - 3.4 [Ferramentas de Apoio](#34-ferramentas-de-apoio)
4. [DESENVOLVIMENTO](#4-desenvolvimento)
   - 4.1 [Estrutura do Projeto](#41-estrutura-do-projeto)
   - 4.2 [Modelagem do Banco de Dados](#42-modelagem-do-banco-de-dados)
   - 4.3 [Implementação da API REST](#43-implementação-da-api-rest)
   - 4.4 [Validação de Dados e Tratamento de Exceções](#44-validação-de-dados-e-tratamento-de-exceções)
   - 4.5 [Detecção de Duplicatas](#45-detecção-de-duplicatas)
   - 4.6 [Interface de Usuário](#46-interface-de-usuário)
   - 4.7 [Exportação de Dados em SQL](#47-exportação-de-dados-em-sql)
5. [RESULTADOS](#5-resultados)
6. [CONCLUSÃO](#6-conclusão)
7. [REFERÊNCIAS](#7-referências)

---

## 1 INTRODUÇÃO

O gerenciamento de informações de contato é uma necessidade recorrente tanto no cotidiano pessoal quanto no profissional. Com o avanço das tecnologias web, tornou-se possível desenvolver aplicações que oferecem persistência de dados, interfaces responsivas e validações robustas de forma acessível e eficiente.

O presente trabalho descreve o desenvolvimento de uma aplicação web denominada Agenda Telefônica, cujo objetivo principal é permitir o cadastro, a consulta, a edição e a exclusão de contatos pessoais, armazenando para cada registro as informações de nome completo, número de telefone, endereço de e-mail e observações livres. O projeto foi concebido como trabalho prático da disciplina de Programação Orientada a Objetos do Curso de Ciência da Computação da Pontifícia Universidade Católica de Goiás.

A motivação para a escolha do tema reside na aplicabilidade dos conceitos de Programação Orientada a Objetos (POO) no desenvolvimento de sistemas reais. Conceitos como encapsulamento, responsabilidade única e reutilização de código são amplamente empregados tanto nas bibliotecas adotadas quanto na organização interna da aplicação.

O trabalho está organizado da seguinte forma: a Seção 2 apresenta a fundamentação teórica que embasou as decisões de projeto; a Seção 3 descreve as tecnologias utilizadas; a Seção 4 detalha o desenvolvimento do sistema; a Seção 5 apresenta os resultados obtidos; e a Seção 6 traz as considerações finais.

---

## 2 FUNDAMENTAÇÃO TEÓRICA

### 2.1 Arquitetura Cliente-Servidor

A arquitetura cliente-servidor é um modelo computacional no qual as responsabilidades de processamento são divididas entre dois agentes distintos: o cliente, responsável pela apresentação e pela interação com o usuário, e o servidor, responsável pelo processamento de regras de negócio e pelo acesso aos dados (TANENBAUM; VAN STEEN, 2007).

No contexto de aplicações web modernas, o cliente é geralmente executado no navegador por meio de JavaScript, enquanto o servidor opera em um ambiente de execução independente. A comunicação entre ambos ocorre por meio do protocolo HTTP, tipicamente no formato JSON.

### 2.2 Transferência de Estado Representacional (REST)

O estilo arquitetural REST (Representational State Transfer), formalizado por Fielding (2000) em sua tese de doutorado, define um conjunto de restrições para o design de serviços web. Os princípios fundamentais incluem: interface uniforme, ausência de estado no servidor (stateless), sistema em camadas e código sob demanda.

Em uma API RESTful, os recursos são identificados por URIs (Uniform Resource Identifiers) e as operações sobre eles são expressas pelos métodos HTTP — GET para consulta, POST para criação, PATCH para atualização parcial e DELETE para remoção. Os códigos de status HTTP comunicam semanticamente o resultado de cada operação: 200 (sucesso), 201 (criado), 204 (sem conteúdo), 400 (requisição inválida), 404 (não encontrado) e 409 (conflito), entre outros.

### 2.3 Mapeamento Objeto-Relacional

O Mapeamento Objeto-Relacional (ORM — Object-Relational Mapping) é uma técnica que permite manipular registros de um banco de dados relacional por meio de objetos da linguagem de programação utilizada, abstraindo a escrita de instruções SQL. O ORM realiza a conversão automática entre a representação tabular do banco e os objetos em memória, reduzindo a verbosidade do código e minimizando erros de digitação em queries (FOWLER, 2002).

### 2.4 Programação Orientada a Objetos no Desenvolvimento Web

A Programação Orientada a Objetos (POO) é um paradigma que organiza o software em torno de objetos que encapsulam estado (atributos) e comportamento (métodos). Seus pilares fundamentais são encapsulamento, herança, polimorfismo e abstração (BOOCH, 1994).

No desenvolvimento web moderno, esses conceitos são aplicados de formas diversas. No backend, classes encapsulam a lógica de acesso a dados e validação. No frontend baseado em React, o conceito de componente — unidade autônoma com estado e comportamento próprios — guarda analogia direta com o conceito de objeto da POO. A composição de componentes, em especial, reflete o princípio da reutilização de código.

---

## 3 TECNOLOGIAS UTILIZADAS

### 3.1 Backend

**Node.js** é um ambiente de execução JavaScript construído sobre o motor V8 do Google Chrome. Possibilita a execução de JavaScript no lado do servidor com alto desempenho em operações de entrada e saída (OpenJS Foundation, 2024).

**Express** é um framework minimalista para Node.js que fornece abstrações para definição de rotas HTTP, middlewares e tratamento de requisições e respostas. A versão 5, utilizada neste projeto, introduz tratamento nativo de promessas em rotas assíncronas (OpenJS Foundation, 2024).

**TypeScript** é um superconjunto tipado de JavaScript desenvolvido pela Microsoft. A tipagem estática permite a detecção de erros em tempo de compilação e melhora significativamente a manutenibilidade do código (Microsoft, 2024).

**Zod** é uma biblioteca de validação de schemas baseada em TypeScript. Permite declarar schemas de validação que funcionam tanto em tempo de execução quanto como tipos TypeScript, eliminando a duplicidade entre tipos e validações (Colinhacks, 2024).

### 3.2 Banco de Dados

**PostgreSQL** é um sistema gerenciador de banco de dados objeto-relacional de código aberto. Reconhecido por sua robustez, conformidade com o padrão SQL e suporte a tipos de dados avançados (PostgreSQL Global Development Group, 2024).

**Drizzle ORM** é um mapeador objeto-relacional para TypeScript com foco em type-safety. Diferentemente de outros ORMs, o Drizzle gera SQL previsível e de fácil inspeção, mantendo a performance de queries escritas manualmente (Drizzle Team, 2024).

### 3.3 Frontend

**React** é uma biblioteca JavaScript para construção de interfaces de usuário baseada no conceito de componentes declarativos e no algoritmo de reconciliação (diffing) do DOM virtual. Desenvolvida e mantida pela Meta (Meta Platforms, 2024).

**Vite** é uma ferramenta de build que oferece servidor de desenvolvimento com Hot Module Replacement (HMR) instantâneo e build otimizado para produção (Evan You, 2024).

**TanStack Query (React Query)** é uma biblioteca para gerenciamento de estado de servidor em aplicações React. Gerencia cache, revalidação, sincronização em segundo plano e estados de loading/error de forma declarativa (TanStack, 2024).

**Tailwind CSS** é um framework CSS utilitário que permite estilizar interfaces diretamente nas classes HTML, sem escrever CSS personalizado. Amplamente adotado por sua produtividade e consistência visual (Tailwind Labs, 2024).

**shadcn/ui** é uma coleção de componentes de interface acessíveis construídos sobre Radix UI e estilizados com Tailwind CSS. Os componentes são copiados diretamente no projeto, permitindo total customização (shadcn, 2024).

### 3.4 Ferramentas de Apoio

**pnpm** é um gerenciador de pacotes para Node.js com suporte nativo a workspaces monorepo, utilizado para gerenciar os múltiplos pacotes do projeto.

**Orval** é um gerador de código que, a partir de uma especificação OpenAPI, produz automaticamente hooks React Query e schemas Zod, garantindo sincronismo entre contrato de API e implementação do cliente.

**date-fns** é uma biblioteca para manipulação e formatação de datas em JavaScript, com suporte completo ao locale português do Brasil (pt-BR).

---

## 4 DESENVOLVIMENTO

### 4.1 Estrutura do Projeto

O projeto adota a organização de monorepo gerenciado pelo pnpm workspaces. Essa estrutura permite compartilhar código e tipos TypeScript entre pacotes distintos sem duplicação, garantindo consistência automática entre frontend e backend. A organização de diretórios é apresentada no Quadro 1.

**Quadro 1 — Estrutura de diretórios do projeto**

| Diretório | Pacote | Responsabilidade |
|---|---|---|
| `artifacts/agenda` | `@workspace/agenda` | Interface web (React + Vite) |
| `artifacts/api-server` | `@workspace/api-server` | Servidor da API (Express) |
| `lib/db` | `@workspace/db` | Schema do banco e conexão (Drizzle ORM) |
| `lib/api-spec` | `@workspace/api-spec` | Contrato OpenAPI e geração de código |
| `lib/api-client-react` | `@workspace/api-client-react` | Hooks React Query gerados automaticamente |
| `lib/api-zod` | `@workspace/api-zod` | Schemas Zod gerados automaticamente |

Fonte: elaborado pelo autor (2025).

A separação em pacotes independentes reflete o princípio de responsabilidade única da POO: cada pacote tem uma única razão para mudar. O pacote `@workspace/db`, por exemplo, é a única fonte de verdade para o schema do banco — qualquer alteração na estrutura de dados é propagada automaticamente para os demais pacotes via TypeScript.

### 4.2 Modelagem do Banco de Dados

O banco de dados é composto por uma única tabela, denominada `contacts`, que armazena todos os dados de contato. A estrutura da tabela é definida em TypeScript por meio do Drizzle ORM, conforme apresentado no Quadro 2.

**Quadro 2 — Estrutura da tabela `contacts`**

| Coluna | Tipo SQL | Restrição | Descrição |
|---|---|---|---|
| `id` | `SERIAL` | PRIMARY KEY | Identificador único autoincrementado |
| `nome` | `TEXT` | NOT NULL | Nome completo do contato |
| `telefone` | `TEXT` | NOT NULL | Número de telefone |
| `email` | `TEXT` | NOT NULL | Endereço de e-mail |
| `notas` | `TEXT` | — | Observações adicionais (opcional) |
| `created_at` | `TIMESTAMP` | NOT NULL DEFAULT NOW() | Data e hora de cadastro |
| `updated_at` | `TIMESTAMP` | NOT NULL DEFAULT NOW() | Data e hora da última edição |

Fonte: elaborado pelo autor (2025).

A decisão de não utilizar constraint `UNIQUE` nos campos `email` e `telefone` foi deliberada: a verificação de unicidade é realizada na camada de aplicação (API), o que permite retornar mensagens de erro personalizadas em português, identificando o contato conflitante pelo nome. Essa abordagem é preferível à exceção genérica lançada pelo banco de dados em caso de violação de constraint.

O campo `updated_at` utiliza o mecanismo `$onUpdate` do Drizzle ORM, que instrui o ORM a inserir automaticamente a data atual em qualquer operação de atualização, sem intervenção do desenvolvedor.

Foram criados quatro índices para otimizar as consultas mais frequentes: busca por nome (usada na pesquisa em tempo real), verificação de duplicata por e-mail, verificação de duplicata por telefone e ordenação por data de cadastro.

### 4.3 Implementação da API REST

A API REST é implementada no arquivo `artifacts/api-server/src/routes/contacts.ts` e exposta pelo servidor Express sob o prefixo `/api`. O Quadro 3 apresenta os endpoints disponíveis.

**Quadro 3 — Endpoints da API REST**

| Método | Rota | Descrição | Resposta de Sucesso |
|---|---|---|---|
| `GET` | `/api/contacts` | Lista todos os contatos (com busca opcional) | 200 OK |
| `POST` | `/api/contacts` | Cadastra um novo contato | 201 Created |
| `GET` | `/api/contacts/stats` | Retorna estatísticas da agenda | 200 OK |
| `GET` | `/api/contacts/:id` | Retorna um contato pelo identificador | 200 OK |
| `PATCH` | `/api/contacts/:id` | Atualiza parcialmente um contato | 200 OK |
| `DELETE` | `/api/contacts/:id` | Remove um contato permanentemente | 204 No Content |
| `GET` | `/api/contacts/export` | Exporta todos os dados em formato SQL | 200 OK |

Fonte: elaborado pelo autor (2025).

O endpoint de listagem aceita o parâmetro de consulta `search`, que filtra contatos por nome utilizando o operador `ILIKE` do PostgreSQL — operador que realiza comparação de texto sem distinção entre maiúsculas e minúsculas e permite correspondências parciais por meio do caractere curinga `%`.

O endpoint de estatísticas retorna um objeto com três campos: `total` (total de contatos cadastrados), `recentCount` (contatos adicionados nos últimos sete dias) e `todayCount` (contatos adicionados no dia corrente), calculados diretamente pelo banco de dados por meio de filtros de data.

### 4.4 Validação de Dados e Tratamento de Exceções

A validação de dados é implementada em duas camadas distintas, conforme ilustrado no Quadro 4.

**Quadro 4 — Camadas de validação e exceções**

| Camada | Tecnologia | Momento | Exemplo de Erro |
|---|---|---|---|
| Frontend | Zod + React Hook Form | Antes de enviar ao servidor | "E-mail inválido" |
| Backend | Zod (schemas gerados) | Ao receber a requisição | HTTP 400 |
| Backend | Consulta ao banco | Antes de inserir/atualizar | HTTP 409 |
| Backend | Consulta ao banco | Ao buscar por ID inexistente | HTTP 404 |

Fonte: elaborado pelo autor (2025).

A validação no frontend impede que requisições inválidas sejam enviadas ao servidor, melhorando a experiência do usuário com feedback imediato. A validação no backend funciona como segunda linha de defesa, necessária para garantir integridade mesmo em requisições diretas à API (sem passar pela interface).

No frontend, os erros do servidor são encapsulados pela classe `ApiError`, definida no cliente HTTP personalizado (`custom-fetch.ts`). Essa classe estende `Error` e expõe os atributos `status` (código HTTP), `statusText` e `data` (body da resposta parseado). O componente `ContactForm` inspeciona o atributo `status` para distinguir erros de duplicata (409) de outros erros, exibindo mensagens específicas conforme o caso.

O Quadro 5 apresenta o mapeamento completo de códigos HTTP utilizados pela API.

**Quadro 5 — Códigos de resposta HTTP da API**

| Código | Significado | Situação |
|---|---|---|
| 200 | OK | Operação de leitura ou atualização bem-sucedida |
| 201 | Created | Contato criado com sucesso |
| 204 | No Content | Contato excluído com sucesso |
| 400 | Bad Request | Dados inválidos ou ausentes na requisição |
| 404 | Not Found | Contato com o identificador informado não existe |
| 409 | Conflict | E-mail ou telefone já cadastrado para outro contato |

Fonte: elaborado pelo autor (2025).

### 4.5 Detecção de Duplicatas

A detecção de duplicatas foi implementada em dois níveis complementares, a fim de cobrir tanto a prevenção de novos registros duplicados quanto a identificação de duplicatas já existentes no banco.

**Nível 1 — Prevenção na API (backend):** antes de executar qualquer operação de `INSERT` ou `UPDATE`, o servidor consulta o banco de dados utilizando o operador `OR` para verificar se já existe um registro com o mesmo e-mail (comparação case-insensitive via `ILIKE`) ou o mesmo número de telefone (comparação exata). Na operação de atualização, o próprio contato em edição é excluído da verificação por meio do operador `ne` (not equal), evitando falsos positivos quando o usuário salva sem modificar esses campos. Em caso de duplicata, o servidor retorna o código HTTP 409 com uma mensagem descritiva em português, incluindo o nome do contato conflitante.

**Nível 2 — Sinalização visual no frontend:** ao carregar a lista de contatos, o componente principal analisa todos os registros em busca de pares com e-mail ou telefone coincidentes. A detecção é realizada por meio de estruturas `Map` que associam cada e-mail ou telefone ao identificador do primeiro contato em que foram encontrados; ao encontrar o mesmo valor pela segunda vez, ambos os identificadores são adicionados a um conjunto (`Set`) de duplicatas. A interface sinaliza os contatos duplicados com destaque visual e exibe um banner informativo com opções de filtrar apenas os duplicados ou dispensar o aviso.

### 4.6 Interface de Usuário

A interface é composta pelos seguintes componentes principais, organizados segundo o princípio de responsabilidade única:

**`home.tsx`** — Componente raiz da aplicação. Gerencia o estado global da interface (contato selecionado, busca, exibição do formulário, estado do banner de duplicatas). Renderiza o layout principal: barra lateral de navegação à esquerda e área de conteúdo principal à direita.

A área principal opera em dois modos: quando nenhum contato está selecionado, exibe a tabela de contatos com agrupamento alfabético, colunas de nome, e-mail e telefone, e indicadores visuais de duplicata. Quando um contato é selecionado, exibe o painel de detalhes completo com botão de retorno à tabela.

**`contact-form.tsx`** — Formulário reutilizável para cadastro e edição de contatos. Recebe uma propriedade `contactId` opcional: quando informada, o componente opera em modo de edição, pré-populando os campos com os dados existentes e chamando o endpoint de atualização (`PATCH`) ao submeter. Quando omitida, opera em modo de criação (`POST`). O componente exibe uma prévia animada do avatar enquanto o usuário digita o nome, um contador de caracteres para o campo de observações e mensagens de erro inline para duplicatas detectadas pelo servidor.

**`contact-detail.tsx`** — Painel de visualização completa de um contato. Apresenta o avatar colorido baseado na inicial do nome, botões de ação rápida (ligar e enviar e-mail), informações de contato com botões de cópia para a área de transferência, seção de observações com atalho para edição, e histórico com data de cadastro, data de última atualização e identificador numérico do registro.

A busca em tempo real é implementada com o hook `useDebounce`, que retarda a atualização da query em 300 milissegundos após o último caractere digitado, evitando chamadas excessivas ao servidor enquanto o usuário ainda está digitando.

### 4.7 Exportação de Dados em SQL

O endpoint `GET /api/contacts/export` gera dinamicamente um script SQL completo contendo a estrutura e os dados do banco. O arquivo gerado inclui: cabeçalho com data e hora da exportação, instrução `DROP TABLE IF EXISTS` para recriar do zero, instrução `CREATE TABLE` com todos os campos e tipos, índices de performance e instrução `INSERT INTO` com todos os contatos cadastrados.

O servidor envia o arquivo com o cabeçalho HTTP `Content-Disposition: attachment; filename="banco.sql"`, fazendo com que o navegador inicie automaticamente o download ao acessar o endpoint. Isso permite que o arquivo seja importado diretamente em outro servidor PostgreSQL sem necessidade de ferramentas adicionais.

---

## 5 RESULTADOS

A aplicação desenvolvida atende integralmente aos requisitos funcionais propostos. O sistema permite o gerenciamento completo do ciclo de vida de um contato — da criação à exclusão —, com validação em múltiplas camadas e feedback visual claro em cada etapa.

A Figura 1 ilustra a tela principal da aplicação, exibindo a lista de contatos em formato tabular com agrupamento alfabético e indicação visual de registros duplicados.

```
[Figura 1 — Tela principal: tabela de contatos com banner de duplicatas]
[Inserir captura de tela da aplicação]
```

A Figura 2 apresenta o painel de detalhes de um contato, com as seções de informações de contato, observações e histórico.

```
[Figura 2 — Painel de detalhes do contato]
[Inserir captura de tela da aplicação]
```

O Quadro 6 sintetiza os casos de teste realizados e seus resultados.

**Quadro 6 — Casos de teste realizados**

| Caso de Teste | Resultado Esperado | Resultado Obtido |
|---|---|---|
| Cadastrar contato com dados válidos | Contato criado, lista atualizada | Conforme esperado |
| Cadastrar contato com e-mail já existente | Mensagem de erro 409 no formulário | Conforme esperado |
| Cadastrar contato com telefone já existente | Mensagem de erro 409 no formulário | Conforme esperado |
| Cadastrar contato sem preencher nome | Erro de validação local (sem requisição) | Conforme esperado |
| Editar contato mantendo o mesmo e-mail | Atualização bem-sucedida (sem falso positivo) | Conforme esperado |
| Buscar por nome parcial (minúsculas) | Resultados filtrados em tempo real | Conforme esperado |
| Excluir contato sem confirmação | Dialog de confirmação é exibido | Conforme esperado |
| Exportar banco em SQL | Arquivo `.sql` com todos os dados baixado | Conforme esperado |
| Abrir agenda com registros duplicados | Banner azul exibido com contagem correta | Conforme esperado |
| Clicar em "Ligar" no detalhe do contato | Discador do sistema operacional aberto | Conforme esperado |

Fonte: elaborado pelo autor (2025).

---

## 6 CONCLUSÃO

O presente trabalho demonstrou a viabilidade e a produtividade do stack Node.js + React + PostgreSQL para o desenvolvimento de aplicações CRUD modernas. A adoção de TypeScript em todo o projeto — do schema do banco de dados até os componentes da interface — foi determinante para a detecção precoce de erros e para a manutenção da consistência entre as camadas da aplicação.

A arquitetura de monorepo, com pacotes independentes e bem delimitados, reflete diretamente os princípios da Programação Orientada a Objetos: cada módulo possui responsabilidade única, expõe apenas o necessário e pode ser evoluído de forma independente. A geração automática de código a partir do contrato OpenAPI (via Orval) elimina uma classe inteira de bugs de integração que surgem quando frontend e backend evoluem de forma desacoplada.

Entre os desafios encontrados, destaca-se a decisão sobre onde implementar a verificação de duplicatas. A abordagem adotada — verificação na API com retorno de mensagem descritiva, complementada por sinalização visual no frontend — mostrou-se mais informativa do que a alternativa de usar constraints de unicidade no banco de dados, pois permite identificar o contato conflitante pelo nome na mensagem de erro.

Como possíveis evoluções do sistema, sugerem-se: autenticação de usuários para acesso à agenda, importação de contatos a partir de arquivos CSV ou vCard, agrupamento de contatos por categorias definidas pelo usuário, e versão mobile com Progressive Web App (PWA).

---

## REFERÊNCIAS

BOOCH, G. **Object-oriented analysis and design with applications**. 2. ed. Redwood City: Benjamin/Cummings, 1994.

COLINHACKS. **Zod: TypeScript-first schema validation with static type inference**. Disponível em: https://zod.dev. Acesso em: jun. 2025.

DRIZZLE TEAM. **Drizzle ORM documentation**. Disponível em: https://orm.drizzle.team. Acesso em: jun. 2025.

EVAN YOU. **Vite: Next generation frontend tooling**. Disponível em: https://vitejs.dev. Acesso em: jun. 2025.

FIELDING, R. T. **Architectural styles and the design of network-based software architectures**. 2000. Tese (Doutorado em Ciência da Computação) — University of California, Irvine, 2000. Disponível em: https://ics.uci.edu/~fielding/pubs/dissertation/top.htm. Acesso em: jun. 2025.

FOWLER, M. **Patterns of enterprise application architecture**. Boston: Addison-Wesley, 2002.

META PLATFORMS. **React: The library for web and native user interfaces**. Disponível em: https://react.dev. Acesso em: jun. 2025.

MICROSOFT. **TypeScript documentation**. Disponível em: https://www.typescriptlang.org/docs. Acesso em: jun. 2025.

OPENJS FOUNDATION. **Node.js documentation**. Disponível em: https://nodejs.org/docs. Acesso em: jun. 2025.

OPENJS FOUNDATION. **Express.js documentation**. Disponível em: https://expressjs.com. Acesso em: jun. 2025.

POSTGRESQL GLOBAL DEVELOPMENT GROUP. **PostgreSQL documentation**. Disponível em: https://www.postgresql.org/docs. Acesso em: jun. 2025.

SHADCN. **shadcn/ui: Beautifully designed components**. Disponível em: https://ui.shadcn.com. Acesso em: jun. 2025.

TANENBAUM, A. S.; VAN STEEN, M. **Distributed systems: principles and paradigms**. 2. ed. Upper Saddle River: Pearson Prentice Hall, 2007.

TANSTACK. **TanStack Query documentation**. Disponível em: https://tanstack.com/query/latest. Acesso em: jun. 2025.

TAILWIND LABS. **Tailwind CSS documentation**. Disponível em: https://tailwindcss.com/docs. Acesso em: jun. 2025.
