const assert = require("node:assert/strict");
const { When, Then } = require("@cucumber/cucumber");

When("eu consulto os totais do orçamento", async function () {
  await this.executar("GET", "/orcamentos/#orcamento/totais");
});

Then("o total geral deve ser {float}", function (esperado) {
  assert.equal(this.resposta.status, 200, JSON.stringify(this.resposta.body));
  assert.equal(this.resposta.body.totalGeral, esperado);
});

Then("o subtotal dos brinquedos deve ser {float}", function (esperado) {
  assert.equal(this.resposta.body.subtotalBrinquedos, esperado);
});

Then("o total de deslocamento deve ser {float}", function (esperado) {
  assert.equal(this.resposta.body.totalDeslocamento, esperado);
});

Then("o número do orçamento deve seguir o formato {string}", function (formato) {
  // formato "AAAA-NNNN"
  assert.match(this.resposta.body.numero, /^\d{4}-\d{4}$/, `Formato esperado ${formato}`);
});

Then("a locação criada deve ter {int} itens", function (quantidade) {
  assert.equal(this.resposta.body.ItemLocacaos.length, quantidade);
});

Then("o orçamento deve ter sido elaborado pelo usuário logado", async function () {
  const eu = await this.requisitar("GET", "/auth/me");
  assert.equal(this.resposta.body.usuarioId, eu.body.usuario.id);
});

When("o preço do brinquedo {string} passar a ser {int} reais para {int} horas", async function (nome, valor, horas) {
  const lista = await this.comoAdmin("GET", "/brinquedos");
  const brinquedo = lista.find((b) => b.nome === nome);
  await this.comoAdmin("PUT", `/brinquedos/${brinquedo.id}/precos`, { precos: [{ duracaoHoras: horas, valor }] });
});
