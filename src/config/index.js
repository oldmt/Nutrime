// Lê as variáveis do arquivo .env (se existir) e centraliza as configurações.
require("dotenv").config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/clinica";
const PORT = Number(process.env.PORT) || 3000;

module.exports = { MONGO_URI, PORT };
