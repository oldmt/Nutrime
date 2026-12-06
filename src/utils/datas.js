// Datas são recebidas como "AAAA-MM-DD" e guardadas no banco como Date (UTC, meia-noite).
function dataValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto || "")) return false;
  const d = new Date(`${texto}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texto;
}

const paraDate = (texto) => new Date(`${texto}T00:00:00.000Z`);
const paraTexto = (date) => date.toISOString().slice(0, 10);

// Data e hora locais do servidor
const hoje = () => new Date().toLocaleDateString("sv-SE");
const agora = () => new Date().toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

module.exports = { dataValida, paraDate, paraTexto, hoje, agora };
