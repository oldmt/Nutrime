const { Administrador, Nutricionista } = require("../models");

// Cria os dados iniciais na primeira execução (1 administrador e 2 nutricionistas).
async function seed() {
  if (!(await Administrador.exists({}))) {
    await Administrador.create({ nome: "Administrador" });
  }
  if (!(await Nutricionista.exists({}))) {
    await Nutricionista.insertMany([
      { nome: "Dra. Carla Mendes", crn: "CRN-4 12345" },
      { nome: "Dr. Paulo Ribeiro", crn: "CRN-4 67890" },
    ]);
  }
}

module.exports = seed;
