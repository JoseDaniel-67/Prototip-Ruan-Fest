// =====================================================================
// cadastros.js - CRUD genérico das tabelas simples.
// A página é montada a partir da configuração RECURSOS abaixo: para cada
// recurso dizemos quais campos existem e quais colunas aparecem na lista.
// Uso: cadastros.html?recurso=clientes
// =====================================================================

const DURACOES = [1, 2, 3, 4]; // durações (em horas) com preço cadastrável nos brinquedos

const RECURSOS = {
  clientes: {
    titulo: "Clientes",
    endpoint: "/clientes",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      {
        nome: "tipo",
        rotulo: "Tipo",
        tipo: "select",
        opcoes: ["PREFEITURA", "EMPRESA", "PARTICULAR"],
        padrao: "PARTICULAR"
      },
      { nome: "documento", rotulo: "CPF / CNPJ", tipo: "texto" },
      { nome: "telefone", rotulo: "Telefone", tipo: "texto" },
      { nome: "email", rotulo: "E-mail", tipo: "email" }
    ],
    colunas: [
      ["Nome", "nome"],
      ["Tipo", "tipo"],
      ["Documento", "documento"],
      ["Telefone", "telefone"],
      ["E-mail", "email"]
    ]
  },
  escolas: {
    titulo: "Escolas",
    endpoint: "/escolas",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "ativa", rotulo: "Ativa", tipo: "booleano", padrao: true }
    ],
    colunas: [
      ["Nome", "nome"],
      ["Ativa", (i) => UI.sim(i.ativa)]
    ]
  },
  localidades: {
    titulo: "Localidades",
    endpoint: "/localidades",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      {
        nome: "tipoEspaco",
        rotulo: "Tipo de espaço",
        tipo: "select",
        opcoes: ["QUADRA", "GINASIO", "ESCOLA", "OUTRO"],
        padrao: "OUTRO"
      },
      { nome: "exigeTransporteTerceiros", rotulo: "Exige transporte de terceiros", tipo: "booleano", padrao: false }
    ],
    colunas: [
      ["Nome", "nome"],
      ["Tipo de espaço", "tipoEspaco"],
      ["Transporte de terceiros", (i) => UI.sim(i.exigeTransporteTerceiros)]
    ]
  },
  brinquedos: {
    titulo: "Brinquedos",
    endpoint: "/brinquedos",
    comPrecos: true, // mostra também os preços por duração
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "descricao", rotulo: "Descrição", tipo: "texto" },
      { nome: "ativo", rotulo: "Ativo", tipo: "booleano", padrao: true }
    ],
    colunas: [
      ["Nome", "nome"],
      ["Descrição", "descricao"],
      [
        "Preços",
        (i) =>
          (i.PrecoBrinquedos || [])
            .slice()
            .sort((a, b) => a.duracaoHoras - b.duracaoHoras)
            .map((p) => `${p.duracaoHoras}h: ${UI.moeda(p.valor)}`)
            .join(" · ")
      ],
      ["Ativo", (i) => UI.sim(i.ativo)]
    ]
  },
  servicos: {
    titulo: "Serviços extras",
    endpoint: "/servicos",
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "descricao", rotulo: "Descrição", tipo: "texto" },
      { nome: "quantidadeOuTempo", rotulo: "Quantidade / tempo", tipo: "texto" },
      { nome: "valor", rotulo: "Valor (R$)", tipo: "numero", obrigatorio: true },
      { nome: "ativo", rotulo: "Ativo", tipo: "booleano", padrao: true }
    ],
    colunas: [
      ["Nome", "nome"],
      ["Descrição", "descricao"],
      ["Quantidade / tempo", "quantidadeOuTempo"],
      ["Valor", (i) => UI.moeda(i.valor)],
      ["Ativo", (i) => UI.sim(i.ativo)]
    ]
  },
  usuarios: {
    titulo: "Usuários",
    endpoint: "/usuarios",
    somenteAdmin: true,
    campos: [
      { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true },
      { nome: "email", rotulo: "E-mail", tipo: "email", obrigatorio: true },
      { nome: "senha", rotulo: "Senha", tipo: "senha", dica: "Na edição, deixe em branco para manter a senha atual." },
      { nome: "perfil", rotulo: "Perfil", tipo: "select", opcoes: ["OPERADOR", "ADMIN"], padrao: "OPERADOR" },
      { nome: "ativo", rotulo: "Ativo", tipo: "booleano", padrao: true }
    ],
    colunas: [
      ["Nome", "nome"],
      ["E-mail", "email"],
      ["Perfil", (i) => `<span class="selo selo-${UI.esc(i.perfil)}">${UI.esc(i.perfil)}</span>`, true],
      ["Ativo", (i) => UI.sim(i.ativo)]
    ]
  }
};

