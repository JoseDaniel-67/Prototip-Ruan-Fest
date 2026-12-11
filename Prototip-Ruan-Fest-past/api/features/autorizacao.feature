# language: pt
Funcionalidade: Controle de acesso por perfil
  Administradores podem cadastrar, editar e excluir.
  Usuários comuns (OPERADOR) podem apenas consultar.

  Cenário: Administrador pode excluir um cliente
    Dado que existe um cliente chamado "Prefeitura de Teste"
    E que estou autenticado como administrador
    Quando eu faço uma requisição DELETE para "/clientes/#cliente"
    Então o sistema deve retornar status HTTP 204

  Cenário: Usuário comum não pode excluir um cliente
    Dado que existe um cliente chamado "Prefeitura de Teste"
    E que estou autenticado como usuário comum
    Quando eu faço uma requisição DELETE para "/clientes/#cliente"
    Então o sistema deve retornar status HTTP 403

  Cenário: Usuário comum pode consultar clientes
    Dado que existe um cliente chamado "Prefeitura de Teste"
    E que estou autenticado como usuário comum
    Quando eu faço uma requisição GET para "/clientes"
    Então o sistema deve retornar status HTTP 200
    E a resposta deve ser uma lista com 1 item

  Cenário: Usuário comum não pode cadastrar um cliente
    Dado que estou autenticado como usuário comum
    Quando eu faço uma requisição POST para "/clientes" com o corpo:
      """
      { "nome": "Cliente Novo", "tipo": "EMPRESA" }
      """
    Então o sistema deve retornar status HTTP 403

  Cenário: Usuário comum não pode editar um brinquedo
    Dado que existe um brinquedo chamado "Pula-pula de Teste"
    E que estou autenticado como usuário comum
    Quando eu faço uma requisição PUT para "/brinquedos/#brinquedo" com o corpo:
      """
      { "nome": "Nome Alterado" }
      """
    Então o sistema deve retornar status HTTP 403

  Cenário: Usuário comum não pode excluir um orçamento
    Dado que existe um cliente chamado "Prefeitura de Teste"
    E que existe um orçamento para esse cliente
    E que estou autenticado como usuário comum
    Quando eu faço uma requisição DELETE para "/orcamentos/#orcamento"
    Então o sistema deve retornar status HTTP 403

  Cenário: Usuário não autenticado não pode cadastrar
    Dado que o usuário não está autenticado
    Quando eu faço uma requisição POST para "/clientes" com o corpo:
      """
      { "nome": "Cliente Novo" }
      """
    Então o sistema deve retornar status HTTP 401

  Cenário: Usuário comum não acessa a gestão de usuários
    Dado que estou autenticado como usuário comum
    Quando eu faço uma requisição GET para "/usuarios"
    Então o sistema deve retornar status HTTP 403

  Cenário: Administrador lista os usuários sem ver nenhuma senha
    Dado que estou autenticado como administrador
    Quando eu faço uma requisição GET para "/usuarios"
    Então o sistema deve retornar status HTTP 200
    E a resposta deve ser uma lista com 2 itens
    E a resposta não deve conter nenhuma senha

  Cenário: Administrador cadastra um novo administrador
    Dado que estou autenticado como administrador
    Quando eu faço uma requisição POST para "/usuarios" com o corpo:
      """
      { "nome": "Novo Admin", "email": "novo@teste.com", "senha": "senha123", "perfil": "ADMIN" }
      """
    Então o sistema deve retornar status HTTP 201
    E a resposta deve conter o campo "perfil" com o valor "ADMIN"

  Cenário: Administrador não pode excluir o próprio usuário
    Dado que estou autenticado como administrador
    Quando eu faço uma requisição GET para "/auth/me"
    E eu faço uma requisição DELETE para "/usuarios/1"
    Então o sistema deve retornar status HTTP 400
    E a mensagem de erro deve conter "próprio usuário"

  Cenário: Administrador não pode rebaixar o próprio perfil
    Dado que estou autenticado como administrador
    Quando eu faço uma requisição PUT para "/usuarios/1" com o corpo:
      """
      { "perfil": "OPERADOR" }
      """
    Então o sistema deve retornar status HTTP 400
