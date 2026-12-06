const mongoose = require("mongoose");

const nutricionistaSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  crn: { type: String, required: true, unique: true },
});

module.exports = mongoose.model("Nutricionista", nutricionistaSchema);
