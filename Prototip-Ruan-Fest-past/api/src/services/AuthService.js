const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const pick = require("../utils/pick");
const { hashSenha, compararSenha, HASH_FALSO } = require("../utils/hash");
const { validarSenha, normalizarEmail } = require("../utils/validacoes");
const { secret, expiresIn } = require("../config/auth");

class AuthService {
  constructor(usuarioRepository) {
    this.repository = usuarioRepository;
  }

  // Cadastro público: o usuário SEMPRE nasce como OPERADOR.
  // Quem quiser ser ADMIN precisa ser promovido por outro administrador.
  async registrar(dados) {
    const campos = pick(dados, ["nome", "email"]);
    validarSenha(dados && dados.senha);
    campos.email = normalizarEmail(campos.email);
    campos.senhaHash = await hashSenha(dados.senha);
    campos.perfil = "OPERADOR";
    return this.repository.criar(campos);
  }

  async login(dados) {
    const { email, senha } = dados || {};
    if (!email || !senha) throw new AppError(400, "Informe e-mail e senha");

    const usuario = await this.repository.buscarPorEmail(normalizarEmail(email));
    const senhaConfere = await compararSenha(senha, usuario ? usuario.senhaHash : HASH_FALSO);

    // Mensagem genérica de propósito: não revela se o e-mail existe.
    if (!usuario || !senhaConfere || !usuario.ativo) {
      throw new AppError(401, "E-mail ou senha inválidos");
    }

    const token = jwt.sign({ perfil: usuario.perfil }, secret, {
      subject: String(usuario.id),
      expiresIn,
      algorithm: "HS256"
    });

    return { token, tipo: "Bearer", expiraEm: expiresIn, usuario };
  }
}

module.exports = AuthService;
