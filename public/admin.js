// Painel de estoque: marca quais pisos a loja tem. O site mostra esses primeiro ("Em estoque") e os
// outros embaixo da faixa "Para pedido". A lista de pisos vem de /pisos.json (npm run pisos); entrar,
// salvar e desfazer passam por /api/admin/* (netlify/functions/admin.mjs), que confere a senha, trava
// quem erra 5 vezes e anota tudo no registro de atividades.
// Também cadastra peças que não estão no site do fabricante, com foto (/api/admin/pecas; as fotos são
// reduzidas aqui mesmo, no aparelho, antes de enviar).
// Segurança do lado da página: a senha fica só na memória desta aba (nunca é guardada no navegador),
// o campo é limpo ao entrar, e depois de 15 minutos parado o painel sai sozinho.

const $ = (id) => document.getElementById(id);
const TIPO = { porcelanato: "Porcelanato", piso: "Piso", revestimento: "Revestimento" };
const ACAB = {
  polido: "Polido",
  brilhante: "Brilhante",
  acetinado: "Acetinado",
  natural: "Natural",
  granilhado: "Granilhado",
};
const PARADO_MS = 15 * 60 * 1000;

let catalogo = []; // as peças do site do fabricante (/pisos.json)
let pecasLoja = []; // as que a loja cadastrou (/api/pecas)
let pisos = []; // as duas juntas, na lista do estoque
let marcados = new Set();
let senha = "";
let alterado = false;
let relogio = 0;

const sem = (t) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const dataHora = (iso) =>
  new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

function visiveis() {
  const q = sem($("busca").value.trim());
  const tipo = $("tipo").value;
  const mostrar = $("mostrar").value;
  return pisos.filter(
    (p) =>
      (!tipo || p.tipo === tipo) &&
      (!mostrar || (mostrar === "sim") === marcados.has(p.id)) &&
      (!q || sem(`${p.nome} ${p.id} ${p.formato}`).includes(q)),
  );
}

function marcarAlterado() {
  alterado = true;
  $("aviso").textContent = "Alterações não salvas.";
}

function contar(lista) {
  $("contagem").textContent = `${marcados.size} em estoque de ${pisos.length} · mostrando ${lista.length}`;
}

function desenhar() {
  const lista = visiveis();
  contar(lista);
  const ul = $("lista");
  ul.replaceChildren(
    ...lista.map((p) => {
      const li = document.createElement("li");
      const label = document.createElement("label");
      label.className = marcados.has(p.id) ? "sim" : "";
      const caixa = document.createElement("input");
      caixa.type = "checkbox";
      caixa.checked = marcados.has(p.id);
      caixa.addEventListener("change", () => {
        if (caixa.checked) marcados.add(p.id);
        else marcados.delete(p.id);
        label.className = caixa.checked ? "sim" : "";
        contar(lista);
        marcarAlterado();
      });
      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = "";
      if (p.foto) img.src = `/img/${p.foto}.webp`;
      const texto = document.createElement("span");
      const nome = document.createElement("strong");
      nome.textContent = p.nome;
      const info = document.createElement("small");
      info.textContent = `${TIPO[p.tipo] ?? p.tipo} · ${p.formato} · ${ACAB[p.acabamento] ?? p.acabamento}`;
      texto.append(nome, info);
      label.append(caixa, img, texto);
      li.append(label);
      return li;
    }),
  );
}

/** O histórico de salvamentos: quando, quantas peças entraram e saíram, e quem (com o Access ligado). */
function desenharHistorico(historico) {
  const ul = $("historico-lista");
  ul.replaceChildren(
    ...historico.map((h) => {
      const li = document.createElement("li");
      const quando = document.createElement("strong");
      quando.textContent = dataHora(h.quando);
      const o = document.createElement("span");
      const acao =
        {
          desfez: "Desfez o salvamento anterior",
          "cadastrou peça": "Cadastrou uma peça",
          "editou peça": "Editou uma peça",
          "apagou peça": "Apagou uma peça",
        }[h.tipo] ?? "Salvou";
      o.textContent = ` · ${acao}: ${h.total} em estoque (+${h.entraram} / −${h.sairam})${h.quem ? ` · ${h.quem}` : ""}`;
      li.append(quando, o);
      return li;
    }),
  );
  $("historico").hidden = historico.length === 0;
  $("desfazer").disabled = historico.length === 0;
}

