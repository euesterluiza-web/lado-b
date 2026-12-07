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
- Exclusão administrativa de álbuns sem vínculos.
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
- Limitação de tentativas de login e cadastro (rate limiting).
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
| DELETE | /albuns/:id | Exclusão administrativa de álbum sem vínculos |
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

As rotas protegidas exigem token JWT. As rotas administrativas exigem também o papel `administrador` no usuário autenticado.

## Perfis de acesso

**Ouvinte**
- Consultar e pesquisar o catálogo compartilhado.
- Cadastrar álbuns.
- Registrar escutas.
- Criar, consultar, atualizar e excluir suas próprias avaliações.
- Adicionar e remover álbuns da própria coleção.

**Administrador**
- Acessar as funcionalidades de ouvinte.
- Consultar os usuários cadastrados.
- Excluir álbuns do catálogo, respeitando as restrições de relacionamento do banco.

O cadastro público atribui automaticamente o papel `ouvinte`. O formulário público não permite escolher o papel de administrador.

## Relacionamentos do banco de dados

- Um artista pode possuir vários álbuns.
- Um usuário pode cadastrar vários álbuns; o vínculo com o criador é opcional.
- Um usuário pode registrar várias escutas, avaliar vários álbuns e salvar vários álbuns na coleção.
- As tabelas `escutas`, `avaliacoes` e `colecao` possuem chaves estrangeiras para `usuarios` e `albuns`.

O esquema utiliza chaves primárias e estrangeiras, restrições `NOT NULL`, `UNIQUE` e `CHECK`, índices e consultas parametrizadas. Triggers e índices únicos também ajudam a evitar duplicatas de artistas e álbuns considerando diferenças de acentuação e capitalização.

## Regras de negócio e implementação

**Regra 1 — Avaliação individual:** cada usuário pode avaliar determinado álbum uma única vez. A avaliação pode ser atualizada ou excluída pelo próprio usuário.

Implementação:
- `src/services/avaliacaoService.js`
- `src/repositories/avaliacaoRepository.js`
- `src/routes/avaliacaoRoutes.js`
- Restrição `UNIQUE (usuario_id, album_id)` na tabela `avaliacoes`.

**Regra 2 — Coleção individual:** cada usuário pode salvar determinado álbum apenas uma vez na própria coleção.

Implementação:
- `src/services/colecaoService.js`
- `src/repositories/colecaoRepository.js`
- `src/routes/colecaoRoutes.js`
- Restrição `UNIQUE (usuario_id, album_id)` na tabela `colecao`.

As notas de avaliação também são limitadas ao intervalo de 1 a 5. Escutas, avaliações e coleções são vinculadas ao usuário autenticado.

## Contrato da API: permissões e respostas

Todos os endpoints utilizam o prefixo `/api`.

| Método | Endpoint | Acesso | Sucesso |
|---|---|---|---|
| POST | `/auth/cadastro` | Público | 201 |
| POST | `/auth/login` | Público | 200 |
| GET | `/albuns` | Autenticado | 200 |
| POST | `/albuns` | Autenticado | 201 |
| DELETE | `/albuns/:id` | Administrador | 200 |
| GET | `/albuns/meus/total` | Autenticado | 200 |
| POST | `/escutas` | Autenticado | 201 |
| GET | `/escutas/minhas` | Autenticado | 200 |
| POST | `/avaliacoes` | Autenticado | 201 |
| GET | `/avaliacoes/minhas` | Autenticado | 200 |
| PUT | `/avaliacoes/:albumId` | Autenticado | 200 |
| DELETE | `/avaliacoes/:albumId` | Autenticado | 204 |
| GET | `/colecao/minha` | Autenticado | 200 |
| POST | `/colecao` | Autenticado | 201 |
| DELETE | `/colecao/:albumId` | Autenticado | 204 |
| GET | `/protegido/verificar` | Autenticado | 200 |
| GET | `/admin/usuarios` | Administrador | 200 |
| GET | `/health` | Público | 200 |

Códigos de resposta utilizados pela API:
- `200`: operação realizada com sucesso.
- `201`: registro criado.
- `204`: registro excluído sem conteúdo de resposta.
- `400`: dados inválidos ou regra de negócio não atendida.
- `401`: ausência de autenticação ou token inválido.
- `403`: usuário sem permissão.
- `404`: recurso não encontrado.
- `409`: conflito, como registro duplicado.
- `429`: limite de tentativas excedido.
- `500`: erro interno inesperado.

Os códigos de erro dependem da validação e do resultado de cada operação.

## Medidas de segurança e arquivos relacionados

- Hash de senhas com bcrypt: `src/services/authService.js`.
- Autenticação JWT: `src/middlewares/authMiddleware.js`.
- Autorização administrativa: `src/middlewares/adminMiddleware.js`.
- Proteção das rotas: arquivos em `src/routes/`.
- Limitação de tentativas de login e cadastro: `src/routes/authRoutes.js`.
- Cabeçalhos de segurança com Helmet: `src/app.js`.
- Consultas SQL parametrizadas: arquivos em `src/repositories/`.
- Tratamento centralizado de erros: `src/middlewares/errorHandler.js`.

As operações pessoais utilizam o identificador do usuário autenticado para restringir o acesso aos próprios registros.

## Acesso administrativo para avaliação

O cadastro pela interface cria usuários com o perfil `ouvinte`. Para avaliar as funcionalidades administrativas, o avaliador pode promover sua própria conta:

1. Inicie a aplicação e o banco de dados.
2. Cadastre uma conta pela tela de cadastro.
3. Acesse o PostgreSQL com uma conta autorizada a alterar os usuários.
4. Execute o comando abaixo, substituindo o e-mail pelo endereço cadastrado:

```sql
UPDATE usuarios
SET papel = 'administrador'
WHERE email = 'seu-email@exemplo.com';

SELECT email, papel
FROM usuarios
WHERE email = 'seu-email@exemplo.com';
```

5. Confirme que o perfil retornado é `administrador`.
6. Saia da aplicação e entre novamente para renovar o token de autenticação.

Esse procedimento não exige o compartilhamento de senhas administrativas no repositório.

## Limitações conhecidas

- A aplicação depende de um banco PostgreSQL configurado e acessível.
- A exibição de capas depende da disponibilidade de imagens e endereços externos.
- O projeto ainda não possui uma suíte de testes automatizados configurada no script `npm test`.

## Autoria

Projeto acadêmico desenvolvido para a avaliação AP2, com foco em API REST, banco de dados relacional, autenticação, regras de negócio e interface web.
