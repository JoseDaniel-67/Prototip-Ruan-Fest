// Variáveis de ambiente dos testes. Precisa ser carregado ANTES do app/banco.
process.env.NODE_ENV = "test";
process.env.DB_STORAGE = ":memory:"; // banco só em memória: não mexe nos dados reais
process.env.JWT_SECRET = "segredo-somente-para-testes";
process.env.JWT_EXPIRES_IN = "1h";