// ---------------------------------------------------------------------------------------------------
// Registro de atividades: quem entrou, senhas erradas, bloqueios e mudanças (/api/admin/registro).
// ---------------------------------------------------------------------------------------------------
const EVENTOS = {
  entrou: "Entrou no painel",
  "senha errada": "Senha errada",
  bloqueado: "Bloqueado por 15 minutos",
  travado: "Painel travado por segurança",
  "salvou o estoque": "Salvou o estoque",
  desfez: "Desfez o último salvamento",
  "cadastrou peça": "Cadastrou peça",
  "editou peça": "Editou peça",
  "apagou peça": "Apagou peça",
  "retirou cor": "Retirou cor do site",
  "voltou cor": "Voltou cor ao site",
  "adicionou cor": "Adicionou cor",
  "apagou cor": "Apagou cor",
  "mudou loja": "Mudou o aviso Aberta / Fechada",
};
const ALERTAS = new Set(["senha errada", "bloqueado", "travado"]);
let registro = [];
let mostrandoRegistro = 30;

function desenharRegistro() {
  const ul = $("registro-lista");
  ul.replaceChildren(
    ...registro.slice(0, mostrandoRegistro).map((r) => {
      const li = document.createElement("li");
      if (ALERTAS.has(r.evento)) li.className = "alerta";
      const linha = document.createElement("div");
      const quando = document.createElement("strong");
      quando.textContent = dataHora(r.quando);
      const o = document.createElement("span");
      o.textContent = ` · ${EVENTOS[r.evento] ?? r.evento}${r.detalhe ? `: ${r.detalhe}` : ""}`;
      linha.append(quando, o);
      const meta = document.createElement("small");
      meta.textContent = [r.quem ?? "sem nome", r.lugar, r.aparelho, r.ip && `IP ${r.ip}`].filter(Boolean).join(" · ");
      li.append(linha, meta);
      return li;
    }),
  );
  if (!registro.length) {
    const li = document.createElement("li");
    li.textContent = "Nada anotado ainda.";
    ul.replaceChildren(li);
  }
  $("registro-mais").hidden = registro.length <= mostrandoRegistro;
}

async function carregarRegistro() {
  try {
    registro = (await pedir("/api/admin/registro")).registro ?? [];
    desenharRegistro();
  } catch {
    // sem o registro, o resto do painel continua funcionando
  }
}

/** O nome de quem usa o painel (não é segredo: fica guardado neste aparelho para a próxima vez). */
function nomeDeQuem() {
  return $("nome").value.trim().slice(0, 30);
}
try {
  $("nome").value = localStorage.getItem("painel-nome") ?? "";
} catch {}

/** Chama o servidor com a senha. Senha errada ou bloqueio: sai do painel e mostra o motivo. */
async function pedir(caminho, corpo) {
  const r = await fetch(caminho, {
    method: "POST",
    headers: { "content-type": "application/json", "x-senha": senha, "x-quem": encodeURIComponent(nomeDeQuem()) },
    body: JSON.stringify(corpo ?? {}),
    cache: "no-store",
  });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 || r.status === 429) {
    sair(d.erro ?? "Senha incorreta.");
    throw new Error("senha");
  }
  if (!r.ok) throw new Error(d.erro ?? "erro");
  return d;
}

/** As abas do painel (Estoque de pisos, Peças da loja, Cores de tinta, Aberta / Fechada, Registro): mostra uma por vez. */
function mostrarAba(id) {
  if (!$(id)) id = "aba-estoque";
  for (const b of document.querySelectorAll(".abas [data-aba]")) {
    const ativa = b.dataset.aba === id;
    b.setAttribute("aria-pressed", String(ativa));
    $(b.dataset.aba).hidden = !ativa;
  }
  try {
    sessionStorage.setItem("painel-aba", id);
  } catch {}
  window.scrollTo({ top: 0 });
  if (id === "registro") carregarRegistro();
}
for (const b of document.querySelectorAll(".abas [data-aba]")) b.addEventListener("click", () => mostrarAba(b.dataset.aba));

