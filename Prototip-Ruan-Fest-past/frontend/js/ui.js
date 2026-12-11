// =====================================================================
// ui.js - funções de interface usadas por todas as páginas
// =====================================================================

const UI = {
  // Escapa texto antes de colocar em innerHTML (evita injeção de HTML/XSS)
  esc(texto) {
    return String(texto === null || texto === undefined ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  moeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  },

  // "2026-10-02" -> "02/10/2026" (sem usar Date, para não sofrer com fuso horário)
  data(texto) {
    if (!texto) return "";
    const [ano, mes, dia] = String(texto).slice(0, 10).split("-");
    return `${dia}/${mes}/${ano}`;
  },

  turno(valor) {
    return { MANHA: "Manhã", TARDE: "Tarde", NOITE: "Noite" }[valor] || valor;
  },

  sim(valor) {
    return valor ? "Sim" : "Não";
  },

  // ----- mensagens de sucesso, erro e validação -----
  mensagem(texto, tipo = "sucesso", detalhes = []) {
    const area = document.getElementById("mensagens");
    if (!area) return;

    const caixa = document.createElement("div");
    caixa.className = "alerta alerta-" + tipo;
    caixa.setAttribute("role", "alert");

    const titulo = document.createElement("span");
    titulo.textContent = texto;
    caixa.appendChild(titulo);

    if (detalhes.length > 0) {
      const lista = document.createElement("ul");
      detalhes.forEach((d) => {
        const item = document.createElement("li");
        item.textContent = d.campo ? `${d.campo}: ${d.mensagem}` : d.mensagem;
        lista.appendChild(item);
      });
      caixa.appendChild(lista);
    }

    area.innerHTML = "";
    area.appendChild(caixa);
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (tipo === "sucesso") setTimeout(() => caixa.remove(), 5000);
  },

  erro(erro) {
    console.error(erro);
    this.mensagem(erro.message || "Erro inesperado", "erro", erro.detalhes || []);
  },

  // ----- barra de navegação (mesma em todas as páginas) -----
  navbar(paginaAtiva) {
    const nav = document.getElementById("navbar");
    if (!nav) return;

    const usuario = Auth.usuario();
    const links = [
      ["painel", "painel.html", "Painel"],
      ["orcamentos", "orcamentos.html", "Orçamentos"],
      ["clientes", "cadastros.html?recurso=clientes", "Clientes"],
      ["escolas", "cadastros.html?recurso=escolas", "Escolas"],
      ["localidades", "cadastros.html?recurso=localidades", "Localidades"],
      ["brinquedos", "cadastros.html?recurso=brinquedos", "Brinquedos"],
      ["servicos", "cadastros.html?recurso=servicos", "Serviços"]
    ];
    if (Auth.ehAdmin()) links.push(["usuarios", "cadastros.html?recurso=usuarios", "Usuários"]);

    nav.innerHTML =
      links
        .map(([id, url, texto]) => `<a href="${url}"${id === paginaAtiva ? ' class="ativo"' : ""}>${texto}</a>`)
        .join("") +
      '<span class="espaco"></span>' +
      `<span class="usuario-logado">${this.esc(usuario ? usuario.nome : "")} ` +
      `<span class="selo selo-${this.esc(usuario ? usuario.perfil : "")}">${this.esc(usuario ? usuario.perfil : "")}</span></span>` +
      '<button class="sair" id="botaoSair" type="button">Sair</button>';

    document.getElementById("botaoSair").addEventListener("click", () => Auth.sair());
  },

  // Chame no início de toda página restrita: confere o login (e o perfil, se pedido).
  proteger(paginaAtiva, { somenteAdmin = false } = {}) {
    if (!Auth.logado()) {
      Auth.sair(Auth.token() ? "Sua sessão expirou. Entre novamente." : "Entre para acessar o sistema.");
      return false;
    }
    if (somenteAdmin && !Auth.ehAdmin()) {
      window.location.href = "painel.html";
      return false;
    }
    this.navbar(paginaAtiva);
    return true;
  },

  // Remove a marcação de campos inválidos de um formulário
  limparValidacao(formulario) {
    formulario.querySelectorAll(".campo-invalido").forEach((c) => c.classList.remove("campo-invalido"));
  }
};
