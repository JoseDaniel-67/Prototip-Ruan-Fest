// =====================================================================
// orcamento.js - detalhe de um orçamento: totais, deslocamentos,
// locações e itens. Consultar é liberado a todos; alterar só para ADMIN.
// =====================================================================

const orcamentoId = new URLSearchParams(window.location.search).get("id");
const admin = Auth.ehAdmin();

let orcamento = null; // orçamento completo (com locações, itens e deslocamentos)
let totais = null; // { subtotalBrinquedos, totalDeslocamento, totalGeral }
let totaisEscola = [];
const catalogo = { escolas: [], localidades: [], brinquedos: [], servicos: [] };

// ids em edição (null = criando um novo)
const editando = { locacao: null, deslocamento: null, item: null };

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------
// Carregamento de dados
// ---------------------------------------------------------------------
async function carregar() {
  try {
    [orcamento, totais, totaisEscola] = await Promise.all([
      Api.get(`/orcamentos/${orcamentoId}`),
      Api.get(`/orcamentos/${orcamentoId}/totais`),
      Api.get(`/orcamentos/${orcamentoId}/totais-por-escola`)
    ]);
    desenhar();
  } catch (erro) {
    UI.erro(erro);
    if (erro.status === 404) setTimeout(() => (window.location.href = "orcamentos.html"), 1500);
  }
}

async function carregarCatalogo() {
  // só o administrador precisa dos catálogos (para preencher os formulários)
  [catalogo.escolas, catalogo.localidades, catalogo.brinquedos, catalogo.servicos] = await Promise.all([
    Api.get("/escolas"),
    Api.get("/localidades"),
    Api.get("/brinquedos"),
    Api.get("/servicos")
  ]);
}

// ---------------------------------------------------------------------
// Desenho da tela
// ---------------------------------------------------------------------
function totalDaLocacao(locacao) {
  return (locacao.ItemLocacaos || []).reduce((soma, i) => soma + i.quantidade * Number(i.valorUnitario), 0);
}

function desenhar() {
  $("titulo").textContent = `Orçamento ${orcamento.numero}`;
  document.title = `Orçamento ${orcamento.numero} - Ruan Fest`;

  $("info").innerHTML = `
        <p><strong>${UI.esc(orcamento.titulo)}</strong> <span class="selo selo-${UI.esc(orcamento.status)}">${UI.esc(orcamento.status)}</span></p>
        <p>Cliente: ${UI.esc(orcamento.Cliente ? orcamento.Cliente.nome : "")}</p>
        <p>Emissão: ${UI.data(orcamento.dataEmissao)}${orcamento.Usuario ? " · Elaborado por: " + UI.esc(orcamento.Usuario.nome) : ""}</p>
        ${orcamento.observacoes ? `<p>Observações: ${UI.esc(orcamento.observacoes)}</p>` : ""}`;

  $("totais").innerHTML = [
    [totais.subtotalBrinquedos, "Subtotal dos brinquedos e serviços", ""],
    [totais.totalDeslocamento, "Deslocamento", ""],
    [totais.totalGeral, "TOTAL GERAL", "destaque"]
  ]
    .map(
      ([valor, legenda, classe]) =>
        `<div class="cartao-numero ${classe}"><div class="numero">${UI.moeda(valor)}</div><div class="legenda">${legenda}</div></div>`
    )
    .join("");

  $("totaisEscola").innerHTML =
    totaisEscola.length === 0
      ? '<tr><td colspan="2" class="vazio">Nenhuma locação neste orçamento ainda.</td></tr>'
      : totaisEscola
          .map((t) => `<tr><td>${UI.esc(t.escolaNome)}</td><td class="valor">${UI.moeda(t.totalEscola)}</td></tr>`)
          .join("");

  desenharDeslocamentos();
  desenharLocacoes();
}

function desenharDeslocamentos() {
  const lista = orcamento.Deslocamentos || [];
  $("deslocamentos").innerHTML =
    lista.length === 0
      ? '<tr><td colspan="6" class="vazio">Nenhum deslocamento cadastrado.</td></tr>'
      : lista
          .map(
            (d) => `
            <tr>
                <td>${UI.data(d.dataDeslocamento)}</td>
                <td>${UI.esc(d.Localidade ? d.Localidade.nome : "")}</td>
                <td>${UI.esc(d.descricao)}</td>
                <td>${UI.esc(d.prestador)}</td>
                <td class="valor">${d.valor === null ? "a informar" : UI.moeda(d.valor)}</td>
                <td class="acoes">${
                  admin
                    ? `
                    <button class="btn btn-pequeno btn-cinza" data-acao="editar-deslocamento" data-id="${d.id}">Editar</button>
                    <button class="btn btn-pequeno btn-perigo" data-acao="excluir-deslocamento" data-id="${d.id}">Excluir</button>`
                    : ""
                }
                </td>
            </tr>`
          )
          .join("");
}