function sair(motivo = "") {
  senha = "";
  $("sair").hidden = true;
  window.clearTimeout(relogio);
  $("painel").hidden = true;
  $("entrar").hidden = false;
  $("erro-entrar").textContent = motivo;
  $("senha").focus();
}

/** Depois de 15 minutos sem mexer, sai sozinho (as marcações não salvas ficam na tela até entrar de novo). */
function vigiar() {
  window.clearTimeout(relogio);
  if (!senha) return;
  relogio = window.setTimeout(
    () => sair("Saiu sozinho depois de 15 minutos parado. Digite a senha de novo."),
    PARADO_MS,
  );
}

async function entrar() {
  senha = $("senha").value;
  $("erro-entrar").textContent = "";
  if (!senha) {
    $("erro-entrar").textContent = "Digite a senha.";
    return;
  }
  $("botao-entrar").disabled = true;
  try {
    // login: true anota a entrada no registro (as outras chamadas de "entrar" só atualizam a tela)
    const conta = await pedir("/api/admin/entrar", { login: true });
    $("senha").value = "";
    try {
      localStorage.setItem("painel-nome", nomeDeQuem());
    } catch {}
    if (!catalogo.length) catalogo = await fetch("/pisos.json", { cache: "no-store" }).then((r) => r.json());
    pecasLoja = await fetch("/api/pecas", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []);
    pisos = [...catalogo, ...pecasLoja];
    desenharPecas();
    // marcações não salvas (saiu sozinho no meio) continuam; senão, vale o que está salvo
    if (!alterado) {
      let ids = conta.ids ?? [];
      // nada salvo ainda: começa da lista que a loja mandou (public/estoque-inicial.json)
      if (!ids.length)
        ids = await fetch("/estoque-inicial.json", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []);
      marcados = new Set(ids);
      $("aviso").textContent = conta.atualizado ? `Última atualização: ${dataHora(conta.atualizado)}` : "";
    }
    desenharHistorico(conta.historico ?? []);
    $("entrar").hidden = true;
    $("painel").hidden = false;
    $("sair").hidden = false;
    let aba = "aba-estoque";
    try {
      aba = sessionStorage.getItem("painel-aba") ?? aba;
    } catch {}
    mostrarAba(aba);
    desenhar();
    desenharPecas();
    vigiar();
    carregarRegistro();
    carregarCoresPainel();
    carregarLojas();
  } catch (e) {
    if (e.message !== "senha") $("erro-entrar").textContent = "Não foi possível entrar. Tente de novo.";
  } finally {
    $("botao-entrar").disabled = false;
  }
}

async function salvar() {
  $("salvar").disabled = true;
  $("aviso").textContent = "Salvando…";
  try {
    const d = await pedir("/api/admin/estoque", { ids: [...marcados] });
    alterado = false;
    $("aviso").textContent = `Salvo: ${d.total} pisos em estoque.`;
    desenharHistorico(d.historico ?? []);
    carregarRegistro();
  } catch (e) {
    if (e.message !== "senha") $("aviso").textContent = `Não salvou (${e.message}). Tente de novo.`;
  } finally {
    $("salvar").disabled = false;
  }
}

async function desfazer() {
  if (!window.confirm("Voltar o estoque para como estava antes do último salvamento?")) return;
  $("desfazer").disabled = true;
  try {
    const d = await pedir("/api/admin/desfazer");
    marcados = new Set(d.ids ?? []);
    alterado = false;
    $("aviso").textContent = `Desfeito: ${d.total} pisos em estoque.`;
    desenharHistorico(d.historico ?? []);
    carregarRegistro();
    desenhar();
  } catch (e) {
    if (e.message !== "senha") $("aviso").textContent = `Não desfez (${e.message}).`;
  } finally {
    $("desfazer").disabled = false;
  }
}

