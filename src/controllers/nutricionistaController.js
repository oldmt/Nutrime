const service = require("../services/nutricionistaService");
const asyncHandler = require("../utils/asyncHandler");

exports.listar = asyncHandler(async (req, res) => {
  res.json(await service.listar());
});
