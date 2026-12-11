# Ruan Fest – Sistema de Orçamentos de Locação de Brinquedos

Sistema web da **Ruan Fest – Locação de Brinquedos**. Ele organiza o catálogo de brinquedos e serviços e gera **orçamentos** para clientes como a Prefeitura, com valor da locação por escola, taxa de deslocamento e total geral.

Projeto da disciplina **Programação Web II** – IFPB, Curso Técnico em Informática (Prof. Wemerson Porto).

**Grupo:** José Daniel de Lima Araújo · João Pedro Araújo Alcântara · Ruan Jardelino Marinho · Victor Emanuel Alves Paulino

---

## O que o sistema tem

| Item | Como foi feito |
|---|---|
| API REST | Node.js + Express 5, arquitetura em camadas (routes → controllers → services → repositories → models) |
| Banco de dados | SQLite, acessado pelo ORM Sequelize (11 tabelas) |
| Autenticação | Cadastro e login com e-mail e senha; senha com **bcrypt**; sessão com **JWT** |
| Autorização | Perfis **ADMIN** e **OPERADOR**; rotas protegidas por token e por perfil |
| Frontend | HTML, CSS e JavaScript puro, consumindo a API com `fetch` |
| Documentação | Swagger UI em `/docs` |
| Testes | **Cucumber (BDD)** com cenários em Gherkin (63 cenários) |
| Qualidade | ESLint + Prettier |

---

## Estrutura do repositório

```
Prototip-Ruan-Fest-past/
├── api/                          # Backend
│   ├── src/
│   │   ├── app.js                # monta o Express: rotas, proteção, Swagger, frontend
│   │   ├── server.js             # conecta no banco e sobe o servidor
│   │   ├── seed.js               # catálogo, usuários e orçamento de exemplo
│   │   ├── config/               # database.js (SQLite) e auth.js (JWT)
│   │   ├── routes/               # endereços da API
│   │   ├── controllers/          # recebem a requisição e respondem (HTTP)
│   │   ├── services/             # regras de negócio e validações
│   │   ├── repositories/         # consultas ao banco (Sequelize)
│   │   ├── models/               # tabelas, campos e relações
│   │   ├── middlewares/          # autenticacao.js (JWT + perfis) e errorHandler.js
│   │   ├── utils/                # AppError, hash (bcrypt), validações...
│   │   └── docs/openapi.js       # especificação do Swagger
│   ├── features/                 # testes Cucumber
│   │   ├── *.feature             # cenários em Gherkin (português)
│   │   ├── steps/                # step definitions
│   │   └── support/              # ambiente, World e hooks
│   ├── cucumber.js               # configuração do Cucumber
│   ├── .env.example              # variáveis de ambiente (copie para .env)
│   └── package.json
├── frontend/                     # Interface web (servida pela própria API)
│   ├── index.html  login.html  cadastro.html  painel.html
│   ├── orcamentos.html  orcamento.html  cadastros.html
│   ├── js/                       # api.js, ui.js e um script por página
│   ├── css/style.css
│   ├── imagens/
│   └── prototipo-etapa1/         # protótipo estático da Etapa 1 (histórico)
├── docs/                         # MER, diagrama de classes, evidências dos testes
├── eslint.config.mjs  .prettierrc  package.json
└── README.md
```

---

## Como instalar e executar

**Pré-requisito:** Node.js 20 ou superior (desenvolvido e testado com Node 22).

```bash
# 1. Entre na pasta da API e instale as dependências
cd Prototip-Ruan-Fest-past/api
npm install

# 2. Crie o arquivo de variáveis de ambiente
cp .env.example .env        # no Windows: copy .env.example .env
#    (opcional) edite o .env e troque o JWT_SECRET por um valor seu

# 3. Crie o banco com o catálogo, os usuários e o orçamento de exemplo
npm run seed

# 4. Inicie o servidor
npm start                   # ou: npm run dev (reinicia sozinho ao salvar)
```

Depois, abra no navegador:

