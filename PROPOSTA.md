# :checkered_flag: ELOREPX

Elorepx é uma aplicação web Fullstack (SPA) que incentiva e prepara estudantes do ensino fundamental e médio para olimpíadas científicas. Ela reúne informações sobre as principais olimpíadas, relatos de alunos olímpicos, biografias de cientistas e calendário de provas, além de quizzes preparatórios com correção determinística, explicações complementares por Inteligência Artificial (com limite diário e guardrails) e gamificação (XP, níveis, medalhas e missões).

## :technologist: Membros da equipe

- 554563 - Daniel Lucas Ulisses Magalhães - Engenharia de Software (`https://github.com/Daniel145l`)

## :bulb: Objetivo Geral

Desenvolver uma plataforma web Fullstack (Node.js, Express, TypeORM, SQLite e TypeScript no backend; Vue 3 com Composition API, Vue Router, Pinia e TypeScript no frontend) que incentive e prepare estudantes para olimpíadas científicas, combinando conteúdo motivacional, quizzes preparatórios, gamificação e IA de escopo controlado, com autenticação JWT, controle de acesso por papéis, paginação e filtragem de dados.

## :eyes: Público-Alvo

- **Estudantes do ensino fundamental e médio** (especialmente de escolas públicas), com acesso frequente via navegador desktop e mobile.
- **Professores e moderadores de conteúdo**, que utilizam a plataforma como apoio didático e gerenciam materiais/questões.
- **Administradores do sistema**, responsáveis pela administração geral dos dados e entidades da plataforma.

## :star2: Impacto Esperado

- **Divulgação:** dar visibilidade às olimpíadas científicas, prêmios, bolsas, calendário e oportunidades.
- **Motivação:** aproximar o estudante da ciência por meio de relatos, biografias, curiosidades e gamificação individual (XP, níveis, medalhas e missões).
- **Preparação:** oferecer prática gratuita com feedback imediato e explicações complementares via IA com controle de uso.
- **Apoio pedagógico:** disponibilizar recurso estruturado para consulta e acompanhamento de estudos.

## :people_holding_hands: Papéis ou tipos de usuário da aplicação

| Papel | Permissões e escopo de atuação |
| :--- | :--- |
| **Visitante (não autenticado)** | Acessa apenas a área pública de consulta (página inicial, olimpíadas, cientistas, relatos e conteúdos públicos com paginação e filtragem), além das telas de login e cadastro. |
| **Estudante (usuário comum autenticado)** | Autenticado via JWT; acessa a área restrita, responde quizzes, acompanha seu próprio XP/nível/medalhas/missões e cria/edita/exclui apenas os próprios registros (ex.: tentativas e feedbacks próprios). |
| **Administrador (gestor geral)** | Autenticado via JWT; possui acesso administrativo para gerenciar todos os dados e entidades da aplicação (CRUD completo de recursos, olimpíadas, simulados/questões e registros gerais). |

## :triangular_flag_on_post: Principais funcionalidades da aplicação

**Área pública (acessível a todos, exceto login/cadastro que são telas de acesso):**

- Visualização da página inicial (`/`) e seções informativas sobre olimpíadas, calendário, biografias de cientistas, relatos olímpicos e curiosidades/conteúdos científicos;
- Consulta com **paginação** e **filtragem** (ex.: por olimpíada, dificuldade, tema ou categoria);
- Acesso às rotas de login e cadastro.

**Área restrita (exige autenticação JWT via Vue Router e Pinia):**

- **Estudante:** resolução de quizzes com correção determinística, solicitação de explicação complementar por IA (respeitando limite diário), visualização do próprio progresso (XP, nível, medalhas, missões) e gerenciamento dos próprios registros (como feedbacks/tentativas);
- **Administrador:** gerenciamento completo (CRUD) das entidades principais e dependentes da aplicação, bem como consulta e administração dos dados cadastrados.

## :spiral_calendar: Entidades ou tabelas do sistema

A persistência será feita em **SQLite via TypeORM**, estruturada em camadas (`routes`, `controllers`, `services`, `entities` e `middleware`), com entidades relacionadas e CRUDs dependentes:

- **Usuario** (`id`, `nome`, `email`, `senhaHash`, `papel`, `xp`, `nivel`, `criadoEm`)
- **Simulado** (`id`, `titulo`, `olimpiada`, `tema`, `dificuldade`, `publicado`, `criadorId`, `criadoEm`) — *entidade principal com CRUD*
- **Questao** (`id`, `enunciado`, `alternativasJson`, `gabarito`, `dificuldade`, `simuladoId`, `autorId`, `criadoEm`) — *entidade dependente de `Simulado` (e vinculada ao autor), com CRUD e relacionamento cascata/integridade referencial*
- **TentativaQuiz** (`id`, `usuarioId`, `simuladoId`, `pontuacao`, `respostasJson`, `respondidoEm`) — *vinculada a `Usuario` e `Simulado`*
- **Feedback** (`id`, `usuarioId`, `mensagem`, `tipo`, `status`, `criadoEm`) — *vinculado a `Usuario`*
- **RecursoConteudo** (`id`, `titulo`, `categoria`, `olimpiada`, `descricao`, `url`, `criadoEm`) — *suporte a listagem paginada e filtrada*
