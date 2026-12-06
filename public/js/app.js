// ---------- Estado e utilitários ----------
const $ = (id) => document.getElementById(id);
const ABERTAS = ["AGENDADA", "CONFIRMADA", "ADIADA"];

let pacientes = [];
let nutricionistas = [];
let perfilAtual = "administrador";
let remarcacao = null; // { id, acao } da consulta que está sendo adiada/reagendada

function criar(tag, props = {}, ...filhos) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...filhos);
  return el;
}

function mensagem(id, texto, ok) {
  const el = $(id);
  el.textContent = texto;
  el.className = "msg " + (ok ? "ok" : "erro");
}

function limparMensagem(id) {
  $(id).className = "msg";
}

const formatarData = (iso) => iso.split("-").reverse().join("/");
const hojeISO = () => new Date().toLocaleDateString("sv-SE");

function preencherSelect(select, itens, placeholder) {
  const atual = select.value;
  select.replaceChildren(criar("option", { value: "", textContent: placeholder }));
  itens.forEach((i) => select.append(criar("option", { value: i.id, textContent: i.nome })));
  if (itens.some((i) => i.id === atual)) select.value = atual;
}

function renderLista(ul, itens, textoVazio, montar) {
  ul.replaceChildren();
  if (!itens.length) {
    ul.append(criar("li", { className: "vazio", textContent: textoVazio }));
    return;
  }
  itens.forEach((i) => ul.append(montar(i)));
}

function itemConsulta(c, quem, acoes = []) {
  const detalhe = { ambos: `${c.paciente} com ${c.nutricionista}`, paciente: c.paciente, nutricionista: c.nutricionista }[quem];
  const li = criar("li", {},
    criar("div", { className: "linha-topo" },
      criar("strong", { textContent: `${formatarData(c.data)} às ${c.horario}` }),
      criar("span", { className: `status ${c.status}`, textContent: c.status })),
    criar("div", { className: "detalhe", textContent: detalhe }));

  if (acoes.length) {
    const barra = criar("div", { className: "acoes" });
    acoes.forEach((a) => barra.append(
      criar("button", { type: "button", className: `btn-mini ${a.classe || ""}`, textContent: a.texto, onclick: a.executar })));
    li.append(barra);
  }
  return li;
}

function itemDieta(d) {
  return criar("li", {},
    criar("div", { className: "linha-topo" },
      criar("strong", { textContent: `Início em ${formatarData(d.dataInicio)}` }),
      criar("span", { className: `status ${d.ativa ? "CONFIRMADA" : "REALIZADA"}`, textContent: d.ativa ? "ATIVA" : "ENCERRADA" })),
    criar("div", { className: "detalhe", textContent: `Prescrita por ${d.nutricionista}` }),
    criar("div", { className: "descricao", textContent: d.descricao }));
}

// ---------- Dados base (pacientes e nutricionistas) ----------
async function carregarBase() {
  [pacientes, nutricionistas] = await Promise.all([api("/api/pacientes"), api("/api/nutricionistas")]);
  preencherSelect($("sel-paciente-perfil"), pacientes, "Selecione o paciente");
  preencherSelect($("sel-paciente-dieta"), pacientes, "Selecione o paciente");
  preencherSelect($("sel-nutri-marcar"), nutricionistas, "Selecione o nutricionista");
  preencherSelect($("sel-nutri-perfil"), nutricionistas, "Selecione o nutricionista");
}

// ---------- Ações sobre consultas ----------
async function executarAcao(id, acao, idMsg) {
  try {
    await api(`/api/consultas/${id}/${acao}`, { metodo: "PATCH" });
    limparMensagem(idMsg);
    await atualizarPerfil();
  } catch (err) {
    mensagem(idMsg, err.message, false);
  }
}

function abrirRemarcar(id, acao) {
  remarcacao = { id, acao };
  $("titulo-remarcar").textContent = acao === "adiar" ? "Adiar consulta" : "Reagendar consulta";
  $("nova-data").min = hojeISO();
  $("nova-data").value = "";
  $("novo-horario").value = "";
  limparMensagem("msg-remarcar");
  $("dlg-remarcar").showModal();
}

// ---------- Painéis ----------
async function renderAdministrador() {
  renderLista($("lista-pacientes"), pacientes, "Nenhum paciente cadastrado.",
    (p) => criar("li", { textContent: `${p.nome} · ${p.telefone}` }));

  const consultas = await api("/api/consultas");
  renderLista($("lista-consultas-admin"), consultas, "Nenhuma consulta marcada.", (c) =>
    itemConsulta(c, "ambos", ABERTAS.includes(c.status) ? [
      { texto: "Reagendar", classe: "aviso", executar: () => abrirRemarcar(c.id, "reagendar") },
      { texto: "Cancelar", classe: "perigo", executar: () => executarAcao(c.id, "cancelar", "msg-admin-consultas") },
    ] : []));
}

