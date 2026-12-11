const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { Given, When, Then } = require("@cucumber/cucumber");
const { Usuario } = require("../../src/models");
const { hashSenha } = require("../../src/utils/hash");
const { secret } = require("../../src/config/auth");
const { ADMIN } = require("../support/dados");

// ---------- Dado ----------
Given("que existe um usuário cadastrado", function () {
  // O usuário administrador já é criado pelo hook "Before" (features/support/hooks.js)
  this.usuarioCadastrado = ADMIN;
});

Given("que existe um usuário inativo com e-mail {string} e senha {string}", async function (email, senha) {
  await Usuario.create({ nome: "Inativo", email, perfil: "OPERADOR", ativo: false, senhaHash: await hashSenha(senha) });
});

Given("que o usuário não está autenticado", function () {
  this.token = null;
});

Given("que estou autenticado como administrador", async function () {
  this.token = await this.tokenDo("admin");
});

Given("que estou autenticado como usuário comum", async function () {
  this.token = await this.tokenDo("operador");
});

Given("que o usuário possui um token inválido", function () {
  this.token = "isto.nao.e-um-token";
});

Given("que o usuário possui um token expirado", function () {
  this.token = jwt.sign({ perfil: "ADMIN" }, secret, { subject: "1", expiresIn: -60 });
});

Given("que o usuário possui um token assinado com outro segredo", function () {
  this.token = jwt.sign({ perfil: "ADMIN" }, "outro-segredo", { subject: "1", expiresIn: "1h" });
});

// ---------- Quando ----------
When("eu me cadastro com nome {string}, e-mail {string} e senha {string}", async function (nome, email, senha) {
  await this.executar("POST", "/auth/register", { nome, email, senha });
});

When("eu me cadastro informando o perfil {string}", async function (perfil) {
  await this.executar("POST", "/auth/register", {
    nome: "Espertinho",
    email: "espertinho@teste.com",
    senha: "senha123",
    perfil
  });
});

When("o usuário informar suas credenciais válidas", async function () {
  await this.executar("POST", "/auth/login", {
    email: this.usuarioCadastrado.email,
    senha: this.usuarioCadastrado.senha
  });
});

When("o usuário informar uma senha incorreta", async function () {
  await this.executar("POST", "/auth/login", { email: this.usuarioCadastrado.email, senha: "senha-errada" });
});

When("o usuário informar o e-mail {string} e a senha {string}", async function (email, senha) {
  await this.executar("POST", "/auth/login", { email, senha });
});

When("o usuário tentar fazer login sem informar as credenciais", async function () {
  await this.executar("POST", "/auth/login", {});
});

When("tentar acessar uma rota protegida", async function () {
  await this.executar("GET", "/clientes");
});

// ---------- Então ----------
Then("o sistema deve autenticar o usuário", function () {
  assert.equal(this.resposta.status, 200, JSON.stringify(this.resposta.body));
  assert.ok(this.resposta.body.usuario, "A resposta deveria trazer os dados do usuário");
});

Then("retornar um token JWT", function () {
  const { token } = this.resposta.body;
  assert.ok(token, "A resposta deveria trazer um token");
  assert.equal(token.split(".").length, 3, "Um JWT tem 3 partes separadas por ponto");
  const payload = jwt.verify(token, secret); // lança erro se a assinatura não for válida
  assert.ok(payload.sub, "O token deveria identificar o usuário (sub)");
  assert.ok(payload.exp, "O token deveria ter data de expiração");
});

Then("o sistema deve retornar erro de autenticação", function () {
  assert.equal(this.resposta.status, 401);
  assert.equal(this.resposta.body.erro, "E-mail ou senha inválidos");
});

Then("o usuário criado deve ter o perfil {string}", function (perfil) {
  assert.equal(this.resposta.body.usuario.perfil, perfil);
});

Then("a resposta deve trazer o e-mail {string}", function (email) {
  assert.equal(this.resposta.body.usuario.email, email);
});
