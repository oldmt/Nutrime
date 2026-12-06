const service = require("../services/consultaService");
const asyncHandler = require("../utils/asyncHandler");

exports.marcar = asyncHandler(async (req, res) => {
  res.status(201).json(await service.marcar(req.body));
});

exports.listar = asyncHandler(async (req, res) => {
  res.json(await service.listar(req.query));
});

exports.confirmar = asyncHandler(async (req, res) => {
  res.json(await service.confirmar(req.params.id));
});

exports.adiar = asyncHandler(async (req, res) => {
  res.json(await service.adiar(req.params.id, req.body));
});

exports.reagendar = asyncHandler(async (req, res) => {
  res.json(await service.reagendar(req.params.id, req.body));
});

exports.cancelar = asyncHandler(async (req, res) => {
  res.json(await service.cancelar(req.params.id));
});
