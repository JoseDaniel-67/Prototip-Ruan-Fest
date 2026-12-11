# language: pt
Funcionalidade: Cadastro de clientes (CRUD)
  Como administrador
  Quero cadastrar, consultar, editar e excluir clientes

  Contexto:
    Dado que estou autenticado como administrador

  Cenário: Cadastrar um cliente
    Quando eu faço uma requisição POST para "/clientes" com o corpo:
      """
      { "nome": "Prefeitura de Teste", "tipo": "PREFEITURA", "documento": "12.345.678/0001-90" }
      """
    Então o sistema deve retornar status HTTP 201
    E a resposta deve conter o campo "nome" com o valor "Prefeitura de Teste"
    E a resposta deve conter o campo "tipo" com o valor "PREFEITURA"

  Cenário: Listar clientes
    Dado que existe um cliente chamado "Cliente Um"
    Quando eu faço uma requisição GET para "/clientes"
    Então o sistema deve retornar status HTTP 200
    E a resposta deve ser uma lista com 1 item

  Cenário: Buscar um cliente pelo id
    Dado que existe um cliente chamado "Cliente Um"
    Quando eu faço uma requisição GET para "/clientes/#cliente"
    Então o sistema deve retornar status HTTP 200
    E a resposta deve conter o campo "nome" com o valor "Cliente Um"

  Cenário: Buscar um cliente que não existe
    Quando eu faço uma requisição GET para "/clientes/9999"
    Então o sistema deve retornar status HTTP 404

  Cenário: Editar um cliente
    Dado que existe um cliente chamado "Cliente Um"
    Quando eu faço uma requisição PUT para "/clientes/#cliente" com o corpo:
      """
      { "nome": "Cliente Editado", "telefone": "(83) 99999-0000" }
      """
    Então o sistema deve retornar status HTTP 200
    E a resposta deve conter o campo "nome" com o valor "Cliente Editado"

  Cenário: Excluir um cliente
    Dado que existe um cliente chamado "Cliente Um"
    Quando eu faço uma requisição DELETE para "/clientes/#cliente"
    Então o sistema deve retornar status HTTP 204
    Quando eu faço uma requisição GET para "/clientes/#cliente"
    Então o sistema deve retornar status HTTP 404

  Cenário: Não permite cadastrar cliente sem nome
    Quando eu faço uma requisição POST para "/clientes" com o corpo:
      """
      { "tipo": "EMPRESA" }
      """
    Então o sistema deve retornar status HTTP 400
    E a mensagem de erro deve conter "nome"

  Cenário: Não permite tipo de cliente inválido
    Quando eu faço uma requisição POST para "/clientes" com o corpo:
      """
      { "nome": "Cliente Estranho", "tipo": "ALIEN" }
      """
    Então o sistema deve retornar status HTTP 400
    E a mensagem de erro deve conter "PREFEITURA, EMPRESA ou PARTICULAR"

  Cenário: Não permite e-mail inválido no cliente
    Quando eu faço uma requisição POST para "/clientes" com o corpo:
      """
      { "nome": "Cliente Email", "email": "isso-nao-e-email" }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Não permite dois clientes com o mesmo documento
    Dado que existe um cliente chamado "Cliente Um"
    E eu faço uma requisição PUT para "/clientes/#cliente" com o corpo:
      """
      { "documento": "111.111.111-11" }
      """
    Quando eu faço uma requisição POST para "/clientes" com o corpo:
      """
      { "nome": "Cliente Dois", "documento": "111.111.111-11" }
      """
    Então o sistema deve retornar status HTTP 409

  Cenário: Rota inexistente retorna 404 em JSON
    Quando eu faço uma requisição GET para "/rota-que-nao-existe"
    Então o sistema deve retornar status HTTP 404
    E a mensagem de erro deve conter "Rota não encontrada"