// ---------------------------------------------------------------------
const nomeRecurso = new URLSearchParams(window.location.search).get("recurso") || "clientes";
const recurso = RECURSOS[nomeRecurso];

let itens = []; // registros carregados
let editandoId = null; // id em edição (null = novo cadastro)
const admin = Auth.ehAdmin();

const formulario = document.getElementById("formulario");

function valorDaColuna(item, coluna) {
  const [, origem, jaEhHtml] = coluna;
  const valor = typeof origem === "function" ? origem(item) : item[origem];
  if (jaEhHtml) return valor; // o próprio recurso já escapou o conteúdo
  return UI.esc(valor);
}

function desenharLista() {
  document.getElementById("cabecalho").innerHTML =
    recurso.colunas.map((c) => `<th>${c[0]}</th>`).join("") + (admin ? "<th>Ações</th>" : "");

  const colunas = recurso.colunas.length + (admin ? 1 : 0);
  document.getElementById("linhas").innerHTML =
    itens.length === 0
      ? `<tr><td colspan="${colunas}" class="vazio">Nenhum registro cadastrado.</td></tr>`
      : itens
          .map(
            (item) => `
            <tr>
                ${recurso.colunas.map((c) => `<td>${valorDaColuna(item, c)}</td>`).join("")}
                ${
                  admin
                    ? `<td class="acoes">
                    <button class="btn btn-pequeno" data-acao="editar" data-id="${item.id}">Editar</button>
                    <button class="btn btn-pequeno btn-perigo" data-acao="excluir" data-id="${item.id}">Excluir</button>
                </td>`
                    : ""
                }
            </tr>`
          )
          .join("");
}

async function carregar() {
  try {
    itens = await Api.get(recurso.endpoint);
    desenharLista();
  } catch (erro) {
    UI.erro(erro);
  }
}

// ----- formulário -----
function htmlCampo(campo, valor) {
  const id = "c_" + campo.nome;
  let controle;
  if (campo.tipo === "select") {
    controle =
      `<select id="${id}" name="${campo.nome}">` +
      campo.opcoes.map((o) => `<option value="${o}"${o === valor ? " selected" : ""}>${o}</option>`).join("") +
      "</select>";
  } else if (campo.tipo === "booleano") {
    controle = `<input type="checkbox" id="${id}" name="${campo.nome}"${valor ? " checked" : ""}>`;
  } else {
    const tipoInput = { texto: "text", email: "email", numero: "number", senha: "password" }[campo.tipo];
    const extra = campo.tipo === "numero" ? ' step="0.01" min="0"' : "";
    controle = `<input type="${tipoInput}" id="${id}" name="${campo.nome}" value="${UI.esc(campo.tipo === "senha" ? "" : valor)}"${extra}>`;
  }
  const obrigatorio = campo.obrigatorio ? " *" : "";
  const dica = campo.dica ? ` <span class="dica">${campo.dica}</span>` : "";
  return `<p><label for="${id}">${campo.rotulo}${obrigatorio}:</label>${controle}${dica}</p>`;
}

function abrirFormulario(item) {
  editandoId = item ? item.id : null;
  document.getElementById("tituloFormulario").textContent =
    (item ? "Editar " : "Novo cadastro: ") + recurso.titulo.toLowerCase();

  let html = recurso.campos
    .map((campo) => {
      const valor = item ? item[campo.nome] : campo.padrao;
      return htmlCampo(campo, valor === undefined || valor === null ? "" : valor);
    })
    .join("");

  if (recurso.comPrecos) {
    const precos = {};
    ((item && item.PrecoBrinquedos) || []).forEach((p) => {
      precos[p.duracaoHoras] = p.valor;
    });
    html +=
      '<fieldset><legend>Preços por duração (R$)</legend><div class="grupo-precos">' +
      DURACOES.map(
        (h) =>
          `<div><label for="preco_${h}">${h} hora${h > 1 ? "s" : ""}</label>` +
          `<input type="number" id="preco_${h}" data-duracao="${h}" step="0.01" min="0" value="${precos[h] !== undefined ? precos[h] : ""}"></div>`
      ).join("") +
      "</div></fieldset>";
  }

  document.getElementById("campos").innerHTML = html;
  formulario.hidden = false;
  UI.limparValidacao(formulario);
  formulario.querySelector("input, select").focus();
}

