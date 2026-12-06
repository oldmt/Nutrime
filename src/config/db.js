const mongoose = require("mongoose");
const { MONGO_URI } = require("./index");

async function conectar() {
  await mongoose.connect(MONGO_URI);
  console.log("Conectado ao MongoDB.");
}

module.exports = { conectar };