function desenharLocacoes() {
  const lista = (orcamento.Locacaos || [])
    .slice()
    .sort((a, b) => (a.dataEvento + a.turno).localeCompare(b.dataEvento + b.turno));

  $("locacoes").innerHTML =
    lista.length === 0
      ? '<p class="vazio">Nenhuma locação neste orçamento ainda.</p>'
      : lista
          .map(
            (l) => `
            <section class="locacao">
                <h3>${UI.esc(l.Escola ? l.Escola.nome : "")}</h3>
                <p class="detalhe">
                    ${UI.data(l.dataEvento)} · ${UI.turno(l.turno)}${l.horarioInicio ? " às " + UI.esc(l.horarioInicio) : ""}
                    · ${UI.esc(l.Localidade ? l.Localidade.nome : "")}
                    · ${l.qtdAlunos} alunos · ${l.duracaoHoras}h
                    ${l.Deslocamento ? "· Viagem de " + UI.data(l.Deslocamento.dataDeslocamento) : ""}
                </p>
                <table>
                    <thead><tr><th>Item</th><th>Qtd</th><th class="valor">Valor unit.</th><th class="valor">Subtotal</th><th>Ações</th></tr></thead>
                    <tbody>
                    ${(l.ItemLocacaos || [])
                      .map(
                        (i) => `
                        <tr>
                            <td>${UI.esc(i.Brinquedo ? i.Brinquedo.nome : i.ServicoExtra ? i.ServicoExtra.nome : "")}</td>
                            <td>${i.quantidade}</td>
                            <td class="valor">${UI.moeda(i.valorUnitario)}</td>
                            <td class="valor">${UI.moeda(i.quantidade * Number(i.valorUnitario))}</td>
                            <td class="acoes">${
                              admin
                                ? `
                                <button class="btn btn-pequeno btn-cinza" data-acao="editar-item" data-locacao="${l.id}" data-id="${i.id}">Editar</button>
                                <button class="btn btn-pequeno btn-perigo" data-acao="excluir-item" data-id="${i.id}">Excluir</button>`
                                : ""
                            }
                            </td>
                        </tr>`
                      )
                      .join("")}
                    </tbody>
                </table>
                <p class="total-locacao">Total da locação: ${UI.moeda(totalDaLocacao(l))}</p>
                ${
                  admin
                    ? `
                <button class="btn btn-pequeno btn-cinza" data-acao="editar-locacao" data-id="${l.id}">Editar locação</button>
                <button class="btn btn-pequeno" data-acao="novo-item" data-id="${l.id}">Adicionar item</button>
                <button class="btn btn-pequeno btn-perigo" data-acao="excluir-locacao" data-id="${l.id}">Excluir locação</button>`
                    : ""
                }
            </section>`
          )
          .join("");
}

// ---------------------------------------------------------------------
// Utilitários de formulário
// ---------------------------------------------------------------------
function opcoes(lista, rotulo, valorSelecionado, vazio) {
  return (
    (vazio !== undefined ? `<option value="">${vazio}</option>` : "") +
    lista
      .map(
        (i) =>
          `<option value="${i.id}"${String(i.id) === String(valorSelecionado) ? " selected" : ""}>${UI.esc(rotulo(i))}</option>`
      )
      .join("")
  );
}

function mostrar(idFormulario) {
  ["formDeslocamento", "formLocacao", "formItem"].forEach((id) => {
    $(id).hidden = id !== idFormulario;
  });
  UI.limparValidacao($(idFormulario));
  $(idFormulario).scrollIntoView({ behavior: "smooth", block: "center" });
}

function fechar(idFormulario) {
  $(idFormulario).hidden = true;
}

function validar(formulario, obrigatorios) {
  const problemas = [];
  UI.limparValidacao(formulario);
  obrigatorios.forEach(([nome, rotulo]) => {
    if (!formulario.elements[nome].value) {
      formulario.elements[nome].classList.add("campo-invalido");
      problemas.push({ campo: rotulo, mensagem: "campo obrigatório" });
    }
  });
  if (problemas.length > 0) UI.mensagem("Corrija os campos destacados:", "erro", problemas);
  return problemas.length === 0;
}

// Executa uma gravação: mostra mensagem, fecha o formulário e recarrega a tela
async function gravar(acao, mensagemSucesso, idFormulario) {
  try {
    await acao();
    UI.mensagem(mensagemSucesso);
    if (idFormulario) fechar(idFormulario);
    await carregar();
  } catch (erro) {
    UI.erro(erro);
  }
}

