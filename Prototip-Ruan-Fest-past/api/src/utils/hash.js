const bcrypt = require("bcryptjs");

// Custo do bcrypt: 10 rodadas é um bom padrão. Nos testes usamos 4 para ficarem rápidos.
const RODADAS = process.env.NODE_ENV === "test" ? 4 : 10;

function hashSenha(senha) {
  return bcrypt.hash(String(senha), RODADAS);
}

function compararSenha(senha, hash) {
  return bcrypt.compare(String(senha), hash);
}

// Hash de uma senha qualquer, usado pelo login quando o e-mail não existe
// (assim o tempo de resposta é parecido nos dois casos).
const HASH_FALSO = bcrypt.hashSync("senha-que-ninguem-usa", RODADAS);

module.exports = { hashSenha, compararSenha, HASH_FALSO };
