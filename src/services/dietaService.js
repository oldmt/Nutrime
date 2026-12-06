const { Dieta, Paciente, Nutricionista } = require("../models");
const AppError = require("../utils/AppError");
const { exigirId } = require("../utils/validacoes");
const { dataValida, paraDate, paraTexto } = require("../utils/datas");

function formatar(d) {
  return {
    id: d._id,
    pacienteId: d.pacienteId,
    nutricionista: d.nutricionistaId?.nome,
    descricao: d.descricao,
    dataInicio: paraTexto(d.dataInicio),
    ativa: d.ativa,
  };
}

// Nutricionista prescreve uma dieta. Só uma dieta fica ativa por paciente.
async function prescrever({ pacienteId, nutricionistaId, descricao, dataInicio }) {
  exigirId(pacienteId, "Selecione o paciente.");
  exigirId(nutricionistaId, "Selecione o nutricionista.");
  descricao = String(descricao || "").trim();
  if (descricao.length < 10) {
    throw new AppError("Descreva o plano alimentar (mínimo de 10 caracteres).", 400);
  }
  if (!dataValida(dataInicio)) throw new AppError("Data de início inválida.", 400);

  const [paciente, nutricionista] = await Promise.all([
    Paciente.exists({ _id: pacienteId }),
    Nutricionista.exists({ _id: nutricionistaId }),
  ]);
  if (!paciente || !nutricionista) {
    throw new AppError("Paciente ou nutricionista não encontrado.", 404);
  }

  await Dieta.updateMany({ pacienteId, ativa: true }, { ativa: false });
  const dieta = await Dieta.create({
    pacienteId, nutricionistaId, descricao, dataInicio: paraDate(dataInicio),
  });
  return formatar(dieta);
}

// Paciente verifica suas dietas (a mais recente primeiro).
async function listarPorPaciente(pacienteId) {
  exigirId(pacienteId, "Selecione o paciente.");
  const dietas = await Dieta.find({ pacienteId })
    .populate("nutricionistaId", "nome")
    .sort({ dataInicio: -1, _id: -1 })
    .lean();
  return dietas.map(formatar);
}

module.exports = { prescrever, listarPorPaciente };
