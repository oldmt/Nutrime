const mongoose = require("mongoose");

const dietaSchema = new mongoose.Schema({
  pacienteId: { type: mongoose.Schema.Types.ObjectId, ref: "Paciente", required: true },
  nutricionistaId: { type: mongoose.Schema.Types.ObjectId, ref: "Nutricionista", required: true },
  descricao: { type: String, required: true, trim: true },
  dataInicio: { type: Date, required: true },
  ativa: { type: Boolean, default: true },
});

module.exports = mongoose.model("Dieta", dietaSchema);