$("botao-entrar").addEventListener("click", entrar);
$("senha").addEventListener("keydown", (e) => e.key === "Enter" && entrar());
$("salvar").addEventListener("click", salvar);
$("desfazer").addEventListener("click", desfazer);
$("sair").addEventListener("click", () => sair());
$("registro-atualizar").addEventListener("click", carregarRegistro);
$("registro-mais").addEventListener("click", () => {
  mostrandoRegistro += 30;
  desenharRegistro();
});
for (const id of ["busca", "tipo", "mostrar"]) $(id).addEventListener("input", desenhar);
$("marcar-todos").addEventListener("click", () => {
  for (const p of visiveis()) marcados.add(p.id);
  marcarAlterado();
  desenhar();
});
$("desmarcar-todos").addEventListener("click", () => {
  for (const p of visiveis()) marcados.delete(p.id);
  marcarAlterado();
  desenhar();
});
// qualquer mexida no painel conta como "não parado"
for (const ev of ["pointerdown", "keydown", "input"]) document.addEventListener(ev, vigiar, { passive: true });
// fechar a aba com marcações não salvas pede confirmação
window.addEventListener("beforeunload", (e) => {
  if (alterado) e.preventDefault();
});

// ---------------------------------------------------------------------------------------------------
// Peças cadastradas pela loja: lista, formulário (cadastrar e editar), fotos e apagar.
// ---------------------------------------------------------------------------------------------------
let editando = null; // a peça sendo editada (ou null, cadastrando uma nova)
let fotoPeca = null; // { mini, grande, base, detalhe } da foto nova da peça
let fotoAmbiente = null; // { dados } da foto nova do ambiente

/** Lê uma foto do aparelho, reduz até `lado` px e comprime (WebP; JPEG onde o navegador não faz WebP). */
async function prepararFoto(arquivo, lado) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise((ok, erro) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => erro(new Error("foto"));
      i.src = url;
    });
    const escala = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    let blob = await new Promise((ok) => canvas.toBlob(ok, "image/webp", 0.86));
    if (!blob || blob.type !== "image/webp") blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.86));
    return { dados: await paraBase64(blob), canvas };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const paraBase64 = (blob) =>
  new Promise((ok, erro) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result).split(",")[1] ?? "");
    leitor.onerror = () => erro(new Error("foto"));
    leitor.readAsDataURL(blob);
  });

/** A cor média da peça (o fundo do cartão no site) e uma um pouco mais escura (o detalhe). */
function coresDaFoto(canvas) {
  const c = document.createElement("canvas");
  c.width = 24;
  c.height = 24;
  const ctx = c.getContext("2d");
  ctx.drawImage(canvas, 0, 0, 24, 24);
  const px = ctx.getImageData(0, 0, 24, 24).data;
  let r = 0;
  let g = 0;
  let b = 0;
  for (let i = 0; i < px.length; i += 4) {
    r += px[i];
    g += px[i + 1];
    b += px[i + 2];
  }
  const n = px.length / 4;
  const hex = (k) => `#${[r, g, b].map((v) => Math.round((v / n) * k).toString(16).padStart(2, "0")).join("")}`;
  return { base: hex(1), detalhe: hex(0.88) };
}

function desenharPecas() {
  const ul = $("lista-pecas");
  ul.replaceChildren(
    ...pecasLoja.map((p) => {
      const li = document.createElement("li");
      const img = document.createElement("img");
      img.alt = "";
      img.src = `/img/${p.foto}.webp`;
      const info = document.createElement("span");
      info.className = "info";
      const nome = document.createElement("strong");
      nome.textContent = p.nome;
      const det = document.createElement("small");
      det.textContent = `${TIPO[p.tipo] ?? p.tipo} · ${p.formato} cm · ${ACAB[p.acabamento] ?? p.acabamento}${marcados.has(p.id) ? " · em estoque" : ""}`;
      info.append(nome, det);
      const editar = document.createElement("button");
      editar.type = "button";
      editar.className = "secundario";
      editar.textContent = "Editar";
      editar.addEventListener("click", () => abrirForm(p));
      const apagar = document.createElement("button");
      apagar.type = "button";
      apagar.className = "secundario";
      apagar.textContent = "Apagar";
      apagar.addEventListener("click", () => apagarPeca(p));
      li.append(img, info, editar, apagar);
      return li;
    }),
  );
  if (!pecasLoja.length) {
    const li = document.createElement("li");
    li.textContent = "Nenhuma peça cadastrada ainda.";
    ul.append(li);
  }
}

