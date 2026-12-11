# language: pt
Funcionalidade: Catálogo de brinquedos e preços
  Como administrador
  Quero manter o catálogo de brinquedos e os preços por duração

  Contexto:
    Dado que estou autenticado como administrador

  Cenário: Cadastrar um brinquedo
    Quando eu faço uma requisição POST para "/brinquedos" com o corpo:
      """
      { "nome": "Pula-pula Gigante", "descricao": "Pula-pula de 5 metros" }
      """
    Então o sistema deve retornar status HTTP 201
    E a resposta deve conter o campo "nome" com o valor "Pula-pula Gigante"

  Cenário: Definir os preços de um brinquedo por duração
    Dado que existe um brinquedo chamado "Pula-pula Gigante"
    Quando eu faço uma requisição PUT para "/brinquedos/#brinquedo/precos" com o corpo:
      """
      { "precos": [ { "duracaoHoras": 2, "valor": 150 }, { "duracaoHoras": 3, "valor": 180 } ] }
      """
    Então o sistema deve retornar status HTTP 200

  Cenário: Não permite preço negativo
    Dado que existe um brinquedo chamado "Pula-pula Gigante"
    Quando eu faço uma requisição PUT para "/brinquedos/#brinquedo/precos" com o corpo:
      """
      { "precos": [ { "duracaoHoras": 2, "valor": -10 } ] }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Não permite brinquedo sem nome
    Quando eu faço uma requisição POST para "/brinquedos" com o corpo:
      """
      { "descricao": "Sem nome" }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Não permite dois brinquedos com o mesmo nome
    Dado que existe um brinquedo chamado "Tobogã Premium"
    Quando eu faço uma requisição POST para "/brinquedos" com o corpo:
      """
      { "nome": "Tobogã Premium" }
      """
    Então o sistema deve retornar status HTTP 409

  Cenário: Excluir um brinquedo
    Dado que existe um brinquedo chamado "Pula-pula Gigante"
    Quando eu faço uma requisição DELETE para "/brinquedos/#brinquedo"
    Então o sistema deve retornar status HTTP 204