| Endereço | O que é |
|---|---|
| http://localhost:3000 | Site (frontend) |
| http://localhost:3000/docs | Documentação Swagger da API |
| http://localhost:3000/saude | Teste rápido: responde `{"status":"ok"}` |

> O frontend é servido pela própria API, então **só é preciso rodar um servidor**.
> Se preferir abrir o frontend em outro servidor (ex.: Live Server), ele se conecta automaticamente à API em `http://localhost:3000` (o CORS está habilitado).

### Usuários de demonstração (criados pelo `npm run seed`)

| Perfil | E-mail | Senha | O que pode fazer |
|---|---|---|---|
| ADMIN | `admin@ruanfest.com` | `Admin@123` | Consultar, cadastrar, editar e excluir; gerenciar usuários |
| OPERADOR | `operador@ruanfest.com` | `Operador@123` | Somente consultar |

O administrador pode ser alterado pelas variáveis `ADMIN_EMAIL`, `ADMIN_SENHA` e `ADMIN_NOME` do `.env` antes do seed. **Troque essas senhas se for publicar o sistema.**

O seed também cria o orçamento de exemplo **2026-0001** (Dia das Crianças nas Escolas): 13 locações, subtotal **R$ 13.460,00** + deslocamento **R$ 300,00** = **R$ 13.760,00**.

---

## Autenticação e autorização

### Fluxo de autenticação (JWT)

1. O usuário envia e-mail e senha para `POST /auth/login`.
2. A API compara a senha com o hash **bcrypt** guardado no banco. Se estiver certa, devolve um **token JWT** (assinado com `JWT_SECRET`, validade padrão de 8 horas).
3. O frontend guarda o token no navegador e o envia em toda requisição: `Authorization: Bearer <token>`.
4. O middleware `autenticar` valida a assinatura e a validade do token e confere no banco se o usuário ainda existe e está ativo. Se algo falhar, responde **401**.
5. Quando o token expira, o frontend volta para a tela de login.

### Quem pode o quê

| Rota | Sem login | OPERADOR | ADMIN |
|---|:-:|:-:|:-:|
| `POST /auth/register`, `POST /auth/login` | ✅ | ✅ | ✅ |
| `GET /auth/me` | 401 | ✅ | ✅ |
| `GET` em clientes, escolas, localidades, brinquedos, serviços, orçamentos, locações, deslocamentos | 401 | ✅ | ✅ |
| `POST`, `PUT`, `DELETE` nesses recursos | 401 | **403** | ✅ |
| Qualquer rota de `/usuarios` | 401 | **403** | ✅ |

Decisões de segurança:

- O cadastro público **sempre cria OPERADOR**. Só um administrador cria outro administrador.
- A resposta de login não revela se o e-mail existe ("E-mail ou senha inválidos").
- O hash da senha **nunca** sai da API (nem nas listagens).
- O administrador não consegue excluir a si mesmo nem remover o próprio perfil ADMIN.
- O orçamento é gravado em nome do usuário logado (o id vem do token, não do corpo da requisição).
- O frontend também esconde botões que o perfil não pode usar, mas **quem garante a segurança é a API**.

---

## Endpoints principais

