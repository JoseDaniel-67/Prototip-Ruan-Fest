require("./ambiente");
const { Before, BeforeAll, AfterAll, setDefaultTimeout } = require("@cucumber/cucumber");
const { sequelize, Usuario } = require("../../src/models");
const { hashSenha } = require("../../src/utils/hash");
const { ADMIN, OPERADOR } = require("./dados");

setDefaultTimeout(15 * 1000);

BeforeAll(async () => {
  await sequelize.authenticate();
});

// Antes de CADA cenário: banco zerado + dois usuários conhecidos.
// Assim os cenários são independentes e a ordem de execução não importa.
Before(async () => {
  await sequelize.sync({ force: true });
  for (const { senha, ...dados } of [ADMIN, OPERADOR]) {
    await Usuario.create({ ...dados, senhaHash: await hashSenha(senha) });
  }
});

AfterAll(async () => {
  await sequelize.close();
});
