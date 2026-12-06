const { PORT } = require("./config");
const { conectar } = require("./config/db");
const seed = require("./config/seed");
const { Consulta } = require("./models");
const app = require("./app");

async function iniciar() {
  await conectar();
  await Consulta.init(); // garante a criação dos índices
  await seed();
  app.listen(PORT, () => console.log(`Sistema em http://localhost:${PORT}`));
}

iniciar().catch((err) => {
  console.error("Falha ao iniciar:", err.message);
  process.exit(1);
});
