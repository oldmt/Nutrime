const { Paciente, Administrador } = require("../models");
const AppError = require("../utils/AppError");

const formatar = (p) => ({ id: p._id, nome: p.nome, telefone: p.telefone });

// Funcionalidade 1: cadastrar paciente
async function cadastrar({ nome, telefone }) {
  nome = String(nome || "").trim();
  telefone = String(telefone || "").replace(/\D/g, "");

  if (nome.length < 3) throw new AppError("Informe o nome completo do paciente.", 400);
  if (telefone.length < 10 || telefone.length > 11) {
    throw new AppError("Telefone inválido. Use DDD + número.", 400);
  }

  const admin = await Administrador.findOne(); // administrador responsável pelo cadastro
  const paciente = await Paciente.create({ nome, telefone, administradorId: admin._id });
  return formatar(paciente);
}

async function listar() {
  const pacientes = await Paciente.find().sort({ nome: 1 }).lean();
  return pacientes.map(formatar);
}

module.exports = { cadastrar, listar };
