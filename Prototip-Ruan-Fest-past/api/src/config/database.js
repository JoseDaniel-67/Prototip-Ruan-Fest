const path = require("path");
const fs = require("fs");
const { Sequelize } = require("sequelize");
require("dotenv").config({ quiet: true });

// Em produção/desenvolvimento o banco é um arquivo SQLite.
// Nos testes (Cucumber) usamos um banco em memória, para os testes serem
// independentes e nunca mexerem nos dados reais.
let storage = process.env.DB_STORAGE;

if (!storage) {
  const pastaDoBanco = path.resolve(__dirname, "../../database");
  fs.mkdirSync(pastaDoBanco, { recursive: true });
  storage = path.join(pastaDoBanco, "ruanfest.sqlite");
}

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage,
  logging: process.env.DB_LOGGING === "true" ? console.log : false
});

module.exports = sequelize;
