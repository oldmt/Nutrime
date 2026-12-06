const mongoose = require("mongoose");

const pacienteSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  telefone: { type: String, required: true },
  administradorId: { type: mongoose.Schema.Types.ObjectId, ref: "Administrador", required: true },
});

module.exports = mongoose.model("Paciente", pacienteSchema);
