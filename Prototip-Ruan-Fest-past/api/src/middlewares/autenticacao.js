const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const UsuarioRepository = require("../repositories/UsuarioRepository");
const { secret } = require("../config/auth");

const usuarioRepository = new UsuarioRepository();

/**
 * AUTENTICAÇÃO: quem é você?
 * Espera o cabeçalho  Authorization: Bearer <token>.
 * Se o token for válido, coloca o usuário em req.usuario. Senão responde 401.
 */
async function autenticar(req, res, next) {
  try {
    const [tipo, token] = (req.headers.authorization || "").split(" ");
    if (tipo !== "Bearer" || !token) {
      throw new AppError(401, "Token de autenticação não informado");
    }

    let payload;
    try {
      payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    } catch (erro) {
      throw new AppError(401, erro.name === "TokenExpiredError" ? "Token expirado" : "Token inválido");
    }

    // Consulta o banco a cada requisição: se o usuário foi excluído ou
    // desativado depois de receber o token, ele perde o acesso na hora.
    const usuario = await usuarioRepository.buscarPorId(payload.sub);
    if (!usuario || !usuario.ativo) throw new AppError(401, "Usuário inexistente ou inativo");

    req.usuario = usuario;
    next();
  } catch (erro) {
    next(erro);
  }
}

/**
 * AUTORIZAÇÃO: o que você pode fazer?
 * Libera só os perfis informados. Senão responde 403.
 */
function exigirPerfil(...perfis) {
  return (req, res, next) => {
    if (!req.usuario || !perfis.includes(req.usuario.perfil)) {
      return next(new AppError(403, "Você não tem permissão para realizar esta operação"));
    }
    next();
  };
}

/**
 * Regra geral das rotas de dados:
 *  - consultar (GET) → qualquer usuário autenticado
 *  - criar, editar, excluir → apenas ADMIN
 */
const METODOS_DE_LEITURA = ["GET", "HEAD", "OPTIONS"];

function escritaSomenteAdmin(req, res, next) {
  if (METODOS_DE_LEITURA.includes(req.method)) return next();
  return exigirPerfil("ADMIN")(req, res, next);
}

module.exports = { autenticar, exigirPerfil, escritaSomenteAdmin };
