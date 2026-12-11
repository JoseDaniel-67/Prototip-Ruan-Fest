class UsuarioController {
  constructor(service) {
    this.service = service;
  }
  criar = async (req, res) => res.status(201).json(await this.service.cadastrar(req.body));
  listar = async (req, res) => res.json(await this.service.listar());
  buscarPorId = async (req, res) => res.json(await this.service.buscarPorId(req.params.id));
  atualizar = async (req, res) => res.json(await this.service.atualizar(req.params.id, req.body, req.usuario.id));
  excluir = async (req, res) => {
    await this.service.excluir(req.params.id, req.usuario.id);
    res.status(204).send();
  };
}
module.exports = UsuarioController;
