// Documentação OpenAPI 3 da API (exibida em /docs pelo Swagger UI).
// Os "helpers" abaixo evitam repetir o mesmo bloco para cada recurso.

const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });
const jsonBody = (schema) => ({ required: true, content: { "application/json": { schema } } });
const jsonResp = (descricao, schema) => ({
  description: descricao,
  content: { "application/json": { schema } }
});
const erro = (descricao) => jsonResp(descricao, ref("Erro"));

const exigeLogin = [{ bearerAuth: [] }];
const idParam = { name: "id", in: "path", required: true, schema: { type: "integer" } };
const param = (nome) => ({ name: nome, in: "path", required: true, schema: { type: "integer" } });

const R401 = erro("Não autenticado (token ausente, inválido ou expirado)");
const R403 = erro("Sem permissão (apenas ADMIN pode criar, editar e excluir)");
const R404 = erro("Registro não encontrado");
const R400 = erro("Dados inválidos");
const R409 = erro("Conflito (valor repetido ou registros relacionados)");

// CRUD completo de um recurso simples
function crud(base, tag, schema, entrada, opcoes = {}) {
  const adminSo = opcoes.adminSo ? " (somente ADMIN)" : "";
  return {
    [base]: {
      get: {
        tags: [tag],
        summary: `Lista ${tag.toLowerCase()}${adminSo}`,
        security: exigeLogin,
        responses: { 200: jsonResp("Lista", { type: "array", items: ref(schema) }), 401: R401, 403: R403 }
      },
      post: {
        tags: [tag],
        summary: `Cadastra (somente ADMIN)`,
        security: exigeLogin,
        requestBody: jsonBody(ref(entrada || schema)),
        responses: { 201: jsonResp("Criado", ref(schema)), 400: R400, 401: R401, 403: R403, 409: R409 }
      }
    },
    [`${base}/{id}`]: {
      get: {
        tags: [tag],
        summary: "Busca por ID",
        security: exigeLogin,
        parameters: [idParam],
        responses: { 200: jsonResp("Encontrado", ref(schema)), 401: R401, 403: R403, 404: R404 }
      },
      put: {
        tags: [tag],
        summary: "Atualiza (somente ADMIN)",
        security: exigeLogin,
        parameters: [idParam],
        requestBody: jsonBody(ref(entrada || schema)),
        responses: { 200: jsonResp("Atualizado", ref(schema)), 400: R400, 401: R401, 403: R403, 404: R404, 409: R409 }
      },
      delete: {
        tags: [tag],
        summary: "Exclui (somente ADMIN)",
        security: exigeLogin,
        parameters: [idParam],
        responses: { 204: { description: "Excluído" }, 401: R401, 403: R403, 404: R404, 409: R409 }
      }
    }
  };
}

const str = { type: "string" };
const int = { type: "integer" };
const num = { type: "number" };
const bool = { type: "boolean" };
const data = { type: "string", format: "date", example: "2026-10-02" };