// ---------------------------------------------------------------------
// Deslocamentos
// ---------------------------------------------------------------------
function abrirDeslocamento(deslocamento) {
  editando.deslocamento = deslocamento ? deslocamento.id : null;
  const f = $("formDeslocamento");
  $("tituloDeslocamento").textContent = deslocamento ? "Editar deslocamento" : "Novo deslocamento";
  f.elements.localidadeId.innerHTML = opcoes(
    catalogo.localidades,
    (l) => l.nome,
    deslocamento ? deslocamento.localidadeId : "",
    "Selecione..."
  );
  f.elements.dataDeslocamento.value = deslocamento ? deslocamento.dataDeslocamento : "";
  f.elements.descricao.value = deslocamento && deslocamento.descricao ? deslocamento.descricao : "";
  f.elements.prestador.value = deslocamento && deslocamento.prestador ? deslocamento.prestador : "";
  f.elements.valor.value = deslocamento && deslocamento.valor !== null ? deslocamento.valor : "";
  mostrar("formDeslocamento");
}

$("formDeslocamento").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const f = evento.target;
  if (
    !validar(f, [
      ["localidadeId", "Localidade"],
      ["dataDeslocamento", "Data"]
    ])
  )
    return;

  const dados = {
    localidadeId: Number(f.elements.localidadeId.value),
    dataDeslocamento: f.elements.dataDeslocamento.value,
    descricao: f.elements.descricao.value.trim() || null,
    prestador: f.elements.prestador.value.trim() || null,
    valor: f.elements.valor.value === "" ? null : Number(f.elements.valor.value)
  };
  gravar(
    () =>
      editando.deslocamento === null
        ? Api.post(`/orcamentos/${orcamentoId}/deslocamentos`, dados)
        : Api.put(`/deslocamentos/${editando.deslocamento}`, dados),
    "Deslocamento salvo com sucesso!",
    "formDeslocamento"
  );
});

// ---------------------------------------------------------------------
// Locações
// ---------------------------------------------------------------------
function abrirLocacao(locacao) {
  editando.locacao = locacao ? locacao.id : null;
  const f = $("formLocacao");
  $("tituloLocacao").textContent = locacao ? "Editar locação" : "Nova locação";
  f.elements.escolaId.innerHTML = opcoes(
    catalogo.escolas,
    (e) => e.nome,
    locacao ? locacao.escolaId : "",
    "Selecione..."
  );
  f.elements.localidadeId.innerHTML = opcoes(
    catalogo.localidades,
    (l) => l.nome,
    locacao ? locacao.localidadeId : "",
    "Selecione..."
  );
  f.elements.deslocamentoId.innerHTML = opcoes(
    orcamento.Deslocamentos || [],
    (d) => `${UI.data(d.dataDeslocamento)} - ${d.Localidade ? d.Localidade.nome : ""}`,
    locacao ? locacao.deslocamentoId : "",
    "Sem deslocamento"
  );
  f.elements.dataEvento.value = locacao ? locacao.dataEvento : "";
  f.elements.turno.value = locacao ? locacao.turno : "MANHA";
  f.elements.horarioInicio.value = locacao && locacao.horarioInicio ? locacao.horarioInicio : "";
  f.elements.qtdAlunos.value = locacao ? locacao.qtdAlunos : "";
  f.elements.duracaoHoras.value = locacao ? locacao.duracaoHoras : 2;
  $("dicaDuracao").textContent = locacao
    ? "Atenção: mudar a duração não altera o preço dos itens já criados."
    : "Ao criar, os itens padrão entram com o preço desta duração.";
  mostrar("formLocacao");
}

$("formLocacao").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const f = evento.target;
  if (
    !validar(f, [
      ["escolaId", "Escola"],
      ["localidadeId", "Localidade"],
      ["dataEvento", "Data do evento"],
      ["qtdAlunos", "Quantidade de alunos"],
      ["duracaoHoras", "Duração"]
    ])
  )
    return;

  const dados = {
    escolaId: Number(f.elements.escolaId.value),
    localidadeId: Number(f.elements.localidadeId.value),
    deslocamentoId: f.elements.deslocamentoId.value ? Number(f.elements.deslocamentoId.value) : null,
    dataEvento: f.elements.dataEvento.value,
    turno: f.elements.turno.value,
    horarioInicio: f.elements.horarioInicio.value || null,
    qtdAlunos: Number(f.elements.qtdAlunos.value),
    duracaoHoras: Number(f.elements.duracaoHoras.value)
  };
  gravar(
    () =>
      editando.locacao === null
        ? Api.post(`/orcamentos/${orcamentoId}/locacoes`, dados)
        : Api.put(`/locacoes/${editando.locacao}`, dados),
    "Locação salva com sucesso!",
    "formLocacao"
  );
});

// ---------------------------------------------------------------------
// Itens da locação
// ---------------------------------------------------------------------
function listaDoTipo(tipo) {
  return tipo === "brinquedo" ? catalogo.brinquedos : catalogo.servicos;
}

