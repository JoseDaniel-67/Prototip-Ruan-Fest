// login.js - tela de login

if (Auth.logado()) window.location.href = "painel.html";

const params = new URLSearchParams(window.location.search);
if (params.get("motivo")) UI.mensagem(params.get("motivo"), "info");

document.getElementById("formLogin").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const formulario = evento.target;
  UI.limparValidacao(formulario);

  const email = formulario.elements.email.value.trim();
  const senha = formulario.elements.senha.value;

  // validação no navegador (a API valida de novo: nunca confie só no front-end)
  if (!email || !senha) {
    if (!email) formulario.elements.email.classList.add("campo-invalido");
    if (!senha) formulario.elements.senha.classList.add("campo-invalido");
    UI.mensagem("Informe o e-mail e a senha.", "erro");
    return;
  }

  const botao = document.getElementById("botaoEntrar");
  botao.disabled = true;
  try {
    await Api.login(email, senha);
    window.location.href = "painel.html";
  } catch (erro) {
    UI.erro(erro);
    botao.disabled = false;
  }
});