function fecharFormulario() {
  formulario.hidden = true;
  editandoId = null;
}

// Lê os campos do formulário e monta o objeto que a API espera
function lerFormulario() {
  const dados = {};
  const problemas = [];

  recurso.campos.forEach((campo) => {
    const entrada = formulario.elements[campo.nome];
    let valor;
    if (campo.tipo === "booleano") valor = entrada.checked;
    else if (campo.tipo === "numero") valor = entrada.value === "" ? "" : Number(entrada.value);
    else valor = entrada.value.trim();

    const vazio = valor === "" || valor === undefined;
    const senhaObrigatoriaAgora = campo.tipo === "senha" && editandoId === null;

    if ((campo.obrigatorio || senhaObrigatoriaAgora) && vazio) {
      entrada.classList.add("campo-invalido");
      problemas.push({ campo: campo.rotulo, mensagem: "campo obrigatório" });
    }
    if (campo.tipo === "senha" && !vazio && valor.length < 6) {
      entrada.classList.add("campo-invalido");
      problemas.push({ campo: campo.rotulo, mensagem: "mínimo de 6 caracteres" });
    }
    if (campo.tipo === "numero" && !vazio && valor < 0) {
      entrada.classList.add("campo-invalido");
      problemas.push({ campo: campo.rotulo, mensagem: "não pode ser negativo" });
    }

    // campos de texto vazios e opcionais não são enviados
    if (!vazio || campo.tipo === "booleano") dados[campo.nome] = valor;
  });

  return { dados, problemas };
}

function lerPrecos() {
  const precos = [];
  formulario.querySelectorAll("[data-duracao]").forEach((entrada) => {
    if (entrada.value !== "")
      precos.push({ duracaoHoras: Number(entrada.dataset.duracao), valor: Number(entrada.value) });
  });
  return precos;
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  UI.limparValidacao(formulario);

  const { dados, problemas } = lerFormulario();
  if (problemas.length > 0) {
    UI.mensagem("Corrija os campos destacados:", "erro", problemas);
    return;
  }

  const botao = document.getElementById("botaoSalvar");
  botao.disabled = true;
  try {
    const salvo =
      editandoId === null
        ? await Api.post(recurso.endpoint, dados)
        : await Api.put(`${recurso.endpoint}/${editandoId}`, dados);

    if (recurso.comPrecos) {
      const precos = lerPrecos();
      if (precos.length > 0) await Api.put(`${recurso.endpoint}/${salvo.id}/precos`, { precos });
    }

    UI.mensagem(editandoId === null ? "Cadastro realizado com sucesso!" : "Alterações salvas com sucesso!");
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

// Cliques nos botões "Editar" e "Excluir" da tabela (delegação de eventos)
document.getElementById("linhas").addEventListener("click", async (evento) => {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  const item = itens.find((i) => String(i.id) === botao.dataset.id);

  if (botao.dataset.acao === "editar") {
    abrirFormulario(item);
  } else if (botao.dataset.acao === "excluir") {
    if (!window.confirm(`Excluir "${item.nome}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await Api.excluir(`${recurso.endpoint}/${item.id}`);
      UI.mensagem("Registro excluído com sucesso.");
      await carregar();
    } catch (erro) {
      UI.erro(erro); // ex.: 409 quando o registro está em uso
    }
  }
});

// ----- início da página -----
if (!recurso) {
  window.location.href = "painel.html";
} else if (UI.proteger(nomeRecurso, { somenteAdmin: Boolean(recurso.somenteAdmin) })) {
  document.title = recurso.titulo + " - Ruan Fest";
  document.getElementById("titulo").textContent = recurso.titulo;
  document.getElementById("botaoNovo").hidden = !admin;
  if (!admin) {
    const aviso = document.createElement("p");
    aviso.className = "alerta alerta-info";
    aviso.textContent =
      "Seu perfil (OPERADOR) permite apenas consultar. Para cadastrar, editar ou excluir é preciso ser administrador.";
    document.getElementById("mensagens").after(aviso);
  }
  carregar();
}