function atualizarItensDoTipo(selecionado) {
  const f = $("formItem");
  f.elements.itemId.innerHTML = opcoes(
    listaDoTipo(f.elements.tipo.value),
    (i) => i.nome,
    selecionado || "",
    "Selecione..."
  );
}

function abrirItem(locacaoId, item) {
  editando.item = item ? item.id : null;
  const f = $("formItem");
  $("tituloItem").textContent = item ? "Editar item" : "Novo item";

  f.elements.locacaoId.innerHTML = opcoes(
    orcamento.Locacaos || [],
    (l) => `${l.Escola ? l.Escola.nome : ""} - ${UI.data(l.dataEvento)} ${UI.turno(l.turno)}`,
    locacaoId,
    "Selecione..."
  );
  f.elements.tipo.value = item && item.servicoId ? "servico" : "brinquedo";
  atualizarItensDoTipo(item ? item.brinquedoId || item.servicoId : "");
  f.elements.quantidade.value = item ? item.quantidade : 1;
  f.elements.valorUnitario.value = item ? item.valorUnitario : "";

  // ao editar só quantidade e valor mudam (a API não troca o tipo do item)
  ["locacaoId", "tipo", "itemId"].forEach((nome) => {
    f.elements[nome].disabled = Boolean(item);
  });
  mostrar("formItem");
}

$("iTipo").addEventListener("change", () => atualizarItensDoTipo(""));

$("formItem").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const f = evento.target;
  const obrigatorios = [["quantidade", "Quantidade"]];
  if (editando.item === null) obrigatorios.unshift(["locacaoId", "Locação"], ["itemId", "Item"]);
  if (!validar(f, obrigatorios)) return;

  const dados = { quantidade: Number(f.elements.quantidade.value) };
  if (f.elements.valorUnitario.value !== "") dados.valorUnitario = Number(f.elements.valorUnitario.value);

  if (editando.item === null) {
    dados[f.elements.tipo.value === "brinquedo" ? "brinquedoId" : "servicoId"] = Number(f.elements.itemId.value);
  }
  gravar(
    () =>
      editando.item === null
        ? Api.post(`/locacoes/${f.elements.locacaoId.value}/itens`, dados)
        : Api.put(`/itens/${editando.item}`, dados),
    "Item salvo com sucesso!",
    "formItem"
  );
});

// ---------------------------------------------------------------------
// Cliques (botões criados dinamicamente: delegação de eventos)
// ---------------------------------------------------------------------
document.addEventListener("click", (evento) => {
  const fechador = evento.target.closest("[data-fechar]");
  if (fechador) return fechar(fechador.dataset.fechar);

  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  const id = Number(botao.dataset.id);
  const locacoes = orcamento.Locacaos || [];
  const deslocamentos = orcamento.Deslocamentos || [];

  switch (botao.dataset.acao) {
    case "editar-deslocamento":
      return abrirDeslocamento(deslocamentos.find((d) => d.id === id));
    case "excluir-deslocamento":
      if (window.confirm("Excluir este deslocamento? As locações ligadas a ele ficam sem deslocamento.")) {
        gravar(() => Api.excluir(`/deslocamentos/${id}`), "Deslocamento excluído.");
      }
      return;
    case "editar-locacao":
      return abrirLocacao(locacoes.find((l) => l.id === id));
    case "excluir-locacao":
      if (window.confirm("Excluir esta locação e todos os seus itens?")) {
        gravar(() => Api.excluir(`/locacoes/${id}`), "Locação excluída.");
      }
      return;
    case "novo-item":
      return abrirItem(id, null);
    case "editar-item": {
      const locacao = locacoes.find((l) => l.id === Number(botao.dataset.locacao));
      return abrirItem(
        locacao.id,
        locacao.ItemLocacaos.find((i) => i.id === id)
      );
    }
    case "excluir-item":
      if (window.confirm("Excluir este item da locação?")) {
        gravar(() => Api.excluir(`/itens/${id}`), "Item excluído.");
      }
      return;
  }
});

$("botaoNovoDeslocamento").addEventListener("click", () => abrirDeslocamento(null));
$("botaoNovaLocacao").addEventListener("click", () => abrirLocacao(null));
$("botaoNovoItem").addEventListener("click", () => abrirItem("", null));

// ---------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------
async function iniciar() {
  if (!orcamentoId) {
    window.location.href = "orcamentos.html";
    return;
  }
  if (admin) {
    ["botaoNovoDeslocamento", "botaoNovaLocacao", "botaoNovoItem"].forEach((id) => {
      $(id).hidden = false;
    });
    try {
      await carregarCatalogo();
    } catch (erro) {
      UI.erro(erro);
    }
  }
  await carregar();
}

if (UI.proteger("orcamentos")) iniciar();
