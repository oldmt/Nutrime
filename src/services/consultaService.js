const { Consulta, Paciente, Nutricionista } = require("../models");
const AppError = require("../utils/AppError");
const { exigirId, exigirDataHorario } = require("../utils/validacoes");
const { paraDate, paraTexto } = require("../utils/datas");

const MSG_OCUPADO = "Horário indisponível, escolha outro.";
const ABERTAS = ["AGENDADA", "CONFIRMADA", "ADIADA"];

// ---------- funções auxiliares ----------
function formatar(c) {
  return {
    id: c._id,
    pacienteId: c.pacienteId?._id,
    paciente: c.pacienteId?.nome,
    nutricionistaId: c.nutricionistaId?._id,
    nutricionista: c.nutricionistaId?.nome,
    data: paraTexto(c.data),
    horario: c.horario,
    status: c.status,
  };
}

async function detalhar(id) {
  const c = await Consulta.findById(id)
    .populate("pacienteId", "nome")
    .populate("nutricionistaId", "nome")
    .lean();
  return formatar(c);
}

async function buscar(id) {
  exigirId(id, "Consulta inválida.");
  const consulta = await Consulta.findById(id);
  if (!consulta) throw new AppError("Consulta não encontrada.", 404);
  return consulta;
}

function exigirStatus(consulta, permitidos, acao) {
  if (!permitidos.includes(consulta.status)) {
    throw new AppError(`Não é possível ${acao} uma consulta com status ${consulta.status}.`, 409);
  }
}

async function exigirHorarioLivre(nutricionistaId, data, horario, ignorarId) {
  const filtro = { nutricionistaId, data, horario, ocupaHorario: true };
  if (ignorarId) filtro._id = { $ne: ignorarId };
  if (await Consulta.exists(filtro)) throw new AppError(MSG_OCUPADO, 409);
}

// Usada por "adiar" (nutricionista) e "reagendar" (administrador)
async function remarcar(id, { data, horario }, { permitidos, acao, novoStatus }) {
  const consulta = await buscar(id);
  exigirStatus(consulta, permitidos, acao);
  exigirDataHorario(data, horario);

  const novaData = paraDate(data);
  if (novaData.getTime() === consulta.data.getTime() && horario === consulta.horario) {
    throw new AppError("Escolha uma data ou horário diferente do atual.", 400);
  }
  await exigirHorarioLivre(consulta.nutricionistaId, novaData, horario, consulta._id);

  consulta.data = novaData;
  consulta.horario = horario;
  consulta.status = novoStatus;
  await consulta.save();
  return detalhar(consulta._id);
}

// ---------- Funcionalidade 2: marcar consulta ----------
async function marcar({ pacienteId, nutricionistaId, data, horario }) {
  exigirId(pacienteId, "Selecione o paciente.");
  exigirId(nutricionistaId, "Selecione o nutricionista.");
  exigirDataHorario(data, horario);

  const [paciente, nutricionista] = await Promise.all([
    Paciente.exists({ _id: pacienteId }),
    Nutricionista.exists({ _id: nutricionistaId }),
  ]);
  if (!paciente || !nutricionista) {
    throw new AppError("Paciente ou nutricionista não encontrado.", 404);
  }

  const dataConsulta = paraDate(data);
  await exigirHorarioLivre(nutricionistaId, dataConsulta, horario);

  const consulta = await Consulta.create({ // status padrão: AGENDADA
    pacienteId, nutricionistaId, data: dataConsulta, horario,
  });
  return detalhar(consulta._id);
}

async function listar({ pacienteId, nutricionistaId } = {}) {
  const filtro = {};
  if (pacienteId) {
    exigirId(pacienteId, "Paciente inválido.");
    filtro.pacienteId = pacienteId;
  }
  if (nutricionistaId) {
    exigirId(nutricionistaId, "Nutricionista inválido.");
    filtro.nutricionistaId = nutricionistaId;
  }
  const lista = await Consulta.find(filtro)
    .populate("pacienteId", "nome")
    .populate("nutricionistaId", "nome")
    .sort({ data: 1, horario: 1 })
    .lean();
  return lista.map(formatar);
}

// ---------- Nutricionista ----------
async function confirmar(id) {
  const consulta = await buscar(id);
  exigirStatus(consulta, ["AGENDADA", "ADIADA"], "confirmar");
  consulta.status = "CONFIRMADA";
  await consulta.save();
  return detalhar(consulta._id);
}

function adiar(id, dados) {
  return remarcar(id, dados, {
    permitidos: ["AGENDADA", "CONFIRMADA"], acao: "adiar", novoStatus: "ADIADA",
  });
}

// ---------- Administrador ----------
function reagendar(id, dados) {
  return remarcar(id, dados, {
    permitidos: ABERTAS, acao: "reagendar", novoStatus: "AGENDADA",
  });
}

async function cancelar(id) {
  const consulta = await buscar(id);
  exigirStatus(consulta, ABERTAS, "cancelar");
  consulta.status = "CANCELADA";
  consulta.ocupaHorario = false; // libera o horário
  await consulta.save();
  return detalhar(consulta._id);
}

module.exports = { marcar, listar, confirmar, adiar, reagendar, cancelar };
