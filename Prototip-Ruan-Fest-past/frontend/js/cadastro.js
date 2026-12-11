// cadastro.js - cadastro de novos usuários

if (Auth.logado()) window.location.href = "painel.html";

document.getElementById("formCadastro").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const formulario = evento.target;
  UI.limparValidacao(formulario);

  const nome = formulario.elements.nome.value.trim();
  const email = formulario.elements.email.value.trim();
  const senha = formulario.elements.senha.value;
  const confirmar = formulario.elements.confirmar.value;

  // validações no navegador
  const problemas = [];
  if (!nome) {
    problemas.push({ mensagem: "Informe o nome." });
    formulario.elements.nome.classList.add("campo-invalido");
  }
  if (!email || !email.includes("@")) {
    problemas.push({ mensagem: "Informe um e-mail válido." });
    formulario.elements.email.classList.add("campo-invalido");
  }
  if (senha.length < 6) {
    problemas.push({ mensagem: "A senha deve ter pelo menos 6 caracteres." });
    formulario.elements.senha.classList.add("campo-invalido");
  }
  if (senha !== confirmar) {
    problemas.push({ mensagem: "A confirmação não é igual à senha." });
    formulario.elements.confirmar.classList.add("campo-invalido");
  }

  if (problemas.length > 0) {
    UI.mensagem("Corrija os campos abaixo:", "erro", problemas);
    return;
  }

  const botao = document.getElementById("botaoCadastrar");
  botao.disabled = true;
  try {
    await Api.registrar(nome, email, senha);
    await Api.login(email, senha); // já entra direto depois de criar a conta
    window.location.href = "painel.html";
  } catch (erro) {
    UI.erro(erro);
    botao.disabled = false;
  }
});
