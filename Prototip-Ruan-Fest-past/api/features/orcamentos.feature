# language: pt
Funcionalidade: Orçamentos de locação
  Como administrador
  Quero montar orçamentos com locações, itens e deslocamentos
  E ver os totais calculados automaticamente

  Contexto:
    Dado que o catálogo de brinquedos e serviços está cadastrado
    E que existe um cliente chamado "Prefeitura de Teste"
    E que existe uma escola chamada "Escola Modelo"
    E que existe uma localidade chamada "Quadra Central"
    E que estou autenticado como administrador

  Cenário: Criar um orçamento
    Quando eu faço uma requisição POST para "/orcamentos" com o corpo:
      """
      { "clienteId": "#cliente", "titulo": "Dia das Crianças", "dataEmissao": "2026-09-23" }
      """
    Então o sistema deve retornar status HTTP 201
    E o número do orçamento deve seguir o formato "AAAA-NNNN"
    E a resposta deve conter o campo "status" com o valor "RASCUNHO"
    E o orçamento deve ter sido elaborado pelo usuário logado

  Cenário: Não permite orçamento para cliente inexistente
    Quando eu faço uma requisição POST para "/orcamentos" com o corpo:
      """
      { "clienteId": 9999, "titulo": "Orçamento Fantasma" }
      """
    Então o sistema deve retornar status HTTP 400
    E a mensagem de erro deve conter "cliente não encontrado"

  Cenário: Não permite orçamento sem cliente
    Quando eu faço uma requisição POST para "/orcamentos" com o corpo:
      """
      { "titulo": "Sem cliente" }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Não permite orçamento sem título
    Quando eu faço uma requisição POST para "/orcamentos" com o corpo:
      """
      { "clienteId": "#cliente" }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Não permite status inválido
    Dado que existe um orçamento para esse cliente
    Quando eu faço uma requisição PUT para "/orcamentos/#orcamento" com o corpo:
      """
      { "status": "INVENTADO" }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Aprovar um orçamento
    Dado que existe um orçamento para esse cliente
    Quando eu faço uma requisição PUT para "/orcamentos/#orcamento" com o corpo:
      """
      { "status": "APROVADO" }
      """
    Então o sistema deve retornar status HTTP 200
    E a resposta deve conter o campo "status" com o valor "APROVADO"

  Cenário: Adicionar uma locação gera os itens padrão
    Dado que existe um orçamento para esse cliente
    Quando eu faço uma requisição POST para "/orcamentos/#orcamento/locacoes" com o corpo:
      """
      { "escolaId": "#escola", "localidadeId": "#localidade", "dataEvento": "2026-10-02",
        "turno": "MANHA", "qtdAlunos": 30, "duracaoHoras": 2 }
      """
    Então o sistema deve retornar status HTTP 201
    E a locação criada deve ter 6 itens

  Cenário: Não permite a mesma escola, data e turno duas vezes no orçamento
    Dado que existe um orçamento para esse cliente
    E que existe uma locação dessa escola em "2026-10-02" no turno "MANHA" com duração de 2 horas
    Quando eu faço uma requisição POST para "/orcamentos/#orcamento/locacoes" com o corpo:
      """
      { "escolaId": "#escola", "localidadeId": "#localidade", "dataEvento": "2026-10-02",
        "turno": "MANHA", "qtdAlunos": 10, "duracaoHoras": 2 }
      """
    Então o sistema deve retornar status HTTP 409

  Cenário: Vincular a locação a um deslocamento do mesmo orçamento
    Dado que existe um orçamento para esse cliente
    E que existe um deslocamento de 100 reais neste orçamento
    Quando eu faço uma requisição POST para "/orcamentos/#orcamento/locacoes" com o corpo:
      """
      { "escolaId": "#escola", "localidadeId": "#localidade", "deslocamentoId": "#deslocamento",
        "dataEvento": "2026-10-02", "turno": "MANHA", "qtdAlunos": 20, "duracaoHoras": 2 }
      """
    Então o sistema deve retornar status HTTP 201
    E a resposta deve conter o campo "deslocamentoId" com o valor "#deslocamento"

  Cenário: Não permite vincular a locação a um deslocamento de outro orçamento
    Dado que existe um orçamento para esse cliente
    E que existe um deslocamento de 100 reais neste orçamento
    E que existe um segundo orçamento para esse cliente
    Quando eu faço uma requisição POST para "/orcamentos/#orcamento2/locacoes" com o corpo:
      """
      { "escolaId": "#escola", "localidadeId": "#localidade", "deslocamentoId": "#deslocamento",
        "dataEvento": "2026-10-02", "turno": "MANHA", "qtdAlunos": 20, "duracaoHoras": 2 }
      """
    Então o sistema deve retornar status HTTP 400
    E a mensagem de erro deve conter "outro orçamento"

  Cenário: Não permite turno inválido
    Dado que existe um orçamento para esse cliente
    Quando eu faço uma requisição POST para "/orcamentos/#orcamento/locacoes" com o corpo:
      """
      { "escolaId": "#escola", "localidadeId": "#localidade", "dataEvento": "2026-10-02",
        "turno": "MADRUGADA", "qtdAlunos": 10, "duracaoHoras": 2 }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Total calculado com uma locação de 2 horas e um deslocamento
    Dado que existe um orçamento para esse cliente
    E que existe uma locação dessa escola em "2026-10-02" no turno "MANHA" com duração de 2 horas
    E que existe um deslocamento de 100 reais neste orçamento
    Quando eu consulto os totais do orçamento
    Então o subtotal dos brinquedos deve ser 960
    E o total de deslocamento deve ser 100
    E o total geral deve ser 1060

  Cenário: Total com locações de 2 e 3 horas
    Dado que existe um orçamento para esse cliente
    E que existe uma locação dessa escola em "2026-10-02" no turno "MANHA" com duração de 2 horas
    E que existe uma locação dessa escola em "2026-10-03" no turno "MANHA" com duração de 3 horas
    Quando eu consulto os totais do orçamento
    Então o total geral deve ser 2060

  Cenário: O preço do item fica congelado depois de criado
    Dado que existe um orçamento para esse cliente
    E que existe uma locação dessa escola em "2026-10-02" no turno "MANHA" com duração de 2 horas
    Quando o preço do brinquedo "Pula-pula grande" passar a ser 999 reais para 2 horas
    E eu consulto os totais do orçamento
    Então o total geral deve ser 960

  Cenário: Total por escola
    Dado que existe um orçamento para esse cliente
    E que existe uma locação dessa escola em "2026-10-02" no turno "MANHA" com duração de 2 horas
    Quando eu faço uma requisição GET para "/orcamentos/#orcamento/totais-por-escola"
    Então o sistema deve retornar status HTTP 200
    E a resposta deve ser uma lista com 1 item

  Cenário: Não permite excluir cliente que já possui orçamento
    Dado que existe um orçamento para esse cliente
    Quando eu faço uma requisição DELETE para "/clientes/#cliente"
    Então o sistema deve retornar status HTTP 409

  Cenário: Excluir um orçamento remove suas locações
    Dado que existe um orçamento para esse cliente
    E que existe uma locação dessa escola em "2026-10-02" no turno "MANHA" com duração de 2 horas
    Quando eu faço uma requisição DELETE para "/orcamentos/#orcamento"
    Então o sistema deve retornar status HTTP 204
    Quando eu faço uma requisição GET para "/locacoes/#locacao"
    Então o sistema deve retornar status HTTP 404

  Cenário: Item de locação precisa ser brinquedo OU serviço
    Dado que existe um orçamento para esse cliente
    E que existe uma locação dessa escola em "2026-10-02" no turno "MANHA" com duração de 2 horas
    Quando eu faço uma requisição POST para "/locacoes/#locacao/itens" com o corpo:
      """
      { "brinquedoId": 1, "servicoId": 1, "quantidade": 1 }
      """
    Então o sistema deve retornar status HTTP 400

  Cenário: Orçamento inexistente retorna 404
    Quando eu faço uma requisição GET para "/orcamentos/9999"
    Então o sistema deve retornar status HTTP 404
