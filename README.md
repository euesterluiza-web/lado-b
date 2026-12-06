# Lado B — Diário Musical

O Lado B é uma aplicação web de diário musical para registrar escutas, avaliar álbuns e organizar uma coleção pessoal. A plataforma possui um catálogo compartilhado entre os usuários.

## Tecnologias

**Backend:** Node.js, Express 5, PostgreSQL, JWT e bcrypt.

**Frontend:** React 19, Vite 8, JavaScript e CSS.

**Segurança:** Helmet e express-rate-limit.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Catálogo musical compartilhado.
- Busca e cadastro de álbuns.
- Registro de escutas com observações.
- Avaliações com notas de 1 a 5 e comentários.
- Criação, edição e exclusão de avaliações.
- Coleção pessoal de álbuns.
- Área administrativa para consulta de usuários.
- Exibição de capas quando disponíveis.

## Arquitetura

O backend utiliza três camadas:

- Routes: recebem as requisições HTTP.
- Services: aplicam as regras de negócio e validações.
- Repositories: executam as operações no PostgreSQL.

Middlewares controlam autenticação, autorização administrativa e tratamento de erros.

## Banco de dados

O PostgreSQL utiliza seis tabelas principais: usuarios, artistas, albuns, escutas, avaliacoes e colecao.

O esquema contém chaves primárias e estrangeiras, restrições NOT NULL, UNIQUE e CHECK, índices, consultas parametrizadas e relacionamentos entre as tabelas.

## Regras de negócio

1. Cada usuário pode avaliar um álbum uma única vez.
2. As notas das avaliações devem estar entre 1 e 5.
3. Um usuário não pode salvar o mesmo álbum duas vezes na coleção.
4. O catálogo é compartilhado entre os usuários.
5. Escutas, avaliações e coleções pertencem ao usuário autenticado.
6. O cadastro público cria usuários com o papel padrão de ouvinte.

## Segurança

- Senhas protegidas com hash bcrypt.
- Autenticação por JWT.
- Rotas protegidas por middleware.
- Autorização específica para administradores.
- Helmet para cabeçalhos HTTP de segurança.
- Limitação de tentativas de login.
- Consultas SQL parametrizadas.
- Tratamento centralizado de erros.

## Requisitos

- Node.js e npm.
- PostgreSQL.
- Banco de dados configurado para acesso pela aplicação.

## Configuração do ambiente

1. Clone o repositório:

   git clone https://github.com/euesterluiza-web/lado-b.git

2. Entre na pasta do projeto:

   cd lado-b

3. Instale as dependências do backend:

   npm install

4. Instale as dependências do frontend:

   cd frontend
   npm install
   cd ..

5. Crie um arquivo .env na raiz, utilizando .env.example como referência:

   PORT=3000
   DB_HOST=localhost
   DB_PORT=5433
   DB_NAME=lado_b
   DB_USER=lado_b_user
   DB_PASSWORD=sua_senha
   JWT_SECRET=uma_chave_secreta_forte

6. Crie o banco de dados PostgreSQL com o nome configurado no arquivo .env.

7. Execute o esquema do banco:

   psql -h localhost -p 5433 -U lado_b_user -d lado_b -f database/schema.sql

8. Insira os álbuns iniciais:

   npm run seed

O seed disponibiliza álbuns de Maria Bethânia, Liniker e Belchior.

## Execução

Para iniciar o backend em desenvolvimento, na raiz do projeto:

   npm run dev

Para iniciar o backend normalmente:

   npm start

Para iniciar o frontend em desenvolvimento, em outro terminal:

   cd frontend
   npm run dev

Para gerar a versão de produção do frontend, na raiz:

   npm --prefix frontend run build

O Express disponibiliza os arquivos compilados de frontend/dist quando o build está presente.

## Endpoints da API

Todos os endpoints utilizam o prefixo /api.

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /auth/cadastro | Cadastro de usuário |
| POST | /auth/login | Autenticação |
| GET | /albuns | Listagem e busca de álbuns |
| POST | /albuns | Cadastro de álbum |
| GET | /albuns/meus/total | Total de álbuns cadastrados |
| POST | /escutas | Registro de escuta |
| GET | /escutas/minhas | Consulta das próprias escutas |
| POST | /avaliacoes | Criação de avaliação |
| GET | /avaliacoes/minhas | Consulta das próprias avaliações |
| PUT | /avaliacoes/:albumId | Atualização de avaliação |
| DELETE | /avaliacoes/:albumId | Exclusão de avaliação |
| GET | /colecao/minha | Consulta da coleção pessoal |
| POST | /colecao | Adição à coleção |
| DELETE | /colecao/:albumId | Remoção da coleção |
| GET | /protegido/verificar | Verificação de autenticação |
| GET | /admin/usuarios | Consulta administrativa |
| GET | /health | Verificação da API |

As rotas protegidas exigem token JWT. A rota administrativa exige também autorização de administrador.

## Autoria

Projeto acadêmico desenvolvido para a avaliação AP2, com foco em API REST, banco de dados relacional, autenticação, regras de negócio e interface web.