async function renderPaciente() {
  const id = $("sel-paciente-perfil").value;
  if (!id) {
    renderLista($("lista-consultas-paciente"), [], "Selecione o paciente.", () => null);
    renderLista($("lista-dietas-paciente"), [], "Selecione o paciente.", () => null);
    return;
  }
  const [consultas, dietas] = await Promise.all([
    api(`/api/consultas?pacienteId=${id}`),
    api(`/api/dietas?pacienteId=${id}`),
  ]);
  renderLista($("lista-consultas-paciente"), consultas, "Você não tem consultas.", (c) => itemConsulta(c, "nutricionista"));
  renderLista($("lista-dietas-paciente"), dietas, "Nenhuma dieta prescrita.", itemDieta);
}

async function renderNutricionista() {
  const id = $("sel-nutri-perfil").value;
  if (!id) {
    renderLista($("lista-consultas-nutri"), [], "Selecione o nutricionista.", () => null);
    return;
  }
  const consultas = await api(`/api/consultas?nutricionistaId=${id}`);
  renderLista($("lista-consultas-nutri"), consultas, "Nenhuma consulta para você.", (c) => {
    const acoes = [];
    if (["AGENDADA", "ADIADA"].includes(c.status)) {
      acoes.push({ texto: "Confirmar", executar: () => executarAcao(c.id, "confirmar", "msg-nutri-consultas") });
    }
    if (["AGENDADA", "CONFIRMADA"].includes(c.status)) {
      acoes.push({ texto: "Adiar", classe: "aviso", executar: () => abrirRemarcar(c.id, "adiar") });
    }
    return itemConsulta(c, "paciente", acoes);
  });
}

async function atualizarPerfil() {
  try {
    if (perfilAtual === "administrador") await renderAdministrador();
    if (perfilAtual === "paciente") await renderPaciente();
    if (perfilAtual === "nutricionista") await renderNutricionista();
  } catch (err) {
    console.error(err);
  }
}

// ---------- Eventos ----------
document.querySelectorAll("#perfis button").forEach((botao) => {
  botao.addEventListener("click", () => {
    perfilAtual = botao.dataset.perfil;
    document.querySelectorAll("#perfis button").forEach((b) => b.classList.toggle("ativo", b === botao));
    document.querySelectorAll(".painel").forEach((p) => { p.hidden = p.id !== `painel-${perfilAtual}`; });
    atualizarPerfil();
  });
});

$("sel-paciente-perfil").addEventListener("change", atualizarPerfil);
$("sel-nutri-perfil").addEventListener("change", atualizarPerfil);

// Funcionalidade 1: cadastrar paciente
$("form-paciente").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api("/api/pacientes", { metodo: "POST", corpo: { nome: $("nome").value, telefone: $("telefone").value } });
    mensagem("msg-paciente", "Paciente cadastrado com sucesso!", true);
    e.target.reset();
    await carregarBase();
    await atualizarPerfil();
  } catch (err) {
    mensagem("msg-paciente", err.message, false);
  }
});

// Funcionalidade 2: marcar consulta
$("form-consulta").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api("/api/consultas", {
      metodo: "POST",
      corpo: {
        pacienteId: $("sel-paciente-perfil").value,
        nutricionistaId: $("sel-nutri-marcar").value,
        data: $("data-consulta").value,
        horario: $("horario-consulta").value,
      },
    });
    mensagem("msg-consulta", "Consulta marcada com sucesso! Status: AGENDADA.", true);
    await atualizarPerfil();
  } catch (err) {
    mensagem("msg-consulta", err.message, false);
  }
});

// Nutricionista: prescrever dieta
$("form-dieta").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api("/api/dietas", {
      metodo: "POST",
      corpo: {
        pacienteId: $("sel-paciente-dieta").value,
        nutricionistaId: $("sel-nutri-perfil").value,
        descricao: $("descricao-dieta").value,
        dataInicio: $("inicio-dieta").value,
      },
    });
    mensagem("msg-dieta", "Dieta prescrita com sucesso!", true);
    e.target.reset();
  } catch (err) {
    mensagem("msg-dieta", err.message, false);
  }
});

// Adiar / reagendar
$("form-remarcar").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api(`/api/consultas/${remarcacao.id}/${remarcacao.acao}`, {
      metodo: "PATCH",
      corpo: { data: $("nova-data").value, horario: $("novo-horario").value },
    });
    $("dlg-remarcar").close();
    await atualizarPerfil();
  } catch (err) {
    mensagem("msg-remarcar", err.message, false);
  }
});
$("fechar-remarcar").addEventListener("click", () => $("dlg-remarcar").close());

// ---------- Início ----------
$("data-consulta").min = hojeISO();
carregarBase().then(atualizarPerfil).catch(console.error);
