const mongoose = require("mongoose");

const STATUS = ["AGENDADA", "CONFIRMADA", "ADIADA", "CANCELADA", "REALIZADA"];

const consultaSchema = new mongoose.Schema({
  pacienteId: { type: mongoose.Schema.Types.ObjectId, ref: "Paciente", required: true },
  nutricionistaId: { type: mongoose.Schema.Types.ObjectId, ref: "Nutricionista", required: true },
  data: { type: Date, required: true },
  horario: { type: String, required: true },
  status: { type: String, enum: STATUS, default: "AGENDADA" },
  // false quando a consulta é cancelada: o horário volta a ficar livre
  ocupaHorario: { type: Boolean, default: true },
});

// O banco impede dois agendamentos ativos do mesmo nutricionista no mesmo dia e horário.
consultaSchema.index(
  { nutricionistaId: 1, data: 1, horario: 1 },
  { unique: true, partialFilterExpression: { ocupaHorario: true } }
);

module.exports = mongoose.model("Consulta", consultaSchema);
module.exports.STATUS = STATUS;
