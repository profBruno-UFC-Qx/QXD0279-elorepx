# :package: Entrega Final

## :computer: Como executar o projeto

### Pré-requisitos

* **Node.js** (v20 ou superior; testado em Node.js v24.x) e **npm** instalados na máquina.

* **Git** para clonar o repositório e gerenciar as branches.

* *(Opcional)* Chaves de API caso queira habilitar geração de texto por LLM ou consulta autenticada à NASA (`GEMINI_API_KEY`, `DEEPSEEK_API_KEY`, `NASA_API_KEY`); o projeto também funciona localmente com os valores/fallbacks configurados.

### Passo a passo para rodar localmente

1. **Clone o repositório e acesse a pasta do projeto:**

   ```bash
   git clone https://github.com/profBruno-UFC-Qx/QXD0279-elorepx.git
   cd QXD0279-elorepx
   ```

2. **Configure e inicie o Backend:**

   ```bash
   cd backend
   npm install
   ```

   Crie um arquivo `.env` na pasta `backend/` (com base no `.env.example`):

   ```env
   PORT=3333
   JWT_SECRET=elorepx-dev-secret
   SQLITE_PATH=./database/elorepx.sqlite
   ```

   Inicie o servidor backend em modo de desenvolvimento (ou compile com `npm run build` e rode `npm start`):

   ```bash
   npm run dev
   ```

   Ao iniciar, o TypeORM cria automaticamente o banco SQLite em `backend/database/elorepx.sqlite` e executa o *seed* inicial com usuários de teste, simulados e questões.

3. **Configure e inicie o Frontend (em outro terminal):**

   ```bash
   cd frontend
   npm install
   ```

   Crie um arquivo `.env.local` na pasta `frontend/`:

   ```env
   VITE_API_BASE_URL=http://localhost:3333/api
   ```

   Inicie a aplicação Vue (SPA):

   ```bash
   npm run dev
   ```

   Acesse o endereço exibido no terminal (geralmente `http://localhost:5173`).

## :key: Credenciais de acesso para teste

A aplicação utiliza autenticação baseada em **JWT** (`Bearer token`) com três papéis distintos (`ADMIN`, `EDITOR` e `USER`). As contas abaixo são criadas automaticamente pelo *seed* na inicialização do backend:

* **Administrador (`ADMIN`) — gerencia todos os dados, usuários e papéis:**

  * **E-mail:** `admin@elorepx.edu.br`

  * **Senha:** `Admin@123`

* **Editor / Moderador (`EDITOR`) — gerencia simulados e questões de qualquer autor (curadoria), sem gerenciar usuários/papéis:**

  * **E-mail:** `editor@elorepx.edu.br`

  * **Senha:** `Editor@123`

* **Usuário comum / Estudante (`USER`) — gerencia apenas os próprios dados, simulados e questões (e cria novos registros):**

  * **E-mail:** `aluno@elorepx.edu.br`

  * **Senha:** `Aluno@123`

*(Também é possível criar novas contas de papel `USER` pela tela de cadastro em `/cadastro`.)*

## :robot: Uso de ferramentas de Inteligência Artificial

Sim, utilizei o **Gemini** como assistente de desenvolvimento durante a adaptação do projeto para os requisitos da disciplina. Ele foi utilizado para:

* Mapear os requisitos da disciplina em relação à base existente do Elorepx e planejar a migração para TypeORM + SQLite e arquitetura em camadas (`routes`, `controllers`, `services`, `entities`, `middleware`).

* Auxiliar a implementar e depurar a autenticação JWT, o controle de permissões entre os papéis (`ADMIN`, `EDITOR` e `USER`), os CRUDs (`User`, `Simulado` e `Questao`), os endpoints com paginação e filtragem, e os guardas de rota/store no frontend.

* Diagnosticar e corrigir erros de execução e integração (como configuração de decorators/driver no TypeORM, alinhamento de porta/variáveis de ambiente e ajuste de rotas de conteúdo dinâmico/curiosidade do dia).

## :construction: Maiores dificuldades encontradas

* **Migração da persistência e arquitetura em camadas:** Adaptar um projeto que originalmente utilizava Supabase e rotas diretas para uma estrutura em camadas com TypeORM, SQLite e regras de autorização granulares por papel e autoria.

* **Compatibilidade de ambiente e runtime (TypeScript / ESM / driver SQLite):** Ajustar opções de compilação/execução (`reflect-metadata`, decorators, caminhos ESM e driver compatível com a versão do Node/TypeORM no Windows).

* **Integração entre frontend e backend:** Alinhar portas (`3333` no backend e `5173` no frontend), variáveis de ambiente (`VITE_API_BASE_URL`), estado de sessão no Pinia com JWT e guardas de rota no Vue Router.

## :warning: Limitações conhecidas

* **Sessão JWT stateless:** O logout limpa o token e o estado no frontend e responde ao endpoint `/api/auth/logout`, sem manter uma lista de revogação de tokens expirados antes do prazo no servidor.

* **Sincronização de schema em desenvolvimento:** O `DataSource` está configurado com `synchronize: true` para facilitar a execução local e avaliativa, em vez de gerenciar migrações versionadas manualmente.

* **Dependência de serviços externos em conteúdos dinâmicos:** Os endpoints de conteúdo dinâmico/curiosidade podem depender de conectividade externa ou chaves de API configuradas no `.env` (com fallbacks quando indisponíveis).

* **Curiosidade do dia e API da NASA fora do ar:** Essas funcionalidades quebraram na transição, não foi possível corrigir a tempo.

## :desktop_computer: Tecnologias e frameworks utilizados

**Frontend:**

* Vue 3 (Composition API)

* TypeScript

* Vue Router

* Pinia

* Vite

* Tailwind CSS

**Backend:**

* Node.js e Express

* TypeScript

* TypeORM e SQLite (`better-sqlite3` / `sql.js`)

* JSON Web Token (`jsonwebtoken`) e `bcryptjs`

* `cors` e `dotenv`

## :shipit: Operações implementadas para cada entidade da aplicação

| Entidade | Criação | Leitura | Atualização | Remoção |
| :---: | :---: | :---: | :---: | :---: |
| `User` | X | X | X | X |
| `Simulado` | X | X | X | X |
| `Questao` *(dependente de `Simulado`)* | X | X | X | X |

> `Questao` depende obrigatoriamente de `Simulado` (`simuladoId` / relacionamento `@ManyToOne` com exclusão em cascata), atendendo ao requisito de CRUD em entidades dependentes, além do CRUD completo de `User` e `Simulado`.

## :neckbeard: Rotas da API REST utilizadas

| Método HTTP | URL |
| :---: | --- |
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| POST | `/api/auth/logout` |
| GET | `/api/auth/me` |
| GET | `/api/auth/users` |
| PUT | `/api/auth/users/:id` |
| PATCH | `/api/auth/users/:id/role` |
| DELETE | `/api/auth/users/:id` |
| GET | `/api/simulados` *(suporta paginação `?page=&limit=` e filtros `?olimpiada=&tema=&dificuldade=`)* |
| GET | `/api/simulados/:id` |
| POST | `/api/simulados` |
| PUT | `/api/simulados/:id` |
| DELETE | `/api/simulados/:id` |
| GET | `/api/simulados/:simuladoId/questoes` |
| POST | `/api/simulados/:simuladoId/questoes` |
| PUT | `/api/simulados/questoes/:id` |
| DELETE | `/api/simulados/questoes/:id` |
| GET | `/api/conteudo/nasa/apod` |
| GET | `/api/curiosidade-do-dia` |
