// Camada de acesso à API: todas as chamadas ao servidor passam por aqui.
async function api(url, { metodo = "GET", corpo } = {}) {
  const resp = await fetch(url, {
    method: metodo,
    headers: corpo ? { "Content-Type": "application/json" } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const json = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(json.erro || "Erro na requisição.");
  return json;
}
