require("./ambiente");
const { setWorldConstructor, World } = require("@cucumber/cucumber");
const request = require("supertest");
const app = require("../../src/app");
const { ADMIN, OPERADOR } = require("./dados");

const PERFIS = { admin: ADMIN, operador: OPERADOR };

// "World": objeto novo criado a cada cenário. Guarda o estado entre os passos
// (token, última resposta e os ids dos registros criados no cenário).
class MundoRuanFest extends World {
  constructor(opcoes) {
    super(opcoes);
    this.token = null; // token do usuário "logado" no cenário
    this.resposta = null; // última resposta HTTP recebida
    this.ids = {}; // ids criados no cenário (cliente, orçamento, ...)
  }

  // Troca marcadores como #cliente pelo id real criado no cenário.
  resolver(texto) {
    return texto.replace(/"#(\w+)"/g, (_, nome) => this.ids[nome]).replace(/#(\w+)/g, (_, nome) => this.ids[nome]);
  }

  // Faz uma requisição HTTP contra o app (sem abrir porta) usando o token do cenário.
  async requisitar(metodo, url, corpo, token = this.token) {
    let req = request(app)[metodo.toLowerCase()](this.resolver(url));
    if (token) req = req.set("Authorization", `Bearer ${token}`);
    if (corpo !== undefined) req = req.send(corpo);
    return req;
  }

  // Igual a requisitar, mas guarda a resposta para os passos "Então".
  async executar(metodo, url, corpo) {
    this.resposta = await this.requisitar(metodo, url, corpo);
    return this.resposta;
  }

  async login(email, senha) {
    return request(app).post("/auth/login").send({ email, senha });
  }

  async tokenDo(perfil) {
    const { email, senha } = PERFIS[perfil];
    const resposta = await this.login(email, senha);
    return resposta.body.token;
  }

  // Prepara dados do cenário usando a própria API como administrador.
  async comoAdmin(metodo, url, corpo) {
    const token = await this.tokenDo("admin");
    const resposta = await this.requisitar(metodo, url, corpo, token);
    if (resposta.status >= 400) {
      throw new Error(`Preparação falhou: ${metodo} ${url} -> ${resposta.status} ${JSON.stringify(resposta.body)}`);
    }
    return resposta.body;
  }
}

setWorldConstructor(MundoRuanFest);
