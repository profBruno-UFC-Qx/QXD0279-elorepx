# :package: Entrega Final

## :computer: Como executar o projeto

git clone <https://github.com/profBruno-UFC-Qx/QXD0279-elorepx.git> && cd QXD0279-elorepx

# backend

cd backend && cp .env.example .env     # edite JWT_SECRET (mínimo 16 caracteres)
npm install && npm run dev               # <http://localhost:3333>  (Swagger em /api/docs)

# frontend, em outro terminal

cd frontend && cp .env.example .env
npm install && npm run dev

## :key: Credenciais de acesso para teste

| Papel | E-mail | Senha |
| --- | --- | --- |
| Administrador | <admin@elorepx.com> | Admin@123 |
| Professor | <professor@elorepx.com> | Professor@123 |
| Estudante | <aluno@elorepx.com> | Aluno@123 |
| Visitante | não precisa de login | não se aplica |

## :robot: Uso de ferramentas de Inteligência Artificial

> Usei o Claude (Anthropic) para: (1) comparar o código do Elorepx com os requisitos da disciplina e listar o que faltava; (2) gerar uma tabela de requisitos para a migração (em especial Supabase); (3) ajudar a debugar alguns erros e organizar o código também com apoio do gemini.

## :construction: Maiores dificuldades encontradas

A maior dificuldade foi a migração do Supabase Auth para um sistema JWT próprio e do Postgres para o SQLite. Ter que ir em códigos frontend alterando o cunsmo do postgre (usando supabase) para o SQLite foi um pouco trabalhoso.

## :warning: Limitações conhecidas

o banco usa `synchronize: true` em vez de migrations; o token fica no `localStorage`; o limite diário de uso de IA é guardado em memória e zera ao reiniciar; Algumas funcionalidades, em especial as que dependem de LLM não estão funcionando corretamente, mas podem ser vistas na página desenvolvida para o TCC (<https://github.com/Daniel145l/elorepx>).

<!-- kit:fim-secoes-genericas -->

## :desktop_computer: Tecnologias e frameworks utilizados

**Frontend:**

Vue 3 (Composition API), Vue Router, Pinia, TypeScript, Tailwind CSS, Vite, lucide-vue-next.

**Backend:**

Node.js, Express 5, TypeScript, TypeORM, SQLite (better-sqlite3), JWT (jsonwebtoken), bcryptjs, Zod, express-rate-limit, swagger-ui-express, `tsx`, `node:test`. IA e conteúdo externo: API da NASA e um LLM (Gemini ou DeepSeek, configurável por variável de ambiente).

## :shipit: Operações implementadas para cada entidade da aplicação

| Entidade | Criação | Leitura | Atualização | Remoção |
| --- | --- | --- | --- | --- |
| Olimpiada | X (admin) | X (pública) | X (admin) | X (admin) |
| Questao | X (professor, admin) | X (professor, admin) | X (autor, admin) | X (autor, admin) |
| Cientista | X (admin) | X (pública) | X (admin) | X (admin) |
| RelatoAluno | X (admin) | X (pública) | X (admin) | X (admin) |
| User | X (cadastro) | X (admin, e o próprio perfil) | X (papel, admin) | X (admin) |
| TentativaResposta | X (ao corrigir) | | | |
| Medalha e UsuarioMedalha | X (automática) | X (perfil) | | |
| Missao e UsuarioMissao | X (progresso) | X | X (progresso) | |
| Feedback | X | X (admin) | | |

## :neckbeard: Rotas da API REST utilizadas

| Método HTTP | URL |
| --- | --- |
| POST | api/auth/register |
| POST | api/auth/login |
| POST | api/auth/logout |
| GET | api/auth/me |
| GET, POST | api/olimpiadas |
| GET, PUT, DELETE | api/olimpiadas/:id |
| GET, POST | api/cientistas |
| GET, PUT, DELETE | api/cientistas/:id |
| GET, POST | api/relatos |
| GET, PUT, DELETE | api/relatos/:id |
| GET, POST | api/questoes |
| GET, PUT, DELETE | api/questoes/:id |
| GET | api/quiz/niveis |
| GET | api/quiz/questoes |
| POST | api/quiz/corrigir |
| GET | api/perfil |
| GET | api/gamificacao/niveis |
| GET | api/gamificacao/missoes |
| POST | api/ia/curiosidade |
| GET | api/curiosidade-do-dia |
| GET | api/conteudo/nasa/apod |
| GET | api/desempenho/resumo |
| GET | api/desempenho/alunos |
| GET | api/usuarios |
| PATCH | api/usuarios/:id/role |
| DELETE | api/usuarios/:id |
| GET, POST | api/feedback |
