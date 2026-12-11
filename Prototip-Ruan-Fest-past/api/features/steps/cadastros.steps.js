const { Given } = require("@cucumber/cucumber");
const { seedCatalogo } = require("../../src/seed");

// ---------- Preparação de dados (feita pela própria API, como administrador) ----------

Given("que existe um cliente chamado {string}", async function (nome) {
  const cliente = await this.comoAdmin("POST", "/clientes", { nome, tipo: "PREFEITURA" });
  this.ids.cliente = cliente.id;
});

Given("que existe uma escola chamada {string}", async function (nome) {
  const escola = await this.comoAdmin("POST", "/escolas", { nome });
  this.ids.escola = escola.id;
});

Given("que existe uma localidade chamada {string}", async function (nome) {
  const localidade = await this.comoAdmin("POST", "/localidades", { nome, tipoEspaco: "QUADRA" });
  this.ids.localidade = localidade.id;
});

Given("que existe um brinquedo chamado {string}", async function (nome) {
  const brinquedo = await this.comoAdmin("POST", "/brinquedos", { nome });
  this.ids.brinquedo = brinquedo.id;
});

// Cadastra Pula-pula pequeno/grande, Multi Park, Tobogã, Pipoca, Algodão doce e seus preços
Given("que o catálogo de brinquedos e serviços está cadastrado", async function () {
  await seedCatalogo();
});

Given("que existe um orçamento para esse cliente", async function () {
  const orcamento = await this.comoAdmin("POST", "/orcamentos", {
    clienteId: this.ids.cliente,
    titulo: "Orçamento de teste",
    dataEmissao: "2026-10-01"
  });
  this.ids.orcamento = orcamento.id;
});

Given(
  "que existe uma locação dessa escola em {string} no turno {string} com duração de {int} horas",
  async function (dataEvento, turno, duracaoHoras) {
    const locacao = await this.comoAdmin("POST", `/orcamentos/${this.ids.orcamento}/locacoes`, {
      escolaId: this.ids.escola,
      localidadeId: this.ids.localidade,
      dataEvento,
      turno,
      qtdAlunos: 30,
      duracaoHoras
    });
    this.ids.locacao = locacao.id;
  }
);

Given("que existe um deslocamento de {int} reais neste orçamento", async function (valor) {
  const deslocamento = await this.comoAdmin("POST", `/orcamentos/${this.ids.orcamento}/deslocamentos`, {
    localidadeId: this.ids.localidade,
    dataDeslocamento: "2026-10-02",
    descricao: "Transporte",
    valor
  });
  this.ids.deslocamento = deslocamento.id;
});

Given("que existe um segundo orçamento para esse cliente", async function () {
  const orcamento = await this.comoAdmin("POST", "/orcamentos", {
    clienteId: this.ids.cliente,
    titulo: "Segundo orçamento de teste",
    dataEmissao: "2026-10-05"
  });
  this.ids.orcamento2 = orcamento.id;
});