const schemas = {
  Erro: { type: "object", properties: { erro: str, detalhes: { type: "array", items: { type: "object" } } } },
  Usuario: {
    type: "object",
    properties: { id: int, nome: str, email: str, perfil: { type: "string", enum: ["ADMIN", "OPERADOR"] }, ativo: bool }
  },
  UsuarioEntrada: {
    type: "object",
    required: ["nome", "email", "senha"],
    properties: {
      nome: str,
      email: str,
      senha: { type: "string", minLength: 6 },
      perfil: { type: "string", enum: ["ADMIN", "OPERADOR"] },
      ativo: bool
    }
  },
  Registro: {
    type: "object",
    required: ["nome", "email", "senha"],
    properties: { nome: str, email: str, senha: { type: "string", minLength: 6 } }
  },
  Login: {
    type: "object",
    required: ["email", "senha"],
    properties: {
      email: { type: "string", example: "admin@ruanfest.com" },
      senha: { type: "string", example: "Admin@123" }
    }
  },
  LoginResposta: {
    type: "object",
    properties: { token: str, tipo: { type: "string", example: "Bearer" }, expiraEm: str, usuario: ref("Usuario") }
  },
  Cliente: {
    type: "object",
    required: ["nome"],
    properties: {
      id: int,
      nome: str,
      tipo: { type: "string", enum: ["PREFEITURA", "EMPRESA", "PARTICULAR"] },
      documento: str,
      telefone: str,
      email: str
    }
  },
  Escola: { type: "object", required: ["nome"], properties: { id: int, nome: str, ativa: bool } },
  Localidade: {
    type: "object",
    required: ["nome"],
    properties: {
      id: int,
      nome: str,
      tipoEspaco: { type: "string", enum: ["QUADRA", "GINASIO", "ESCOLA", "OUTRO"] },
      exigeTransporteTerceiros: bool
    }
  },
  Brinquedo: { type: "object", required: ["nome"], properties: { id: int, nome: str, descricao: str, ativo: bool } },
  Precos: {
    type: "object",
    required: ["precos"],
    properties: { precos: { type: "array", items: { type: "object", properties: { duracaoHoras: int, valor: num } } } }
  },
  Servico: {
    type: "object",
    required: ["nome", "valor"],
    properties: { id: int, nome: str, descricao: str, quantidadeOuTempo: str, valor: num, ativo: bool }
  },
  Orcamento: {
    type: "object",
    required: ["clienteId", "titulo"],
    properties: {
      id: int,
      numero: { type: "string", example: "2026-0001" },
      clienteId: int,
      titulo: str,
      dataEmissao: data,
      status: { type: "string", enum: ["RASCUNHO", "ENVIADO", "APROVADO", "RECUSADO"] },
      observacoes: str
    }
  },
  Totais: { type: "object", properties: { subtotalBrinquedos: num, totalDeslocamento: num, totalGeral: num } },
  TotalEscola: { type: "object", properties: { escolaId: int, escolaNome: str, totalEscola: num } },
  Locacao: {
    type: "object",
    required: ["escolaId", "localidadeId", "dataEvento", "turno", "qtdAlunos"],
    properties: {
      id: int,
      escolaId: int,
      localidadeId: int,
      deslocamentoId: { type: "integer", nullable: true },
      dataEvento: data,
      turno: { type: "string", enum: ["MANHA", "TARDE", "NOITE"] },
      horarioInicio: { type: "string", example: "07:30" },
      qtdAlunos: int,
      duracaoHoras: { type: "integer", example: 2 }
    }
  },
  Deslocamento: {
    type: "object",
    required: ["localidadeId", "dataDeslocamento"],
    properties: {
      id: int,
      localidadeId: int,
      dataDeslocamento: data,
      descricao: str,
      prestador: str,
      valor: { type: "number", nullable: true }
    }
  },
  Item: {
    type: "object",
    description: "Informe brinquedoId OU servicoId (exatamente um dos dois).",
    properties: { id: int, brinquedoId: int, servicoId: int, quantidade: int, valorUnitario: num }
  }
};

