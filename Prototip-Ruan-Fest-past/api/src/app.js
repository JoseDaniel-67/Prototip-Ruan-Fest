const path = require("path");
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const authRoutes = require("./routes/authRoutes");
const usuarioRoutes = require("./routes/usuarioRoutes");
const clienteRoutes = require("./routes/clienteRoutes");
const escolaRoutes = require("./routes/escolaRoutes");
const localidadeRoutes = require("./routes/localidadeRoutes");
const brinquedoRoutes = require("./routes/brinquedoRoutes");
const servicoRoutes = require("./routes/servicoRoutes");
const orcamentoRoutes = require("./routes/orcamentoRoutes");
const deslocamentoRoutes = require("./routes/deslocamentoRoutes");
const locacaoRoutes = require("./routes/locacaoRoutes");
const itemLocacaoRoutes = require("./routes/itemLocacaoRoutes");

const { autenticar, exigirPerfil, escritaSomenteAdmin } = require("./middlewares/autenticacao");
const { rotaNaoEncontrada, errorHandler } = require("./middlewares/errorHandler");
const openapi = require("./docs/openapi");

const PASTA_FRONTEND = path.resolve(__dirname, "../../frontend");

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

// ---------- Rotas públicas ----------
app.get("/saude", (req, res) => res.json({ status: "ok" }));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: "Ruan Fest API" }));
app.use("/auth", authRoutes); // register e login são públicos; /auth/me exige token

// ---------- Rotas protegidas ----------
// 1º autenticar (tem token válido?)  →  2º autorizar (o perfil pode fazer isso?)
const dados = [autenticar, escritaSomenteAdmin]; // GET: qualquer logado | POST/PUT/DELETE: só ADMIN

app.use("/usuarios", autenticar, exigirPerfil("ADMIN"), usuarioRoutes); // gestão de usuários: só ADMIN
app.use("/clientes", ...dados, clienteRoutes);
app.use("/escolas", ...dados, escolaRoutes);
app.use("/localidades", ...dados, localidadeRoutes);
app.use("/brinquedos", ...dados, brinquedoRoutes);
app.use("/servicos", ...dados, servicoRoutes);
app.use("/orcamentos", ...dados, orcamentoRoutes);
app.use("/deslocamentos", ...dados, deslocamentoRoutes);
app.use("/locacoes", ...dados, locacaoRoutes);
app.use("/itens", ...dados, itemLocacaoRoutes);

// ---------- Frontend (HTML/CSS/JS) servido pela própria API ----------
app.use(express.static(PASTA_FRONTEND));

app.use(rotaNaoEncontrada);
app.use(errorHandler);

module.exports = app;
