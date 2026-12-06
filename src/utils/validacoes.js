const AppError = require("./AppError");
const { dataValida, hoje, agora } = require("./datas");

function exigirId(valor, mensagem) {
  if (!/^[0-9a-fA-F]{24}$/.test(String(valor || ""))) throw new AppError(mensagem, 400);
}

// Valida data e horário de uma consulta e impede datas/horários que já passaram.
function exigirDataHorario(data, horario) {
  if (!dataValida(data)) throw new AppError("Data inválida.", 400);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario || "")) {
    throw new AppError("Horário inválido. Use HH:mm.", 400);
  }
  if (data < hoje() || (data === hoje() && horario < agora())) {
    throw new AppError("A data e o horário não podem estar no passado.", 400);
  }
}

module.exports = { exigirId, exigirDataHorario };
