# language: pt
Funcionalidade: Autenticação de usuários
  Para proteger o sistema
  Como usuário da Ruan Fest
  Quero me cadastrar e entrar com e-mail e senha, recebendo um token JWT

  Cenário: Cadastro de usuário realizado com sucesso
    Quando eu me cadastro com nome "Maria Souza", e-mail "maria@teste.com" e senha "minhasenha"
    Então o sistema deve retornar status HTTP 201
    E o usuário criado deve ter o perfil "OPERADOR"
    E a resposta deve trazer o e-mail "maria@teste.com"
    E a resposta não deve conter nenhuma senha

  Cenário: Cadastro público nunca cria administradores
    Quando eu me cadastro informando o perfil "ADMIN"
    Então o sistema deve retornar status HTTP 201
    E o usuário criado deve ter o perfil "OPERADOR"

  Cenário: Cadastro com e-mail já utilizado
    Quando eu me cadastro com nome "Outro Admin", e-mail "admin@teste.com" e senha "minhasenha"
    Então o sistema deve retornar status HTTP 409

  Cenário: Cadastro com senha muito curta
    Quando eu me cadastro com nome "Maria Souza", e-mail "maria@teste.com" e senha "123"
    Então o sistema deve retornar status HTTP 400
    E a mensagem de erro deve conter "pelo menos 6 caracteres"

  Cenário: Cadastro com e-mail inválido
    Quando eu me cadastro com nome "Maria Souza", e-mail "isso-nao-e-email" e senha "minhasenha"
    Então o sistema deve retornar status HTTP 400

  Cenário: Login realizado com sucesso
    Dado que existe um usuário cadastrado
    Quando o usuário informar suas credenciais válidas
    Então o sistema deve autenticar o usuário
    E retornar um token JWT
    E a resposta não deve conter nenhuma senha

  Cenário: Login com senha incorreta
    Dado que existe um usuário cadastrado
    Quando o usuário informar uma senha incorreta
    Então o sistema deve retornar erro de autenticação

  Cenário: Login com e-mail que não existe
    Quando o usuário informar o e-mail "fantasma@teste.com" e a senha "qualquercoisa"
    Então o sistema deve retornar erro de autenticação

  Cenário: Login sem informar as credenciais
    Quando o usuário tentar fazer login sem informar as credenciais
    Então o sistema deve retornar status HTTP 400

  Cenário: Usuário inativo não consegue entrar
    Dado que existe um usuário inativo com e-mail "inativo@teste.com" e senha "senha123"
    Quando o usuário informar o e-mail "inativo@teste.com" e a senha "senha123"
    Então o sistema deve retornar erro de autenticação

  Cenário: Acesso a uma rota protegida sem autenticação
    Dado que o usuário não está autenticado
    Quando tentar acessar uma rota protegida
    Então o sistema deve retornar status HTTP 401

  Cenário: Acesso a uma rota protegida com token inválido
    Dado que o usuário possui um token inválido
    Quando tentar acessar uma rota protegida
    Então o sistema deve retornar status HTTP 401
    E a mensagem de erro deve conter "Token inválido"

  Cenário: Acesso com token assinado por outro segredo
    Dado que o usuário possui um token assinado com outro segredo
    Quando tentar acessar uma rota protegida
    Então o sistema deve retornar status HTTP 401

  Cenário: Acesso com token expirado
    Dado que o usuário possui um token expirado
    Quando tentar acessar uma rota protegida
    Então o sistema deve retornar status HTTP 401
    E a mensagem de erro deve conter "Token expirado"

  Cenário: Consulta dos dados do usuário logado
    Dado que estou autenticado como administrador
    Quando eu faço uma requisição GET para "/auth/me"
    Então o sistema deve retornar status HTTP 200
    E a resposta deve trazer o e-mail "admin@teste.com"