const paths = {
  "/auth/register": {
    post: {
      tags: ["Autenticação"],
      summary: "Cadastro de usuário (sempre com perfil OPERADOR)",
      requestBody: jsonBody(ref("Registro")),
      responses: {
        201: jsonResp("Usuário criado", { type: "object", properties: { usuario: ref("Usuario") } }),
        400: R400,
        409: R409
      }
    }
  },
  "/auth/login": {
    post: {
      tags: ["Autenticação"],
      summary: "Login: devolve um token JWT",
      requestBody: jsonBody(ref("Login")),
      responses: {
        200: jsonResp("Autenticado", ref("LoginResposta")),
        400: R400,
        401: erro("E-mail ou senha inválidos")
      }
    }
  },
  "/auth/me": {
    get: {
      tags: ["Autenticação"],
      summary: "Dados do usuário logado",
      security: exigeLogin,
      responses: {
        200: jsonResp("Usuário logado", { type: "object", properties: { usuario: ref("Usuario") } }),
        401: R401
      }
    }
  },
  ...crud("/usuarios", "Usuários", "Usuario", "UsuarioEntrada", { adminSo: true }),
  ...crud("/clientes", "Clientes", "Cliente"),
  ...crud("/escolas", "Escolas", "Escola"),
  ...crud("/localidades", "Localidades", "Localidade"),
  ...crud("/brinquedos", "Brinquedos", "Brinquedo"),
  ...crud("/servicos", "Serviços", "Servico"),
  ...crud("/orcamentos", "Orçamentos", "Orcamento"),
  "/brinquedos/{id}/precos": {
    put: {
      tags: ["Brinquedos"],
      summary: "Define os preços por duração (somente ADMIN)",
      security: exigeLogin,
      parameters: [idParam],
      requestBody: jsonBody(ref("Precos")),
      responses: { 200: jsonResp("Brinquedo com preços", ref("Brinquedo")), 400: R400, 401: R401, 403: R403, 404: R404 }
    }
  },
  "/orcamentos/{id}/totais": {
    get: {
      tags: ["Orçamentos"],
      summary: "Subtotal, deslocamento e total geral (calculados)",
      security: exigeLogin,
      parameters: [idParam],
      responses: { 200: jsonResp("Totais", ref("Totais")), 401: R401, 404: R404 }
    }
  },
  "/orcamentos/{id}/totais-por-escola": {
    get: {
      tags: ["Orçamentos"],
      summary: "Total por escola",
      security: exigeLogin,
      parameters: [idParam],
      responses: { 200: jsonResp("Totais", { type: "array", items: ref("TotalEscola") }), 401: R401, 404: R404 }
    }
  },
  "/orcamentos/{orcamentoId}/locacoes": {
    get: {
      tags: ["Locações"],
      summary: "Lista as locações do orçamento",
      security: exigeLogin,
      parameters: [param("orcamentoId")],
      responses: { 200: jsonResp("Lista", { type: "array", items: ref("Locacao") }), 401: R401, 404: R404 }
    },
    post: {
      tags: ["Locações"],
      summary: "Cria locação (já gera os itens padrão) — somente ADMIN",
      security: exigeLogin,
      parameters: [param("orcamentoId")],
      requestBody: jsonBody(ref("Locacao")),
      responses: { 201: jsonResp("Criada", ref("Locacao")), 400: R400, 401: R401, 403: R403, 404: R404, 409: R409 }
    }
  },
  "/locacoes/{id}": {
    get: {
      tags: ["Locações"],
      summary: "Busca locação",
      security: exigeLogin,
      parameters: [idParam],
      responses: { 200: jsonResp("Locação", ref("Locacao")), 401: R401, 404: R404 }
    },
    put: {
      tags: ["Locações"],
      summary: "Atualiza locação (somente ADMIN)",
      security: exigeLogin,
      parameters: [idParam],
      requestBody: jsonBody(ref("Locacao")),
      responses: { 200: jsonResp("Atualizada", ref("Locacao")), 400: R400, 401: R401, 403: R403, 404: R404, 409: R409 }
    },
    delete: {
      tags: ["Locações"],
      summary: "Exclui locação e seus itens (somente ADMIN)",
      security: exigeLogin,
      parameters: [idParam],
      responses: { 204: { description: "Excluída" }, 401: R401, 403: R403, 404: R404 }
    }
  },
  "/locacoes/{locacaoId}/itens": {
    post: {
      tags: ["Itens"],
      summary: "Adiciona item extra à locação (somente ADMIN)",
      security: exigeLogin,
      parameters: [param("locacaoId")],
      requestBody: jsonBody(ref("Item")),
      responses: { 201: jsonResp("Criado", ref("Item")), 400: R400, 401: R401, 403: R403, 404: R404, 409: R409 }
    }
  },
  "/itens/{id}": {
    put: {
      tags: ["Itens"],
      summary: "Atualiza quantidade/valor do item (somente ADMIN)",
      security: exigeLogin,
      parameters: [idParam],
      requestBody: jsonBody(ref("Item")),
      responses: { 200: jsonResp("Atualizado", ref("Item")), 400: R400, 401: R401, 403: R403, 404: R404 }
    },
    delete: {
      tags: ["Itens"],
      summary: "Exclui item (somente ADMIN)",
      security: exigeLogin,
      parameters: [idParam],
      responses: { 204: { description: "Excluído" }, 401: R401, 403: R403, 404: R404 }
    }
  },
  "/orcamentos/{orcamentoId}/deslocamentos": {
    get: {
      tags: ["Deslocamentos"],
      summary: "Lista deslocamentos do orçamento",
      security: exigeLogin,
      parameters: [param("orcamentoId")],
      responses: { 200: jsonResp("Lista", { type: "array", items: ref("Deslocamento") }), 401: R401, 404: R404 }
    },
    post: {
      tags: ["Deslocamentos"],
      summary: "Cadastra deslocamento (somente ADMIN)",
      security: exigeLogin,
      parameters: [param("orcamentoId")],
      requestBody: jsonBody(ref("Deslocamento")),
      responses: { 201: jsonResp("Criado", ref("Deslocamento")), 400: R400, 401: R401, 403: R403, 404: R404 }
    }
  },
  "/deslocamentos/{id}": {
    get: {
      tags: ["Deslocamentos"],
      summary: "Busca deslocamento",
      security: exigeLogin,
      parameters: [idParam],
      responses: { 200: jsonResp("Deslocamento", ref("Deslocamento")), 401: R401, 404: R404 }
    },
    put: {
      tags: ["Deslocamentos"],
      summary: "Atualiza deslocamento (somente ADMIN)",
      security: exigeLogin,
      parameters: [idParam],
      requestBody: jsonBody(ref("Deslocamento")),
      responses: { 200: jsonResp("Atualizado", ref("Deslocamento")), 400: R400, 401: R401, 403: R403, 404: R404 }
    },
    delete: {
      tags: ["Deslocamentos"],
      summary: "Exclui deslocamento (somente ADMIN)",
      security: exigeLogin,
      parameters: [idParam],
      responses: { 204: { description: "Excluído" }, 401: R401, 403: R403, 404: R404 }
    }
  }
};

module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Ruan Fest API",
    version: "1.0.0",
    description:
      "API de orçamentos de locação de brinquedos.\n\n" +
      "**Como testar rotas protegidas:** faça `POST /auth/login`, copie o `token` da resposta, " +
      "clique em **Authorize** (cadeado) e cole o token."
  },
  servers: [{ url: "/" }],
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas
  },
  paths
};