function abrirForm(p = null) {
  editando = p;
  fotoPeca = null;
  fotoAmbiente = null;
  $("form-titulo").textContent = p ? `Editar ${p.nome}` : "Cadastrar peça";
  $("p-nome").value = p?.nome ?? "";
  $("p-tipo").value = p?.tipo ?? "porcelanato";
  $("p-acabamento").value = p?.acabamento ?? "polido";
  $("p-estilo").value = p?.estilo ?? "liso";
  $("p-colecao").value = p?.colecao ?? "";
  const [a, b] = (p?.formato ?? "").split("×").map((n) => n.trim());
  $("p-a").value = a ?? "";
  $("p-b").value = b ?? "";
  $("p-estoque").checked = p ? marcados.has(p.id) : true;
  $("p-foto").value = "";
  $("p-ambiente").value = "";
  $("p-tirar-ambiente").checked = false;
  $("p-tirar-ambiente-linha").hidden = !p?.ambiente;
  mostrarFoto("p-foto-ver", p ? `/img/${p.foto}.webp` : null);
  mostrarFoto("p-ambiente-ver", p?.ambiente ? `/img/${p.ambiente}.webp` : null);
  $("p-aviso").textContent = "";
  $("form-peca").hidden = false;
  $("form-peca").scrollIntoView({ behavior: "smooth", block: "start" });
  $("p-nome").focus({ preventScroll: true });
}

function fecharForm() {
  editando = null;
  $("form-peca").hidden = true;
}

function mostrarFoto(id, src) {
  const img = $(id);
  img.hidden = !src;
  if (src) img.src = src;
}

$("p-foto").addEventListener("change", async (e) => {
  const arquivo = e.target.files?.[0];
  fotoPeca = null;
  if (!arquivo) return;
  $("p-aviso").textContent = "Preparando a foto…";
  try {
    const grande = await prepararFoto(arquivo, 1400);
    const mini = await prepararFoto(arquivo, 480);
    fotoPeca = {
      grande: { dados: grande.dados },
      mini: { dados: mini.dados },
      ...coresDaFoto(mini.canvas),
      // foto em pé: o 3D do site mostra a peça em pé, no mesmo sentido da foto
      emPe: grande.canvas.height > grande.canvas.width * 1.15,
    };
    mostrarFoto("p-foto-ver", mini.canvas.toDataURL("image/jpeg", 0.8));
    $("p-aviso").textContent = "";
  } catch {
    $("p-aviso").textContent = "Não deu para ler essa foto. Tente outra.";
  }
});

$("p-ambiente").addEventListener("change", async (e) => {
  const arquivo = e.target.files?.[0];
  fotoAmbiente = null;
  if (!arquivo) return;
  $("p-aviso").textContent = "Preparando a foto…";
  try {
    const amb = await prepararFoto(arquivo, 1400);
    fotoAmbiente = { dados: amb.dados };
    mostrarFoto("p-ambiente-ver", amb.canvas.toDataURL("image/jpeg", 0.8));
    $("p-aviso").textContent = "";
  } catch {
    $("p-aviso").textContent = "Não deu para ler essa foto. Tente outra.";
  }
});

/** Depois de salvar ou apagar: atualiza as peças da loja, a lista do estoque e o histórico. */
async function atualizarDepois(d) {
  pecasLoja = d.pecas ?? pecasLoja;
  pisos = [...catalogo, ...pecasLoja];
  const conta = await pedir("/api/admin/entrar");
  if (!alterado) marcados = new Set(conta.ids ?? []);
  desenharHistorico(conta.historico ?? []);
  desenharPecas();
  desenhar();
  carregarRegistro();
}

