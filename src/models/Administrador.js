const mongoose = require("mongoose");

const administradorSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
});

module.exports = mongoose.model("Administrador", administradorSchema);
