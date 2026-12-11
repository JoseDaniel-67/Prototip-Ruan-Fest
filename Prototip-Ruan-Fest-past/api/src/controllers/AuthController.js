class AuthController {
  constructor(service) {
    this.service = service;
  }
  registrar = async (req, res) => res.status(201).json({ usuario: await this.service.registrar(req.body) });
  login = async (req, res) => res.json(await this.service.login(req.body));
  // Dados do usuário logado (preenchido pelo middleware "autenticar")
  me = async (req, res) => res.json({ usuario: req.usuario });
}
module.exports = AuthController;
