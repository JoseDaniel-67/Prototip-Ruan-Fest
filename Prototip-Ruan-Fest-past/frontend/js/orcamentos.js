// orcamentos.js - lista de orçamentos + cadastro/edição

const admin = Auth.ehAdmin();
const formulario = document.getElementById("formulario");

let orcamentos = [];
let totais = {}; // id do orçamento -> total geral
let editandoId = null;

async function carregar() {
  try {
    orcamentos = await Api.get("/orcamentos");
    const lista = await Promise.all(orcamentos.map((o) => Api.get(`/orcamentos/${o.id}/totais`)));
    orcamentos.forEach((o, i) => {
      totais[o.id] = lista[i].totalGeral;
    });
    desenharLista();
  } catch (erro) {
    UI.erro(erro);
  }
}

function desenharLista() {
  document.getElementById("linhas").innerHTML =
    orcamentos.length === 0
      ? '<tr><td colspan="7" class="vazio">Nenhum orçamento cadastrado.</td></tr>'
      : orcamentos
          .map(
            (o) => `
            <tr>
                <td>${UI.esc(o.numero)}</td>
                <td>${UI.esc(o.titulo)}</td>
                <td>${UI.esc(o.Cliente ? o.Cliente.nome : "")}</td>
                <td>${UI.data(o.dataEmissao)}</td>
                <td><span class="selo selo-${UI.esc(o.status)}">${UI.esc(o.status)}</span></td>
                <td class="valor">${UI.moeda(totais[o.id])}</td>
                <td class="acoes">
                    <a class="btn btn-pequeno" href="orcamento.html?id=${o.id}">Abrir</a>
                    ${
                      admin
                        ? `<button class="btn btn-pequeno btn-cinza" data-acao="editar" data-id="${o.id}">Editar</button>
                    <button class="btn btn-pequeno btn-perigo" data-acao="excluir" data-id="${o.id}">Excluir</button>`
                        : ""
                    }
                </td>
            </tr>`
          )
          .join("");
}

async function abrirFormulario(orcamento) {
  editandoId = orcamento ? orcamento.id : null;
  document.getElementById("tituloFormulario").textContent = orcamento
    ? `Editar orçamento ${orcamento.numero}`
    : "Novo orçamento";
  UI.limparValidacao(formulario);

  try {
    const clientes = await Api.get("/clientes");
    const seletor = formulario.elements.clienteId;
    seletor.innerHTML =
      '<option value="">Selecione...</option>' +
      clientes.map((c) => `<option value="${c.id}">${UI.esc(c.nome)}</option>`).join("");
    seletor.value = orcamento ? orcamento.clienteId : "";
    seletor.disabled = Boolean(orcamento); // o cliente de um orçamento não pode ser trocado
  } catch (erro) {
    UI.erro(erro);
    return;
  }

  formulario.elements.titulo.value = orcamento ? orcamento.titulo : "";
  formulario.elements.dataEmissao.value = orcamento ? orcamento.dataEmissao : new Date().toISOString().slice(0, 10);
  formulario.elements.status.value = orcamento ? orcamento.status : "RASCUNHO";
  formulario.elements.observacoes.value = orcamento && orcamento.observacoes ? orcamento.observacoes : "";
  formulario.hidden = false;
  formulario.elements.titulo.focus();
}

function fecharFormulario() {
  formulario.hidden = true;
  editandoId = null;
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formulario);

  const problemas = [];
  if (editandoId === null && !formulario.elements.clienteId.value) {
    formulario.elements.clienteId.classList.add("campo-invalido");
    problemas.push({ campo: "Cliente", mensagem: "campo obrigatório" });
  }
  if (!formulario.elements.titulo.value.trim()) {
    formulario.elements.titulo.classList.add("campo-invalido");
    problemas.push({ campo: "Título", mensagem: "campo obrigatório" });
  }
  if (problemas.length > 0) {
    UI.mensagem("Corrija os campos destacados:", "erro", problemas);
    return;
  }

  const dados = {
    titulo: formulario.elements.titulo.value.trim(),
    dataEmissao: formulario.elements.dataEmissao.value || undefined,
    status: formulario.elements.status.value,
    observacoes: formulario.elements.observacoes.value.trim() || null
  };

  const botao = document.getElementById("botaoSalvar");
  botao.disabled = true;
  try {
    if (editandoId === null) {
      dados.clienteId = Number(formulario.elements.clienteId.value);
      const criado = await Api.post("/orcamentos", dados);
      // depois de criar, vai direto para o orçamento para adicionar locações
      window.location.href = `orcamento.html?id=${criado.id}`;
      return;
    }
    await Api.put(`/orcamentos/${editandoId}`, dados);
    UI.mensagem("Orçamento atualizado com sucesso!");
    fecharFormulario();
    await carregar();
  } catch (erro) {
    UI.erro(erro);
  } finally {
    botao.disabled = false;
  }
});

document.getElementById("botaoNovo").addEventListener("click", () => abrirFormulario(null));
document.getElementById("botaoCancelar").addEventListener("click", fecharFormulario);

document.getElementById("linhas").addEventListener("click", async (evento) => {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  const orcamento = orcamentos.find((o) => String(o.id) === botao.dataset.id);

  if (botao.dataset.acao === "editar") {
    abrirFormulario(orcamento);
  } else if (botao.dataset.acao === "excluir") {
    if (
      !window.confirm(
        `Excluir o orçamento ${orcamento.numero}? Suas locações, itens e deslocamentos também serão apagados.`
      )
    )
      return;
    try {
      await Api.excluir(`/orcamentos/${orcamento.id}`);
      UI.mensagem("Orçamento excluído com sucesso.");
      await carregar();
    } catch (erro) {
      UI.erro(erro);
    }
  }
});

if (UI.proteger("orcamentos")) {
  document.getElementById("botaoNovo").hidden = !admin;
  carregar();
}
