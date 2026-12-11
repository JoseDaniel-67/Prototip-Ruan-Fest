const crypto = require("crypto");
require("dotenv").config({ quiet: true });

// Segredo usado para assinar os tokens JWT.
// Em produção ele é OBRIGATÓRIO (definido no .env). Em desenvolvimento, se
// faltar, geramos um segredo aleatório (os tokens deixam de valer ao reiniciar).
let secret = process.env.JWT_SECRET;

if (!secret) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET não definido. Configure-o no arquivo .env (veja .env.example).");
  }
  secret = crypto.randomBytes(32).toString("hex");
  console.warn("[aviso] JWT_SECRET não definido no .env: usando um segredo temporário.");
}

module.exports = {
  secret,
  expiresIn: process.env.JWT_EXPIRES_IN || "8h"
};
