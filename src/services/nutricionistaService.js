const { Nutricionista } = require("../models");

async function listar() {
  const lista = await Nutricionista.find().sort({ nome: 1 }).lean();
  return lista.map((n) => ({ id: n._id, nome: n.nome, crn: n.crn }));
}

module.exports = { listar };