$("form-peca").addEventListener("submit", async (e) => {
  e.preventDefault();
  const aviso = $("p-aviso");
  const nome = $("p-nome").value.trim();
  if (!nome) return void (aviso.textContent = "Escreva o nome ou o código da peça.");
  if (!$("p-a").value || !$("p-b").value) return void (aviso.textContent = "Escreva o tamanho (os dois lados, em cm).");
  if (!editando && !fotoPeca) return void (aviso.textContent = "Escolha a foto da peça.");
  $("p-salvar").disabled = true;
  aviso.textContent = "Salvando…";
  try {
    const d = await pedir("/api/admin/pecas", {
      acao: "salvar",
      peca: {
        id: editando?.id,
        nome,
        tipo: $("p-tipo").value,
        acabamento: $("p-acabamento").value,
        estilo: $("p-estilo").value,
        colecao: $("p-colecao").value,
        a: Number($("p-a").value),
        b: Number($("p-b").value),
        base: fotoPeca?.base ?? editando?.base,
        detalhe: fotoPeca?.detalhe ?? editando?.detalhe,
        emPe: fotoPeca ? fotoPeca.emPe : !!editando?.emPe,
        estoque: $("p-estoque").checked,
      },
      fotos: {
        ...(fotoPeca ? { mini: fotoPeca.mini, grande: fotoPeca.grande } : {}),
        ...(fotoAmbiente ? { ambiente: fotoAmbiente } : {}),
        tirarAmbiente: $("p-tirar-ambiente").checked,
      },
    });
    await atualizarDepois(d);
    fecharForm();
    $("aviso").textContent = `Peça ${d.peca.nome} salva. Já aparece no site.`;
    $("pecas-loja").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (erro) {
    if (erro.message !== "senha") aviso.textContent = `Não salvou: ${erro.message}.`;
  } finally {
    $("p-salvar").disabled = false;
  }
});

async function apagarPeca(p) {
  if (!window.confirm(`Apagar a peça ${p.nome}? Ela sai do site e do estoque.`)) return;
  try {
    const d = await pedir("/api/admin/pecas", { acao: "apagar", id: p.id });
    await atualizarDepois(d);
    if (editando?.id === p.id) fecharForm();
    $("aviso").textContent = `Peça ${p.nome} apagada.`;
  } catch (erro) {
    if (erro.message !== "senha") $("aviso").textContent = `Não apagou: ${erro.message}.`;
  }
}

$("nova-peca").addEventListener("click", () => abrirForm());
$("p-cancelar").addEventListener("click", fecharForm);

// ---------------------------------------------------------------------------------------------------
// Cores de tinta: retirar do site as cores que a loja não trabalha (e voltar com elas) e adicionar as
// que faltam no catálogo (e apagar). O catálogo vem de /cores.json; as mudanças, de /api/cores, e cada
// uma é gravada na hora em /api/admin/cores (e anotada no registro).
// ---------------------------------------------------------------------------------------------------
let catalogoCores = null;
let coresLoja = { extras: [], ocultas: [] };
const NOME_MARCA = { coral: "Coral", iquine: "Iquine" };
const chaveCor = (m, n, c) => `${m}|${n}|${c}`;

async function carregarCoresPainel() {
  if (!catalogoCores)
    catalogoCores = await fetch("/cores.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  coresLoja = await fetch("/api/cores", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : coresLoja))
    .catch(() => coresLoja);
  desenharCores();
}

function vazio(texto) {
  const li = document.createElement("li");
  li.className = "vazio";
  li.textContent = texto;
  return li;
}

/** Uma linha de cor: amostra, nome, marca/código/família e um botão. */
function itemCor({ marca, nome, codigo, hex, familia }, rotulo, acao) {
  const li = document.createElement("li");
  const amostra = document.createElement("span");
  amostra.className = "amostra";
  amostra.style.background = hex;
  const texto = document.createElement("span");
  const n = document.createElement("strong");
  n.textContent = nome;
  const info = document.createElement("small");
  info.textContent = [NOME_MARCA[marca], codigo, familia, hex].filter(Boolean).join(" · ");
  texto.append(n, info);
  const b = document.createElement("button");
  b.type = "button";
  b.className = "secundario";
  b.textContent = rotulo;
  b.addEventListener("click", acao);
  li.append(amostra, texto, b);
  return li;
}

function desenharCores() {
  const { extras, ocultas } = coresLoja;
  $("conta-extras").textContent = `(${extras.length})`;
  $("lista-extras").replaceChildren(
    ...(extras.length
      ? extras.map((c) => itemCor(c, "Apagar", () => mudarCor({ acao: "apagar", id: c.id }, `Apagar a cor ${c.nome}?`)))
      : [vazio("Nenhuma cor adicionada.")]),
  );
  $("conta-ocultas").textContent = `(${ocultas.length})`;
  $("lista-ocultas").replaceChildren(
    ...(ocultas.length
      ? ocultas.map((k) => {
          const [marca, nome, codigo] = k.split("|");
          const linha = catalogoCores?.[marca]?.find(([n, c]) => n === nome && c === codigo);
          const cor = { marca, nome, codigo, hex: linha?.[2] ?? "#888888", familia: linha?.[3] ?? "" };
          return itemCor(cor, "Voltar ao site", () => mudarCor({ acao: "voltar", marca, nome, codigo }));
        })
      : [vazio("Nenhuma cor retirada.")]),
  );
  desenharBuscaCores();
}

function desenharBuscaCores() {
  const q = sem($("busca-cor").value.trim());
  const marcaEscolhida = $("marca-cor").value;
  const ul = $("resultado-cores");
  if (!catalogoCores) return ul.replaceChildren(vazio("Carregando o catálogo de cores…"));
  if (q.length < 2) return ul.replaceChildren(vazio("Digite pelo menos 2 letras do nome, ou o código da cor."));
  const fora = new Set(coresLoja.ocultas);
  const achadas = [];
  for (const marca of ["coral", "iquine"]) {
    if (marcaEscolhida && marca !== marcaEscolhida) continue;
    for (const [nome, codigo, hex, familia] of catalogoCores[marca] ?? [])
      if (sem(nome).includes(q) || (codigo && codigo.toLowerCase().startsWith(q))) achadas.push({ marca, nome, codigo, hex, familia });
  }
  if (!achadas.length) return ul.replaceChildren(vazio("Nenhuma cor com esse nome ou código."));
  ul.replaceChildren(
    ...achadas.slice(0, 40).map((c) =>
      fora.has(chaveCor(c.marca, c.nome, c.codigo))
        ? itemCor(c, "Voltar ao site", () => mudarCor({ acao: "voltar", marca: c.marca, nome: c.nome, codigo: c.codigo }))
        : itemCor(c, "Retirar do site", () => mudarCor({ acao: "retirar", marca: c.marca, nome: c.nome, codigo: c.codigo })),
    ),
    ...(achadas.length > 40 ? [vazio(`E mais ${achadas.length - 40}: digite mais do nome para achar.`)] : []),
  );
}

const AVISO_COR = {
  retirar: "Retirada do site.",
  voltar: "Voltou ao site.",
  adicionar: "Cor adicionada. Já aparece no site.",
  apagar: "Cor apagada.",
};

/** Grava uma mudança de cor na hora e atualiza as listas e o registro. */
async function mudarCor(corpo, confirmar) {
  if (confirmar && !window.confirm(confirmar)) return false;
  $("cores-aviso").textContent = "Salvando…";
  try {
    const d = await pedir("/api/admin/cores", corpo);
    coresLoja = { extras: d.extras ?? [], ocultas: d.ocultas ?? [] };
    $("cores-aviso").textContent = AVISO_COR[corpo.acao] ?? "Salvo.";
    desenharCores();
    carregarRegistro();
    return true;
  } catch (e) {
    if (e.message !== "senha") $("cores-aviso").textContent = `Não salvou: ${e.message}`;
    return false;
  }
}

$("busca-cor").addEventListener("input", desenharBuscaCores);
$("marca-cor").addEventListener("input", desenharBuscaCores);
$("nova-cor").addEventListener("click", () => {
  $("form-cor").hidden = false;
  $("c-nome").focus();
});
$("c-cancelar").addEventListener("click", () => {
  $("form-cor").hidden = true;
});
// o seletor de cor e o código (#A1B2C3) andam juntos
$("c-hex").addEventListener("input", () => {
  $("c-hex-texto").value = $("c-hex").value.toUpperCase();
});
$("c-hex-texto").addEventListener("input", () => {
  const v = $("c-hex-texto").value.trim();
  const hex = v.startsWith("#") ? v : `#${v}`;
  if (/^#[0-9a-f]{6}$/i.test(hex)) $("c-hex").value = hex.toLowerCase();
});
$("form-cor").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!$("c-nome").value.trim()) return void ($("cores-aviso").textContent = "Escreva o nome da cor.");
  $("c-salvar").disabled = true;
  const ok = await mudarCor({
    acao: "adicionar",
    cor: {
      marca: $("c-marca").value,
      familia: $("c-familia").value,
      nome: $("c-nome").value,
      codigo: $("c-codigo").value,
      hex: $("c-hex").value,
    },
  });
  $("c-salvar").disabled = false;
  if (ok) {
    $("form-cor").hidden = true;
    $("c-nome").value = "";
    $("c-codigo").value = "";
  }
});

