const service = require("../services/dietaService");
const asyncHandler = require("../utils/asyncHandler");

exports.prescrever = asyncHandler(async (req, res) => {
  res.status(201).json(await service.prescrever(req.body));
});

exports.listar = asyncHandler(async (req, res) => {
  res.json(await service.listarPorPaciente(req.query.pacienteId));
});
