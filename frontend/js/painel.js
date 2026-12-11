// painel.js - resumo geral do sistema

async function carregarPainel() {
  const usuario = Auth.usuario();
  document.getElementById("boasVindas").textContent = `Olá, ${usuario.nome}!`;
  document.getElementById("avisoPerfil").textContent = Auth.ehAdmin()
    ? "Você é ADMINISTRADOR: pode consultar, cadastrar, editar e excluir."
    : "Você é OPERADOR: pode apenas consultar os dados.";

  try {
    // as 4 consultas acontecem ao mesmo tempo
    const [orcamentos, clientes, escolas, brinquedos] = await Promise.all([
      Api.get("/orcamentos"),
      Api.get("/clientes"),
      Api.get("/escolas"),
      Api.get("/brinquedos")
    ]);

    // total dos 5 mais recentes (a API já devolve do mais novo para o mais antigo)
    const recentes = orcamentos.slice(0, 5);
    const totais = await Promise.all(recentes.map((o) => Api.get(`/orcamentos/${o.id}/totais`)));
    const somaRecentes = totais.reduce((soma, t) => soma + t.totalGeral, 0);

    document.getElementById("cartoes").innerHTML = [
      [orcamentos.length, "Orçamentos", ""],
      [clientes.length, "Clientes", ""],
      [escolas.length, "Escolas", ""],
      [brinquedos.length, "Brinquedos", ""],
      [UI.moeda(somaRecentes), "Soma dos orçamentos recentes", "destaque"]
    ]
      .map(
        ([numero, legenda, classe]) =>
          `<div class="cartao-numero ${classe}"><div class="numero">${UI.esc(numero)}</div><div class="legenda">${legenda}</div></div>`
      )
      .join("");

    document.getElementById("recentes").innerHTML =
      recentes.length === 0
        ? '<tr><td colspan="5" class="vazio">Nenhum orçamento cadastrado ainda.</td></tr>'
        : recentes
            .map(
              (o, i) => `
                <tr>
                    <td><a href="orcamento.html?id=${o.id}">${UI.esc(o.numero)}</a></td>
                    <td>${UI.esc(o.titulo)}</td>
                    <td>${UI.esc(o.Cliente ? o.Cliente.nome : "")}</td>
                    <td><span class="selo selo-${UI.esc(o.status)}">${UI.esc(o.status)}</span></td>
                    <td class="valor">${UI.moeda(totais[i].totalGeral)}</td>
                </tr>`
            )
            .join("");
  } catch (erro) {
    UI.erro(erro);
  }
}

if (UI.proteger("painel")) carregarPainel();