// ---------------------------------------------------------------------------------------------------
// Aberta / Fechada: o aviso de cada loja no site. "auto" segue o horário; "aberta" e "fechada" fixam o
// aviso; "oculta" tira o aviso. Lido de /api/lojas e gravado na hora em /api/admin/lojas.
// ---------------------------------------------------------------------------------------------------
const LOJAS_PAINEL = [
  { id: "miranda", nome: "Miranda do Norte" },
  { id: "itapecuru", nome: "Itapecuru-Mirim" },
];
const MODOS = [
  ["auto", "Pelo horário"],
  ["aberta", "Aberta"],
  ["fechada", "Fechada"],
  ["oculta", "Não mostrar"],
];
const NO_SITE = {
  auto: "No site: aberta ou fechada conforme o horário da loja.",
  aberta: "No site: “Aberta agora”, até você mudar.",
  fechada: "No site: “Fechada no momento”, até você mudar.",
  oculta: "No site: sem aviso de aberta ou fechada.",
};
let modosLojas = { miranda: "auto", itapecuru: "auto" };

async function carregarLojas() {
  modosLojas = await fetch("/api/lojas", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : modosLojas))
    .catch(() => modosLojas);
  desenharLojas();
}

function desenharLojas() {
  $("lista-lojas").replaceChildren(
    ...LOJAS_PAINEL.map((l) => {
      const li = document.createElement("li");
      const h = document.createElement("h3");
      h.textContent = l.nome;
      const agora = document.createElement("p");
      agora.className = "agora";
      const modo = modosLojas[l.id] ?? "auto";
      agora.textContent = NO_SITE[modo];
      const grupo = document.createElement("div");
      grupo.className = "modos";
      grupo.setAttribute("role", "group");
      grupo.setAttribute("aria-label", `Aviso da loja de ${l.nome}`);
      for (const [valor, rotulo] of MODOS) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = rotulo;
        b.setAttribute("aria-pressed", String(modo === valor));
        b.addEventListener("click", () => mudarLoja(l, valor));
        grupo.append(b);
      }
      li.append(h, agora, grupo);
      return li;
    }),
  );
}

async function mudarLoja(l, modo) {
  if ((modosLojas[l.id] ?? "auto") === modo) return;
  $("lojas-aviso").textContent = "Salvando…";
  try {
    const d = await pedir("/api/admin/lojas", { loja: l.id, modo });
    modosLojas = d.lojas ?? modosLojas;
    $("lojas-aviso").textContent = `Salvo: ${l.nome} agora está ${MODOS.find(([v]) => v === modo)[1].toLowerCase()}. Já vale no site.`;
    desenharLojas();
    carregarRegistro();
  } catch (e) {
    if (e.message !== "senha") $("lojas-aviso").textContent = `Não salvou: ${e.message}`;
  }
}