A lista completa, com exemplos de corpo e respostas, está no **Swagger: http://localhost:3000/docs**. Para testar rotas protegidas lá: faça `POST /auth/login`, copie o `token`, clique em **Authorize** e cole.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/register` | Cadastro de usuário (perfil OPERADOR) |
| POST | `/auth/login` | Login, devolve o token JWT |
| GET | `/auth/me` | Dados do usuário logado |
| GET / POST | `/clientes`, `/escolas`, `/localidades`, `/brinquedos`, `/servicos` | Listar / cadastrar |
| GET / PUT / DELETE | `/clientes/:id` (e demais recursos) | Consultar / editar / excluir |
| PUT | `/brinquedos/:id/precos` | Definir preços por duração |
| GET / POST | `/orcamentos` | Listar / criar orçamento |
| GET / PUT / DELETE | `/orcamentos/:id` | Consultar / editar / excluir |
| GET | `/orcamentos/:id/totais` | Subtotal, deslocamento e total geral |
| GET | `/orcamentos/:id/totais-por-escola` | Total de cada escola |
| GET / POST | `/orcamentos/:id/locacoes` | Listar / criar locação (já gera os itens padrão) |
| GET / PUT / DELETE | `/locacoes/:id` | Consultar / editar / excluir locação |
| POST | `/locacoes/:id/itens` | Adicionar item (brinquedo **ou** serviço) |
| PUT / DELETE | `/itens/:id` | Editar / excluir item |
| GET / POST | `/orcamentos/:id/deslocamentos` | Listar / cadastrar viagem |
| GET / PUT / DELETE | `/deslocamentos/:id` | Consultar / editar / excluir viagem |
| GET / POST / PUT / DELETE | `/usuarios` | Gestão de usuários (somente ADMIN) |

**Respostas de erro** seguem sempre o formato `{ "erro": "mensagem" }` (validações trazem também `detalhes`):

| Status | Quando acontece |
|---|---|
| 400 | Dado inválido ou faltando |
| 401 | Sem token, token inválido/expirado ou login incorreto |
| 403 | Usuário sem permissão para a operação |
| 404 | Registro ou rota não encontrada |
| 409 | Valor repetido ou registro em uso (ex.: excluir cliente que tem orçamento) |
| 500 | Erro interno |

---

## Frontend

| Página | O que faz |
|---|---|
| `index.html` | Página inicial (pública) |
| `login.html` / `cadastro.html` | Entrar e criar conta, com validação e mensagens de erro |
| `painel.html` | Resumo: contagens e orçamentos recentes |
| `orcamentos.html` | Lista de orçamentos com total; criar, editar e excluir |
| `orcamento.html?id=` | Detalhe: totais, total por escola, deslocamentos, locações e itens (cadastro, edição e exclusão) |
| `cadastros.html?recurso=` | CRUD de clientes, escolas, localidades, brinquedos (com preços), serviços e usuários |

O estado de login fica em `js/api.js` (objeto `Auth`). Toda página restrita chama `UI.proteger()`, que manda para o login quem não estiver autenticado e bloqueia a tela de usuários para quem não é ADMIN. Mensagens de sucesso, erro e validação aparecem no topo de cada tela.

O protótipo estático da Etapa 1 foi mantido em `frontend/prototipo-etapa1/`.

---

## Testes automatizados (Cucumber / BDD)

```bash
cd Prototip-Ruan-Fest-past/api
npm test
```

Os testes sobem a aplicação em memória (com **banco SQLite em memória**, sem tocar nos seus dados) e fazem requisições reais às rotas, passando por controllers, services, repositories e banco.

| Feature | Cenários | O que verifica |
|---|:-:|---|
| `autenticacao.feature` | 15 | Cadastro, login (sucesso e falhas), token inválido/expirado/falso, usuário inativo, `/auth/me` |
| `autorizacao.feature` | 12 | ADMIN x OPERADOR em exclusão, cadastro, edição, gestão de usuários, 401 x 403 |
| `clientes.feature` | 11 | CRUD completo, validações, 404, 409 |
| `brinquedos.feature` | 6 | CRUD, preços por duração, validações |
| `orcamentos.feature` | 19 | Fluxo completo: orçamento, locação, itens padrão, deslocamento, totais, preço congelado, cascata |
| **Total** | **63** | **404 passos** |

Como os testes são independentes: antes de **cada cenário** o banco é recriado e só dois usuários conhecidos (admin e operador) existem. Por isso a ordem não importa (`npx cucumber-js --order random` também passa) e um cenário pode rodar sozinho (`npx cucumber-js --name "Login realizado com sucesso"`).

**Evidências da execução** (versionadas em `docs/`):

- `docs/evidencias-testes.txt`: saída completa, cenário por cenário e passo a passo
- `docs/relatorio-cucumber.html`: relatório em HTML (abra no navegador)

