const assert = require("node:assert/strict");
const { When, Then } = require("@cucumber/cucumber");

// ---------- Passos genéricos de HTTP, usados por todas as features ----------

When("eu faço uma requisição {word} para {string}", async function (metodo, url) {
  await this.executar(metodo, url);
});

When("eu faço uma requisição {word} para {string} com o corpo:", async function (metodo, url, docString) {
  const corpo = JSON.parse(this.resolver(docString));
  await this.executar(metodo, url, corpo);
});

Then("o sistema deve retornar status HTTP {int}", function (status) {
  assert.equal(
    this.resposta.status,
    status,
    `Esperava ${status} mas veio ${this.resposta.status}: ${JSON.stringify(this.resposta.body)}`
  );
});

Then("a resposta deve conter o campo {string} com o valor {string}", function (campo, valor) {
  assert.equal(String(this.resposta.body[campo]), this.resolver(valor));
});

Then("a resposta deve ser uma lista com {int} item/itens", function (quantidade) {
  assert.ok(Array.isArray(this.resposta.body), "A resposta deveria ser uma lista");
  assert.equal(this.resposta.body.length, quantidade);
});

Then("a mensagem de erro deve conter {string}", function (trecho) {
  const mensagem = JSON.stringify(this.resposta.body);
  assert.ok(mensagem.includes(trecho), `"${trecho}" não encontrado em ${mensagem}`);
});

Then("a resposta não deve conter nenhuma senha", function () {
  const texto = JSON.stringify(this.resposta.body).toLowerCase();
  assert.ok(!texto.includes("senha"), `A resposta expôs dados de senha: ${texto}`);
  assert.ok(!texto.includes("$2"), "A resposta expôs um hash bcrypt");
});
