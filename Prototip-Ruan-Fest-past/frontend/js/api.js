// =====================================================================
// api.js - comunicação com a API e controle do estado de autenticação
// =====================================================================

// Se a página foi aberta pelo próprio servidor (porta 3000) usamos caminhos
// relativos. Se foi aberta de outro jeito (Live Server, arquivo), apontamos
// para o servidor da API em localhost:3000.
const API_URL = window.API_URL || (window.location.port === "3000" ? "" : "http://localhost:3000");

// ---------------------------------------------------------------------
// Auth: guarda o token JWT e os dados do usuário no navegador
// ---------------------------------------------------------------------
const Auth = {
  CHAVE_TOKEN: "ruanfest_token",
  CHAVE_USUARIO: "ruanfest_usuario",

  salvar(token, usuario) {
    localStorage.setItem(this.CHAVE_TOKEN, token);
    localStorage.setItem(this.CHAVE_USUARIO, JSON.stringify(usuario));
  },

  token() {
    return localStorage.getItem(this.CHAVE_TOKEN);
  },

  usuario() {
    try {
      return JSON.parse(localStorage.getItem(this.CHAVE_USUARIO));
    } catch (erro) {
      return null;
    }
  },

  // O JWT tem 3 partes separadas por ponto; a do meio (payload) traz a data de expiração.
  expirado() {
    const token = this.token();
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      return payload.exp * 1000 < Date.now();
    } catch (erro) {
      return true;
    }
  },

  logado() {
    return Boolean(this.token()) && !this.expirado();
  },

  ehAdmin() {
    const usuario = this.usuario();
    return Boolean(usuario) && usuario.perfil === "ADMIN";
  },

  limpar() {
    localStorage.removeItem(this.CHAVE_TOKEN);
    localStorage.removeItem(this.CHAVE_USUARIO);
  },

  sair(motivo) {
    this.limpar();
    const destino = "login.html" + (motivo ? "?motivo=" + encodeURIComponent(motivo) : "");
    window.location.href = destino;
  }
};

// ---------------------------------------------------------------------
// ErroApi: erro devolvido pelo servidor (com status e detalhes de validação)
// ---------------------------------------------------------------------
class ErroApi extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes || [];
  }
}

// ---------------------------------------------------------------------
// Api: funções para chamar os endpoints
// ---------------------------------------------------------------------
const Api = {
  async requisicao(metodo, caminho, corpo) {
    const cabecalhos = { "Content-Type": "application/json" };
    if (Auth.token()) cabecalhos.Authorization = "Bearer " + Auth.token();

    let resposta;
    try {
      resposta = await fetch(API_URL + caminho, {
        method: metodo,
        headers: cabecalhos,
        body: corpo !== undefined ? JSON.stringify(corpo) : undefined
      });
    } catch (erro) {
      throw new ErroApi(0, "Não foi possível conectar ao servidor. Verifique se a API está rodando.");
    }

    const dados = resposta.status === 204 ? null : await resposta.json().catch(() => null);

    if (!resposta.ok) {
      // 401 fora do login = token vencido/inválido: volta para a tela de login
      if (resposta.status === 401 && Auth.token() && caminho !== "/auth/login") {
        Auth.sair("Sua sessão expirou. Entre novamente.");
      }
      throw new ErroApi(resposta.status, (dados && dados.erro) || "Erro inesperado", dados && dados.detalhes);
    }
    return dados;
  },

  get(caminho) {
    return this.requisicao("GET", caminho);
  },
  post(caminho, corpo) {
    return this.requisicao("POST", caminho, corpo);
  },
  put(caminho, corpo) {
    return this.requisicao("PUT", caminho, corpo);
  },
  excluir(caminho) {
    return this.requisicao("DELETE", caminho);
  },

  // ----- autenticação -----
  async login(email, senha) {
    const resposta = await this.post("/auth/login", { email, senha });
    Auth.salvar(resposta.token, resposta.usuario);
    return resposta.usuario;
  },

  registrar(nome, email, senha) {
    return this.post("/auth/register", { nome, email, senha });
  }
};