Exemplo de cenário (`features/autenticacao.feature`):

```gherkin
Cenário: Login com senha incorreta
  Dado que existe um usuário cadastrado
  Quando o usuário informar uma senha incorreta
  Então o sistema deve retornar erro de autenticação
```

---

## Qualidade de código

Na raiz de `Prototip-Ruan-Fest-past/`:

```bash
npm install          # instala ESLint e Prettier
npm run lint         # verifica o código com o ESLint
npm run format       # formata os arquivos com o Prettier
```

---

## Variáveis de ambiente (`api/.env`)

| Variável | Para que serve | Padrão |
|---|---|---|
| `PORT` | Porta do servidor | `3000` |
| `JWT_SECRET` | Segredo que assina os tokens. **Troque!** Em produção (`NODE_ENV=production`) é obrigatório | segredo aleatório temporário |
| `JWT_EXPIRES_IN` | Validade do token (`15m`, `8h`, `1d`) | `8h` |
| `DB_LOGGING` | Mostra o SQL no terminal | `false` |
| `CORS_ORIGIN` | Origem permitida no CORS | `*` |
| `ADMIN_NOME`, `ADMIN_EMAIL`, `ADMIN_SENHA` | Administrador criado pelo `npm run seed` | veja acima |

O arquivo `.env` **não** vai para o GitHub (está no `.gitignore`); o `.env.example` sim.

---

## Modelagem

- MER: `docs/mer.png` (fonte em `docs/mer.mmd`)
- Diagrama de classes: `docs/diagrama-classes.png` (fonte em `docs/classes.mmd`)
- Descrição do problema: `docs/DESCRIÇÃO DO PROBLEMA.pdf`

![MER](Prototip-Ruan-Fest-past/docs/mer.png)

### Regras de negócio

- Toda locação inclui: Pula-pula pequeno, Pula-pula grande, Multi Park, Tobogã, Pipoca e Algodão doce.
- Duração padrão de **2 horas**; **3 horas** para as escolas definidas pelo cliente. Pipoca e algodão doce mantêm o mesmo valor em qualquer duração.
- A **taxa de deslocamento** (carro de transporte de terceiros) é cobrada por viagem, aparece separada dos brinquedos e só entra no total geral. Se o valor ainda não foi definido, fica em branco ("a informar").
- Os preços são **congelados** em cada item do orçamento: alterar a tabela de preços não muda orçamentos antigos.
- Não pode haver duas locações da mesma escola, na mesma data e turno, no mesmo orçamento.
- O total é **sempre calculado**, nunca gravado.
- Criar uma locação e seus itens padrão acontece numa **transação**: se algo falhar, nada é gravado.

### Tabela de preços de referência

| Brinquedo | 2 h | 3 h |
|---|---|---|
| Pula-pula pequeno (2,44 m) | R$ 120,00 | R$ 140,00 |
| Pula-pula grande (4,27 m) | R$ 140,00 | R$ 160,00 |
| Multi Park | R$ 200,00 | R$ 250,00 |
| Tobogã Premium | R$ 200,00 | R$ 250,00 |

| Serviço extra | Quantidade | Valor |
|---|---|---|
| Algodão doce | 120 unidades | R$ 150,00 |
| Pipoca | 200 unidades | R$ 150,00 |
| Máquina de crepe | durante o evento | R$ 150,00 |

---

## Limitações conhecidas

- O token JWT fica no `localStorage` do navegador. É simples e comum em projetos acadêmicos, mas fica exposto se houver uma falha de XSS (por isso o frontend escapa todo texto exibido). Em produção, o ideal seria cookie `HttpOnly`.
- Não há renovação de token (*refresh token*): ao expirar, é preciso entrar de novo.
- Não há limite de tentativas de login (*rate limiting*).
- As tabelas são criadas por `sequelize.sync()`, sem *migrations*.
- A exportação do orçamento em PDF ainda não foi implementada.
