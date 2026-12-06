const AppError = require("../utils/AppError");

function naoEncontrado(req, res) {
  res.status(404).json({ erro: "Rota não encontrada." });
}

// Converte qualquer erro em uma resposta JSON { erro: "mensagem" }
function tratarErros(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) {
    return res.status(err.status).json({ erro: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido." });
  }
  if (err.code === 11000) { // índice único violado (dois pedidos simultâneos)
    return res.status(409).json({ erro: "Horário indisponível, escolha outro." });
  }
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ erro: "Dados inválidos." });
  }
  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor." });
}

module.exports = { naoEncontrado, tratarErros };
