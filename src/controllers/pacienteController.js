const service = require("../services/pacienteService");
const asyncHandler = require("../utils/asyncHandler");

exports.cadastrar = asyncHandler(async (req, res) => {
  res.status(201).json(await service.cadastrar(req.body));
});

exports.listar = asyncHandler(async (req, res) => {
  res.json(await service.listar());
});
