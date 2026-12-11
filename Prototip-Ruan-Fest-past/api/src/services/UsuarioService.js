const AppError = require("../utils/AppError");
const pick = require("../utils/pick");
const { hashSenha } = require("../utils/hash");
const { validarSenha, normalizarEmail } = require("../utils/validacoes");

const CAMPOS = ["nome", "email", "perfil", "ativo"];

class UsuarioService {
  constructor(repository) {
    this.repository = repository;
  }

  async cadastrar(dados) {
    const campos = pick(dados, CAMPOS);
    validarSenha(dados && dados.senha);
    if (campos.email) campos.email = normalizarEmail(campos.email);
    campos.senhaHash = await hashSenha(dados.senha);
    return this.repository.criar(campos);
  }

  listar() {
    return this.repository.buscarTodos();
  }

  async buscarPorId(id) {
    const usuario = await this.repository.buscarPorId(id);
    if (!usuario) throw new AppError(404, "Usuário não encontrado");
    return usuario;
  }

  // usuarioLogadoId evita que um admin se tranque para fora do sistema
  async atualizar(id, dados, usuarioLogadoId) {
    const usuario = await this.buscarPorId(id);
    const campos = pick(dados, CAMPOS);

    if (String(id) === String(usuarioLogadoId)) {
      const perdeAdmin = campos.perfil !== undefined && campos.perfil !== "ADMIN";
      const seDesativa = campos.ativo === false;
      if (perdeAdmin || seDesativa) {
        throw new AppError(400, "Você não pode remover o seu próprio acesso de administrador");
      }
    }

    if (campos.email) campos.email = normalizarEmail(campos.email);
    if (dados.senha) {
      validarSenha(dados.senha);
      campos.senhaHash = await hashSenha(dados.senha);
    }
    return this.repository.atualizar(usuario, campos);
  }

  async excluir(id, usuarioLogadoId) {
    if (String(id) === String(usuarioLogadoId)) {
      throw new AppError(400, "Você não pode excluir o seu próprio usuário");
    }
    const usuario = await this.buscarPorId(id);
    await this.repository.excluir(usuario);
  }
}

module.exports = UsuarioService;
