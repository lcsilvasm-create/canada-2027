/* Rateio da viagem: quem pagou o quê, a parte de cada um pelo peso e quem deve a quem.
   Fica só no aparelho. Para todos verem igual, cada um envia o link "#rateio=…" ao grupo;
   quem abre junta os lançamentos (o mais recente de cada um vale). */
(() => {
const CHAVE = "rateio";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ld = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || null; } catch (e) { return null; } };
const sv = s => { try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch (e) {} };
const novo = () => ({ v: 1, cad: 3.94, pessoas: [], gastos: [] });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const R$ = v => (Math.round(v * 100) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const C$ = v => "C$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = s => { s = String(s || "").trim().replace(/\s/g, ""); if (/,\d{1,2}$/.test(s) || (s.includes(",") && !s.includes("."))) s = s.replace(/\./g, "").replace(",", "."); else s = s.replace(/,/g, ""); const n = parseFloat(s); return isFinite(n) ? n : NaN; };
const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const dataBR = d => d ? d.slice(8, 10) + "/" + d.slice(5, 7) : "";

/* ---- link do grupo ---- */
const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function b64d(t) { let b = t.replace(/-/g, "+").replace(/_/g, "/"); b += "=".repeat((4 - b.length % 4) % 4); return JSON.parse(decodeURIComponent(escape(atob(b)))); }
function juntar(a, b) {
  if (!a || !a.pessoas || !a.pessoas.length) return b;
  const porId = (xs, ys) => { const m = new Map(xs.map(x => [x.id, x])); ys.forEach(y => { const x = m.get(y.id); if (!x || (y.u || 0) > (x.u || 0)) m.set(y.id, y); }); return [...m.values()]; };
  return { ...a, pessoas: porId(a.pessoas, b.pessoas || []), gastos: porId(a.gastos, b.gastos || []) };
}
function importar(txt) {
  const m = String(txt || "").match(/#rateio=([A-Za-z0-9_\-]+)/); if (!m) return 0;
  try { const inc = b64d(m[1]); if (!inc || !Array.isArray(inc.gastos)) return 0; sv(juntar(ld(), inc)); return inc.gastos.filter(g => !g.x).length || 1; }
  catch (e) { return 0; }
}
if (/#rateio=/.test(location.hash)) {
  const n = importar(location.hash);
  history.replaceState(null, "", location.pathname);
  if (n) window.addEventListener("load", () => setTimeout(() => { const b = document.querySelector('#tabs [data-v="rateio"]'); if (b) b.click(); aviso("Rateio atualizado neste aparelho."); }, 700));
}
function aviso(t) {
  let a = document.getElementById("rt-aviso");
  if (!a) { a = document.createElement("div"); a.id = "rt-aviso"; document.body.appendChild(a); }
  a.textContent = t; a.classList.add("on"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("on"), 2600);
}

/* ---- contas ---- */
const vivos = s => s.gastos.filter(g => !g.x);
const emReais = g => g.m === "CAD" ? (g.brl > 0 ? g.brl : g.v * (g.tx || 0)) : g.v;
function contas(s) {
  const P = s.pessoas.filter(p => !p.x), pago = {}, parte = {};
  P.forEach(p => { pago[p.id] = 0; parte[p.id] = 0; });
  vivos(s).forEach(g => {
    const v = emReais(g); if (!(v > 0)) return;
    if (g.pag in pago) pago[g.pag] += v;
    const ps = (g.para && g.para.length ? g.para : P.map(p => p.id)).filter(id => id in parte);
    const soma = ps.reduce((t, id) => t + (P.find(p => p.id === id).p || 1), 0) || 1;
    ps.forEach(id => parte[id] += v * (P.find(p => p.id === id).p || 1) / soma);
  });
  const saldo = Object.fromEntries(P.map(p => [p.id, pago[p.id] - parte[p.id]]));
  // acerto: quem deve paga a quem tem a receber, do maior para o menor
  const dev = P.filter(p => saldo[p.id] < -0.005).map(p => ({ id: p.id, v: -saldo[p.id] })).sort((a, b) => b.v - a.v);
  const rec = P.filter(p => saldo[p.id] > 0.005).map(p => ({ id: p.id, v: saldo[p.id] })).sort((a, b) => b.v - a.v);
  const ac = [];
  for (const d of dev) for (const r of rec) {
    if (d.v < 0.005) break; if (r.v < 0.005) continue;
    const x = Math.min(d.v, r.v); ac.push({ de: d.id, para: r.id, v: x }); d.v -= x; r.v -= x;
  }
  return { P, pago, parte, saldo, ac, total: Object.values(pago).reduce((a, b) => a + b, 0) };
}

/* ---- tela ---- */
let EL = null, CAB = "", edit = null;
function render(el, cab) {
  if (el) EL = el; if (cab != null) CAB = cab;
  const s = ld() || novo();
  const nome = id => (s.pessoas.find(p => p.id === id) || { n: "?" }).n;
  if (!s.pessoas.filter(p => !p.x).length) {
    EL.innerHTML = `${CAB}<p class="lead">Quem pagou o quê, a parte de cada um e quem deve a quem.</p>
      <div class="card"><p>Para começar, cole aqui o link do rateio que alguém do grupo enviou (termina em <b>#rateio=…</b>), ou cadastre as pessoas.</p>
      <input class="rt-in" id="rt-link" type="url" inputmode="url" autocomplete="off" placeholder="Cole o link do rateio"><button class="btn" id="rt-juntar">Carregar rateio</button></div>
      <div class="card"><p><b>Ou cadastre as pessoas</b> (nome e peso; quem paga por duas pessoas tem peso 2, e assim por diante):</p><div id="rt-pes"></div><button class="btn alt" id="rt-addp">+ Pessoa</button> <button class="btn" id="rt-salvap">Salvar pessoas</button></div>`;
    pessoasForm(s, true);
    EL.querySelector("#rt-juntar").onclick = () => { if (importar(EL.querySelector("#rt-link").value)) { aviso("Rateio carregado."); render(); } else aviso("Link não reconhecido."); };
    return;
  }
  const c = contas(s);
  const gs = vivos(s).sort((a, b) => (b.d || "").localeCompare(a.d || "") || (b.u || 0) - (a.u || 0));
  EL.innerHTML = `${CAB}<p class="lead">Quem pagou o quê e quem deve a quem. Valores em reais; gastos em dólar canadense são convertidos pela cotação do lançamento.</p>
    <div class="card rt-saldo"><table><thead><tr><th></th><th>Pagou</th><th>Parte</th><th>Saldo</th></tr></thead><tbody>
      ${c.P.map(p => `<tr><td><b>${esc(p.n)}</b><small>peso ${String(p.p).replace(".", ",")}</small></td><td>${R$(c.pago[p.id])}</td><td>${R$(c.parte[p.id])}</td><td class="${c.saldo[p.id] >= 0 ? "pos" : "neg"}">${c.saldo[p.id] >= 0 ? "+" : "−"}${R$(Math.abs(c.saldo[p.id]))}</td></tr>`).join("")}
      </tbody></table><p class="rt-tot">Total gasto: <b>${R$(c.total)}</b></p>
      <h3>Acerto</h3>${c.ac.length ? `<ul class="rt-ac">${c.ac.map(a => `<li><b>${esc(nome(a.de))}</b> paga <b>${R$(a.v)}</b> a <b>${esc(nome(a.para))}</b></li>`).join("")}</ul>` : "<p>Tudo certo, ninguém deve nada.</p>"}</div>
    <button class="btn rt-novo" id="rt-novo">+ Novo gasto</button>
    <div id="rt-form"></div>
    <h2>Gastos</h2>${gs.length ? gs.map(g => `<button class="card rt-g" data-id="${g.id}"><span class="rt-gl"><b>${esc(g.desc || "Gasto")}</b><small>${dataBR(g.d)} · ${esc(nome(g.pag))} pagou${g.para && g.para.length && g.para.length < c.P.length ? " · para " + g.para.map(nome).map(esc).join(", ") : ""}</small></span>
      <span class="rt-gv"><b>${R$(emReais(g))}</b>${g.m === "CAD" ? `<small>${C$(g.v)}${g.brl > 0 ? " · valor do cartão" : " × " + String(g.tx).replace(".", ",")}</small>` : ""}</span></button>`).join("") : '<p class="note">Nenhum gasto lançado ainda.</p>'}
    <h2>Enviar para o grupo</h2><div class="card"><p>O rateio fica salvo só neste celular. Depois de lançar, envie o link para o grupo; quem abrir no iPhone com o iGuide instalado vê tudo igual. Se duas pessoas lançarem ao mesmo tempo, os links se juntam sem apagar nada.</p>
      <button class="btn" id="rt-env">Enviar rateio</button>
      <p class="note" style="margin-top:12px">Recebeu um link? Cole aqui:</p><input class="rt-in" id="rt-link" type="url" inputmode="url" autocomplete="off" placeholder="Cole o link do rateio"><button class="btn alt" id="rt-juntar">Juntar ao meu rateio</button></div>
    <h2>Cotação do dólar canadense</h2><div class="card"><p>Usada nos gastos novos em C$: <b>1 C$ = ${R$(s.cad)}</b></p>
      <input class="rt-in" id="rt-cad" inputmode="decimal" value="${String(s.cad).replace(".", ",")}"><button class="btn alt" id="rt-cads">Salvar cotação</button> <button class="btn alt" id="rt-cadw">Buscar na internet</button>
      <p class="note">É a cotação comercial; no cartão sai mais caro por causa do IOF e do câmbio do banco. Quando chegar a fatura, edite o gasto e ponha o valor cobrado em reais.</p></div>
    <h2>Pessoas e pesos</h2><div class="card"><div id="rt-pes"></div><button class="btn alt" id="rt-addp">+ Pessoa</button> <button class="btn" id="rt-salvap">Salvar pessoas</button></div>`;
  EL.querySelector("#rt-novo").onclick = () => form(s, null);
  EL.querySelectorAll(".rt-g").forEach(b => b.onclick = () => form(s, s.gastos.find(g => g.id === b.dataset.id)));
  EL.querySelector("#rt-env").onclick = enviar;
  EL.querySelector("#rt-juntar").onclick = () => { const n = importar(EL.querySelector("#rt-link").value); if (n) { aviso("Rateio atualizado."); render(); } else aviso("Link não reconhecido."); };
  EL.querySelector("#rt-cads").onclick = () => { const v = num(EL.querySelector("#rt-cad").value); if (v > 0) { s.cad = v; sv(s); render(); aviso("Cotação salva."); } };
  EL.querySelector("#rt-cadw").onclick = async () => {
    try { const r = await fetch("https://api.frankfurter.app/latest?from=CAD&to=BRL"); const j = await r.json(); const v = j.rates && j.rates.BRL; if (v) { s.cad = Math.round(v * 10000) / 10000; sv(s); render(); aviso("Cotação de " + j.date.split("-").reverse().join("/") + "."); } else throw 0; }
    catch (e) { aviso("Sem internet ou cotação indisponível."); }
  };
  pessoasForm(s, false);
  if (edit) { const g = s.gastos.find(x => x.id === edit); edit = null; if (g) form(s, g); }
}
function pessoasForm(s, inicial) {
  const box = EL.querySelector("#rt-pes"), linhas = s.pessoas.filter(p => !p.x).map(p => ({ ...p }));
  if (inicial && !linhas.length) linhas.push({ id: uid(), n: "", p: 1 });
  const desenha = () => { box.innerHTML = linhas.map((p, i) => `<div class="rt-pl"><input class="rt-in" data-n="${i}" placeholder="Nome" value="${esc(p.n)}"><input class="rt-in rt-peso" data-p="${i}" inputmode="decimal" value="${String(p.p).replace(".", ",")}" aria-label="Peso"></div>`).join(""); };
  desenha();
  EL.querySelector("#rt-addp").onclick = () => { ler(); linhas.push({ id: uid(), n: "", p: 1 }); desenha(); };
  const ler = () => { box.querySelectorAll("[data-n]").forEach(i => linhas[+i.dataset.n].n = i.value.trim()); box.querySelectorAll("[data-p]").forEach(i => linhas[+i.dataset.p].p = num(i.value) > 0 ? num(i.value) : 1); };
  EL.querySelector("#rt-salvap").onclick = () => {
    ler(); const t = Date.now();
    linhas.filter(p => p.n).forEach(p => { const x = s.pessoas.find(q => q.id === p.id); if (x) { if (x.n !== p.n || x.p !== p.p) Object.assign(x, { n: p.n, p: p.p, u: t }); } else s.pessoas.push({ id: p.id, n: p.n, p: p.p, u: t }); });
    sv(s); render(); aviso("Pessoas salvas.");
  };
}
function form(s, g) {
  const P = s.pessoas.filter(p => !p.x), box = EL.querySelector("#rt-form");
  const st = g ? { ...g, para: g.para && g.para.length ? [...g.para] : P.map(p => p.id) } : { id: uid(), d: hoje(), desc: "", v: "", m: "BRL", tx: s.cad, pag: P[0].id, para: P.map(p => p.id) };
  const chips = (sel, multi) => P.map(p => `<button type="button" class="chip" data-${multi ? "pa" : "pg"}="${p.id}" aria-pressed="${multi ? sel.includes(p.id) : sel === p.id}">${esc(p.n)}</button>`).join("");
  box.innerHTML = `<div class="card rt-f"><h3>${g ? "Editar gasto" : "Novo gasto"}</h3>
    <label>O que foi<input class="rt-in" id="f-desc" value="${esc(st.desc)}" placeholder="Ex.: jantar em Quebec"></label>
    <div class="rt-row"><label>Valor<input class="rt-in" id="f-v" inputmode="decimal" value="${st.v === "" ? "" : String(st.v).replace(".", ",")}" placeholder="0,00"></label>
      <div class="rt-moeda"><button type="button" class="chip" data-m="BRL" aria-pressed="${st.m === "BRL"}">R$</button><button type="button" class="chip" data-m="CAD" aria-pressed="${st.m === "CAD"}">C$</button></div></div>
    <div id="f-cad" ${st.m === "CAD" ? "" : "hidden"}><div class="rt-row"><label>Cotação<input class="rt-in" id="f-tx" inputmode="decimal" value="${String(st.tx || s.cad).replace(".", ",")}"></label>
      <label>Cobrado no cartão (R$, opcional)<input class="rt-in" id="f-brl" inputmode="decimal" value="${st.brl > 0 ? String(st.brl).replace(".", ",") : ""}" placeholder="da fatura"></label></div></div>
    <p class="rt-lab">Quem pagou</p><div class="rt-chips">${chips(st.pag, false)}</div>
    <p class="rt-lab">Para quem foi</p><div class="rt-chips">${chips(st.para, true)}</div>
    <label>Data<input class="rt-in" id="f-d" type="date" value="${st.d}"></label>
    <p class="note" id="f-msg"></p>
    <div class="rt-acoes"><button class="btn" id="f-ok">Salvar</button><button class="btn alt" id="f-x">Cancelar</button>${g ? '<button class="btn alt rt-del" id="f-del">Apagar</button>' : ""}</div></div>`;
  box.scrollIntoView({ behavior: "smooth", block: "start" });
  box.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { st.m = b.dataset.m; box.querySelectorAll("[data-m]").forEach(x => x.setAttribute("aria-pressed", x === b)); box.querySelector("#f-cad").hidden = st.m !== "CAD"; });
  box.querySelectorAll("[data-pg]").forEach(b => b.onclick = () => { st.pag = b.dataset.pg; box.querySelectorAll("[data-pg]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  box.querySelectorAll("[data-pa]").forEach(b => b.onclick = () => { const i = st.para.indexOf(b.dataset.pa); if (i >= 0) st.para.splice(i, 1); else st.para.push(b.dataset.pa); b.setAttribute("aria-pressed", i < 0); });
  box.querySelector("#f-x").onclick = () => { box.innerHTML = ""; };
  if (g) box.querySelector("#f-del").onclick = () => { if (!confirm("Apagar este gasto?")) return; Object.assign(g, { x: 1, u: Date.now() }); sv(s); render(); aviso("Gasto apagado."); };
  box.querySelector("#f-ok").onclick = () => {
    const v = num(box.querySelector("#f-v").value), msg = box.querySelector("#f-msg");
    if (!(v > 0)) { msg.textContent = "Ponha o valor."; return; }
    if (!st.para.length) { msg.textContent = "Escolha para quem foi o gasto."; return; }
    const tx = num(box.querySelector("#f-tx").value), brl = num(box.querySelector("#f-brl").value);
    const reg = { id: st.id, d: box.querySelector("#f-d").value || hoje(), desc: box.querySelector("#f-desc").value.trim() || "Gasto", v, m: st.m, pag: st.pag,
      para: [...st.para], u: Date.now() };
    if (st.m === "CAD") { reg.tx = tx > 0 ? tx : s.cad; if (brl > 0) reg.brl = brl; }
    const i = s.gastos.findIndex(x => x.id === reg.id); if (i >= 0) s.gastos[i] = reg; else s.gastos.push(reg);
    sv(s); render(); aviso(g ? "Gasto atualizado." : "Gasto lançado.");
  };
}
async function enviar() {
  const s = ld(); if (!s) return;
  const url = location.origin + location.pathname + "#rateio=" + b64e(s);
  const c = contas(s), nome = id => (s.pessoas.find(p => p.id === id) || { n: "?" }).n;
  const txt = "Rateio do Canadá atualizado (" + vivos(s).length + " gastos, total " + R$(c.total) + ").\n" + (c.ac.length ? c.ac.map(a => `${nome(a.de)} paga ${R$(a.v)} a ${nome(a.para)}`).join("\n") : "Ninguém deve nada.") + "\nAbra no iGuide:";
  if (navigator.share) { try { await navigator.share({ title: "Rateio Canadá", text: txt, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(txt + " " + url); aviso("Link copiado. Cole no WhatsApp do grupo."); } catch (e) { prompt("Copie o link:", url); }
}

window.RATEIO = { render, importar, contas, juntar, b64e, b64d };
})();
