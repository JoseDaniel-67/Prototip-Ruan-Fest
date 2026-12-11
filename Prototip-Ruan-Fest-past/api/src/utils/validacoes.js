const AppError = require("./AppError");

const TAMANHO_MINIMO_SENHA = 6;

function validarSenha(senha) {
  if (!senha || typeof senha !== "string") {
    throw new AppError(400, "O campo senha é obrigatório");
  }
  if (senha.length < TAMANHO_MINIMO_SENHA) {
    throw new AppError(400, `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres`);
  }
}

function normalizarEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : email;
}

module.exports = { validarSenha, normalizarEmail };
