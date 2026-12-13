/* Navegar: visão 3D da rua até a próxima parada do dia.
   Com GPS perto da cidade, segue a posição ao vivo e recalcula se sair da rota.
   Longe da cidade (ou sem GPS), vira prévia: o trajeto a partir da parada anterior, curva a curva. */
(() => {
const A = window.__cb;
if (!A || !window.maplibregl) return;
const { G, BY, esc, ls, stopsDoDia, numera, fmtKm, fmtMin, TILEJSON, GLYPHS } = A;
const $ = s => document.querySelector(s);
const caixa = $("#nav");
if (!caixa) return;

/* ---------- geometria ---------- */
const RT = 6371000, RAD = Math.PI / 180;
const dist = (a, b) => { const la = (a[1] + b[1]) / 2 * RAD; return RT * Math.hypot((b[0] - a[0]) * RAD * Math.cos(la), (b[1] - a[1]) * RAD); };
const rumo = (a, b) => { const f1 = a[1] * RAD, f2 = b[1] * RAD, dl = (b[0] - a[0]) * RAD; return (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / RAD + 360) % 360; };
function acumula(cs) { const c = [0]; for (let i = 1; i < cs.length; i++) c.push(c[i - 1] + dist(cs[i - 1], cs[i])); return c; }
function noTrecho(r, al) {
  const cs = r.cs, cu = r.cum;
  al = Math.max(0, Math.min(al, cu[cu.length - 1]));
  let i = 1; while (i < cs.length - 1 && cu[i] < al) i++;
  const s = cu[i] - cu[i - 1] || 1, f = (al - cu[i - 1]) / s;
  return { p: [cs[i - 1][0] + (cs[i][0] - cs[i - 1][0]) * f, cs[i - 1][1] + (cs[i][1] - cs[i - 1][1]) * f], b: rumo(cs[i - 1], cs[i]), i };
}
function encaixa(r, p) {
  const cs = r.cs, cu = r.cum, kx = Math.cos(p[1] * RAD) * RT * RAD, ky = RT * RAD;
  let best = { d: 1e12, al: 0, i: 1 };
  for (let i = 1; i < cs.length; i++) {
    const ax = (cs[i - 1][0] - p[0]) * kx, ay = (cs[i - 1][1] - p[1]) * ky, bx = (cs[i][0] - p[0]) * kx, by = (cs[i][1] - p[1]) * ky;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L ? -(ax * dx + ay * dy) / L : 0; t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(ax + dx * t, ay + dy * t);
    if (d < best.d) best = { d, al: cu[i - 1] + t * (cu[i] - cu[i - 1]), i };
  }
  return best;
}

/* ---------- instruções em português ---------- */
const LADO = { left: "à esquerda", right: "à direita", "slight left": "levemente à esquerda", "slight right": "levemente à direita", "sharp left": "bem à esquerda", "sharp right": "bem à direita", straight: "em frente" };
const MASC = /^(boulevard|boul\.?|chemin|square|quai|parc|pont|sentier|passage|carré|viaduc|tunnel|parcours|pathway|trail)(?=[\s-]|$)/i;
const na = n => n ? (MASC.test(n) ? " no " : " na ") + n : "";
function texto(s, destino) {
  const t = s.t, m = s.mod, l = LADO[m] || "";
  switch (t) {
    case "depart": return s.n ? "Comece pela " + s.n : "Comece a caminhar";
    case "arrive": return "Chegada: " + destino;
    case "end of road": return m === "uturn" ? "Faça o retorno" + na(s.n) : "No fim da rua, vire " + l + na(s.n);
    case "fork": return "Na bifurcação, mantenha-se " + l + na(s.n);
    case "merge": return "Entre" + na(s.n);
    case "on ramp": return "Pegue o acesso " + l + na(s.n);
    case "off ramp": return "Pegue a saída " + l + na(s.n);
    case "roundabout": case "rotary": return "Na rotatória, pegue a " + (s.x || 1) + "ª saída" + na(s.n);
    case "exit roundabout": case "exit rotary": return "Saia da rotatória" + na(s.n);
    case "continue": case "new name": return (m && m !== "straight" && m !== "uturn" ? "Continue " + l : "Continue") + na(s.n);
    default:
      if (m === "uturn") return "Faça o retorno" + na(s.n);
      if (m === "straight" || !m) return "Siga em frente" + na(s.n);
      return "Vire " + l + na(s.n);
  }
}
const SETA = {
  left: '<path d="M9 7L4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 6 6v3"/>',
  right: '<path d="M15 7l5 5-5 5"/><path d="M20 12h-9a6 6 0 0 0-6 6v3"/>',
  "slight left": '<path d="M6 4v6h6"/><path d="M6 10l7 7v4"/>',
  "slight right": '<path d="M18 4v6h-6"/><path d="M18 10l-7 7v4"/>',
  "sharp left": '<path d="M6 8v8h8"/><path d="M6 16L18 4"/><path d="M18 4v17"/>',
  "sharp right": '<path d="M18 8v8h-8"/><path d="M18 16L6 4"/><path d="M6 4v17"/>',
  straight: '<path d="M12 4v17"/><path d="M7 9l5-5 5 5"/>',
  uturn: '<path d="M8 21V9a4 4 0 0 1 8 0v4"/><path d="M12 10l4 4 4-4"/>',
  roda: '<circle cx="12" cy="10" r="5"/><path d="M12 15v6"/><path d="M15.5 6.5L19 3"/><path d="M16 3h3v3"/>',
  chega: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'
};
const seta = s => s.t === "arrive" ? SETA.chega : /roundabout|rotary/.test(s.t) && !/exit/.test(s.t) ? SETA.roda : SETA[s.mod] || SETA.straight;

/* ---------- estilo 3D ---------- */
const nm = ["coalesce", ["get", "name:fr"], ["get", "name"]];
const VAZIO = { type: "FeatureCollection", features: [] };
function cores() {
  const C = A.C, noite = A.tema === "noite";
  return { ...C, bld: noite ? "#1b3044" : "#d3dce5", bldtop: noite ? "#24405a" : "#f3f6f9", feito: noite ? "#4a6178" : "#9fb0c0",
    sky: noite ? "#08131f" : "#cfe3ef", hor: noite ? "#1a2f45" : "#f6f8fa", road: noite ? "#22384d" : "#ffffff", major: noite ? "#2a4157" : "#ffffff" };
}
function estilo() {
  const C = cores(), cls = ["literal", ["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service", "path"]];
  return {
    version: 8, glyphs: GLYPHS, sources: { omt: { type: "vector", url: TILEJSON } },
    sky: { "sky-color": C.sky, "horizon-color": C.hor, "sky-horizon-blend": .6, "horizon-fog-blend": .6, "fog-color": C.hor, "fog-ground-blend": .6 },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": C.land } },
      { id: "park", type: "fill", source: "omt", "source-layer": "park", paint: { "fill-color": C.park } },
      { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": C.water } },
      { id: "rd-case", type: "line", source: "omt", "source-layer": "transportation", filter: ["in", ["get", "class"], cls], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": C.casing, "line-width": ["interpolate", ["exponential", 2], ["zoom"], 14, 4, 19, 40] } },
      { id: "rd", type: "line", source: "omt", "source-layer": "transportation", filter: ["in", ["get", "class"], cls], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": C.road, "line-width": ["interpolate", ["exponential", 2], ["zoom"], 14, 3, 19, 34] } },
      { id: "rname", type: "symbol", source: "omt", "source-layer": "transportation_name", layout: { "symbol-placement": "line", "text-field": nm, "text-font": ["Noto Sans Bold"], "text-size": 13, "text-pitch-alignment": "map" }, paint: { "text-color": C.text, "text-halo-color": C.halo, "text-halo-width": 2 } },
      { id: "bld3d", type: "fill-extrusion", source: "omt", "source-layer": "building", paint: { "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 8], 0, C.bld, 30, C.bldtop], "fill-extrusion-height": ["max", ["coalesce", ["get", "render_height"], 8], 8], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": .85 } }
    ]
  };
}
function camadasRota() {
  const C = cores();
  nmap.addSource("feito", { type: "geojson", data: VAZIO });
  nmap.addSource("falta", { type: "geojson", data: VAZIO });
  nmap.addLayer({ id: "feito", type: "line", source: "feito", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": C.feito, "line-width": 12 } });
  nmap.addLayer({ id: "falta-c", type: "line", source: "falta", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": C.rcase, "line-width": 18 } });
  nmap.addLayer({ id: "falta", type: "line", source: "falta", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": st && st.carro ? C.car : C.foot, "line-width": 12 } });
}
function repinta() {
  if (!nmap || !nmap.getLayer("bg")) return;
  const C = cores(), P = (l, k, v) => nmap.getLayer(l) && nmap.setPaintProperty(l, k, v);
  P("bg", "background-color", C.land); P("park", "fill-color", C.park); P("water", "fill-color", C.water);
  P("rd-case", "line-color", C.casing); P("rd", "line-color", C.road); P("rname", "text-color", C.text); P("rname", "text-halo-color", C.halo);
  P("bld3d", "fill-extrusion-color", ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 8], 0, C.bld, 30, C.bldtop]);
  P("feito", "line-color", C.feito); P("falta-c", "line-color", C.rcase); P("falta", "line-color", st && st.carro ? C.car : C.foot);
  try { nmap.setSky({ "sky-color": C.sky, "horizon-color": C.hor, "sky-horizon-blend": .6, "horizon-fog-blend": .6, "fog-color": C.hor, "fog-ground-blend": .6 }); } catch (e) {}
}
window.addEventListener("tema", repinta);

/* ---------- estado ---------- */
let nmap = null, euMk = null, pinMks = [], st = null, watch = null, wake = null, timer = null;
const aviso = t => { const a = $("#nv-aviso"); a.hidden = !t; a.innerHTML = t || ""; };
const KEYG = "nav_";

function montaMapa(centro) {
  if (nmap) { nmap.resize(); return Promise.resolve(); }
  return new Promise(ok => {
    nmap = new maplibregl.Map({ container: "navmap", style: estilo(), center: centro, zoom: 17.4, pitch: 62, maxPitch: 75, attributionControl: false, fadeDuration: 0 });
    nmap.on("load", () => { camadasRota(); ok(); });
    nmap.on("dragstart", () => { if (st) { st.seguir = false; } });
    nmap.on("error", e => console.log("nav", e && e.error && e.error.message));
    const el = document.createElement("div"); el.className = "eu";
    el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3l7 18-7-4-7 4z"/></svg>';
    euMk = new maplibregl.Marker({ element: el, rotationAlignment: "map", pitchAlignment: "map" }).setLngLat(centro);
  });
}

async function rota(o, d, perfil, chave) {
  if (chave) { const c = ls.get(chave, null); if (c) return prepara(c); }
  if (!navigator.onLine) return null;
  try {
    const u = `https://routing.openstreetmap.de/${perfil}/route/v1/driving/${o[0].toFixed(5)},${o[1].toFixed(5)};${d[0].toFixed(5)},${d[1].toFixed(5)}?overview=full&geometries=geojson&steps=true`;
    const r = await fetch(u); if (!r.ok) return null;
    const j = await r.json(), rt = j.routes && j.routes[0]; if (!rt) return null;
    const c = { cs: rt.geometry.coordinates, dist: rt.distance, dur: rt.duration,
      st: rt.legs[0].steps.map(s => ({ t: s.maneuver.type, mod: s.maneuver.modifier, n: s.name || "", d: s.distance, x: s.maneuver.exit, bb: s.maneuver.bearing_before, ba: s.maneuver.bearing_after })) };
    if (chave) ls.set(chave, c);
    return prepara(c);
  } catch (e) { return null; }
}
function prepara(c) {
  const r = { ...c, cum: acumula(c.cs) };
  let a = 0; r.man = c.st.map(s => { const m = a; a += s.d; return m; });
  const k = (r.cum[r.cum.length - 1] || 1) / (a || 1); r.man = r.man.map(m => m * k); // alinha a soma dos passos à geometria
  return r;
}

/* ---------- abrir / fechar ---------- */
window.navegar = async function ({ dia, cidade, alvo }) {
  const d = G.DIAS.find(x => x.n === dia), sd = stopsDoDia(d, cidade);
  let seq = sd ? sd.s.slice() : [], idx;
  if (alvo) {
    idx = seq.indexOf(alvo, 1); if (idx < 0) idx = seq.indexOf(alvo);
    if (idx < 0) { const h = Object.values(BY).find(p => p.c === BY[alvo].c && p.k === "h"); seq = h && h.id !== alvo ? [h.id, alvo] : [alvo]; idx = seq.length - 1; }
  }
  const nums = numera(seq);
  st = { dia, cidade, seq, nums, idx: idx ?? null, carro: !!(sd && sd.m === "car" && !alvo), modo: null, r: null, pos: null, passo: 1, seguir: true, fora: 0, ultRecalc: 0 };
  caixa.hidden = false;
  aviso("");
  $("#nv-passos").hidden = true;
  $("#nv-modo").textContent = st.carro ? "de carro" : "a pé";
  const alvo0 = BY[seq[idx ?? 1] || seq[0]];
  await montaMapa([alvo0.lon, alvo0.lat]);
  repinta();
  euMk.addTo(nmap);
  pede();
  // decide o modo: GPS perto da cidade = ao vivo; senão, prévia
  banner({ t: "depart", mod: "straight", n: "" }, null, "Procurando sua posição…");
  const pos = await posicao(7000);
  const c = G.CIDADES[cidade].centro;
  if (pos && dist(pos, c) < 30000) {
    st.modo = "gps"; st.pos = pos;
    if (st.idx == null) {
      let mi = 0, md = 1e12; seq.forEach((id, i) => { const q = dist(pos, [BY[id].lon, BY[id].lat]); if (q < md) { md = q; mi = i; } });
      st.idx = md < 60 ? Math.min(mi + 1, seq.length - 1) : mi;
    }
    acompanha();
  } else {
    st.modo = "previa";
    if (st.idx == null || st.idx < 1) st.idx = Math.min(1, seq.length - 1);
    aviso(pos ? "Você está longe desta cidade: esta é a <b>prévia</b> do trajeto a partir da parada anterior. Na viagem, o mapa segue a sua posição." : "Sem a sua localização: esta é a <b>prévia</b> do trajeto a partir da parada anterior. Para seguir ao vivo, permita a localização para este app.");
  }
  await calcula();
};
function fecha() {
  caixa.hidden = true;
  if (watch != null) { navigator.geolocation.clearWatch(watch); watch = null; }
  if (wake) { wake.release().catch(() => {}); wake = null; }
  st = null;
}
$("#nv-fim").onclick = fecha;
window.fechaNav = () => { if (st) fecha(); };
/* painel de baixo: reduzir para uma linha com o destino e quanto falta */
function painelMin(m) {
  $(".nv-base").classList.toggle("min", m);
  const b = $("#nv-puxa"); b.setAttribute("aria-expanded", String(!m)); b.setAttribute("aria-label", m ? "Mostrar o painel completo" : "Reduzir painel");
  try { localStorage.setItem("nvmin", m ? "1" : "0"); } catch (e) {}
}
try { painelMin(localStorage.getItem("nvmin") === "1"); } catch (e) {}
$("#nv-puxa").onclick = () => { painelMin(!$(".nv-base").classList.contains("min")); if (st && st.seguir && st.pos) setTimeout(() => $("#nv-centro").click(), 60); };
document.addEventListener("visibilitychange", () => { if (!document.hidden && st) pede(); });
async function pede() { try { if ("wakeLock" in navigator && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => { wake = null; }); } } catch (e) {} }

function posicao(ms) {
  return new Promise(ok => {
    if (!navigator.geolocation) return ok(null);
    let fim = false; const t = setTimeout(() => { if (!fim) { fim = true; ok(null); } }, ms);
    navigator.geolocation.getCurrentPosition(p => { if (!fim) { fim = true; clearTimeout(t); ok([p.coords.longitude, p.coords.latitude]); } },
      () => { if (!fim) { fim = true; clearTimeout(t); ok(null); } }, { enableHighAccuracy: true, timeout: ms, maximumAge: 15000 });
  });
}
function acompanha() {
  if (!navigator.geolocation || watch != null) return;
  watch = navigator.geolocation.watchPosition(p => {
    if (!st || st.modo !== "gps") return;
    st.pos = [p.coords.longitude, p.coords.latitude];
    st.head = p.coords.speed > .6 && p.coords.heading != null && !isNaN(p.coords.heading) ? p.coords.heading : null;
    atualizaGps();
  }, () => {}, { enableHighAccuracy: true, maximumAge: 2000 });
}

/* ---------- rota até a parada escolhida ---------- */
async function calcula() {
  if (!st) return;
  const id = st.seq[st.idx], p = BY[id], dst = [p.lon, p.lat];
  const perfil = st.carro ? "routed-car" : "routed-foot";
  $("#nv-pin").textContent = st.nums[id] || "";
  $("#nv-pin").className = "pin" + (p.k === "a" ? "" : " " + p.k);
  $("#nv-nome").textContent = p.n;
  $("#nv-rot").textContent = `Dia ${st.dia} · indo para`;
  $("#nv-ant").disabled = st.idx <= (st.modo === "previa" ? 1 : 0); $("#nv-prox").disabled = st.idx >= st.seq.length - 1;
  marcaParadas();
  let o;
  if (st.modo === "gps") o = st.pos;
  else { const q = BY[st.seq[st.idx - 1]]; o = q ? [q.lon, q.lat] : dst; }
  banner({ t: "depart", mod: "straight", n: "" }, null, "Calculando a rota…");
  const chave = st.modo === "previa" && st.seq[st.idx - 1] ? `${KEYG}${perfil}_${st.seq[st.idx - 1]}_${id}` : null;
  const r = dist(o, dst) < 15 ? null : await rota(o, dst, perfil, chave);
  if (!st || st.seq[st.idx] !== id) return;
  st.r = r; st.passo = 1; st.ultRecalc = Date.now();
  if (!r) {
    nmap.getSource("falta").setData(VAZIO); nmap.getSource("feito").setData(VAZIO);
    if (dist(o, dst) < 15) banner({ t: "arrive" }, 0, "Você já está aqui: " + p.n);
    else { banner({ t: "depart", mod: "straight" }, null, navigator.onLine ? "Não consegui calcular a rota agora" : "Sem internet: a rota curva a curva precisa de conexão"); }
    nmap.easeTo({ center: dst, zoom: 16.5, pitch: 50, duration: 600 });
    return;
  }
  $("#nv-passos").hidden = st.modo !== "previa";
  if (st.modo === "previa") mostraPasso(); else atualizaGps(true);
}
function marcaParadas() {
  pinMks.forEach(m => m.remove()); pinMks = [];
  st.seq.forEach((id, i) => {
    if (pinMks.some(m => m._id === id)) return;
    const p = BY[id], e = document.createElement("div");
    e.className = "pin" + (p.k === "a" ? "" : " " + p.k) + (i === st.idx ? "" : " sm");
    if (i === st.idx) e.textContent = st.nums[id] || "";
    const mk = new maplibregl.Marker({ element: e }).setLngLat([p.lon, p.lat]).addTo(nmap); mk._id = id; pinMks.push(mk);
  });
}
$("#nv-ant").onclick = () => { if (st && st.idx > 0) { st.idx--; calcula(); } };
$("#nv-prox").onclick = () => { if (st && st.idx < st.seq.length - 1) { st.idx++; calcula(); } };

/* ---------- painel ---------- */
function banner(s, metros, txt, depois) {
  $("#nv-seta").innerHTML = seta(s);
  $("#nv-dist").textContent = metros == null ? (s.t === "arrive" ? "Chegou" : "…") : fmtKm(metros);
  $("#nv-txt").textContent = txt;
  const dp = $("#nv-dep");
  if (depois) { dp.hidden = false; dp.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${seta(depois)}</svg>Depois: ${esc(texto(depois, BY[st.seq[st.idx]].n).replace(/^No fim da rua, v/, "V"))}`; $("#nv-man").classList.remove("so"); }
  else { dp.hidden = true; $("#nv-man").classList.add("so"); }
}
function numeros(al) {
  const r = st.r, tot = r.cum[r.cum.length - 1], resta = Math.max(0, tot - al);
  $("#nv-min").textContent = fmtMin(resta / (tot || 1) * r.dur);
  $("#nv-km").textContent = fmtKm(resta);
}
function desenhaRota(al) {
  const r = st.r, q = noTrecho(r, al);
  nmap.getSource("feito").setData({ type: "Feature", geometry: { type: "LineString", coordinates: [...r.cs.slice(0, q.i), q.p] } });
  nmap.getSource("falta").setData({ type: "Feature", geometry: { type: "LineString", coordinates: [q.p, ...r.cs.slice(q.i)] } });
  return q;
}
function camera(p, b) {
  if (!st.seguir) return;
  // a pessoa fica no terço de baixo da área livre entre o painel de cima e o de baixo
  const h = nmap.getContainer().clientHeight, top = $(".nv-topo").getBoundingClientRect().bottom, base = $(".nv-base").offsetHeight;
  const livre = Math.max(120, h - top - base);
  nmap.easeTo({ center: p, bearing: b, pitch: 62, zoom: st.carro ? 16.6 : 17.4, padding: { top: Math.round(top + livre * .38), bottom: base, left: 0, right: 0 }, duration: 900 });
}
/* prévia: uma curva de cada vez */
function mostraPasso() {
  const r = st.r, n = r.st.length;
  st.passo = Math.max(1, Math.min(st.passo, n - 1));
  const k = st.passo, al = Math.max(0, r.man[k] - 35), q = desenhaRota(al);
  euMk.setLngLat(q.p).setRotation(q.b);
  banner(r.st[k], r.man[k] - al, texto(r.st[k], BY[st.seq[st.idx]].n), r.st[k + 1]);
  numeros(al);
  $("#nv-pas").textContent = `${k}/${n - 1}`;
  $("#nv-pa").disabled = k <= 1; $("#nv-pp").disabled = k >= n - 1;
  st.seguir = true; camera(q.p, q.b);
}
$("#nv-pa").onclick = () => { if (st && st.r) { st.passo--; mostraPasso(); } };
$("#nv-pp").onclick = () => { if (st && st.r) { st.passo++; mostraPasso(); } };
/* ao vivo */
function atualizaGps(primeira) {
  if (!st || !st.r || !st.pos) { if (st && st.pos) euMk.setLngLat(st.pos); return; }
  const r = st.r, e = encaixa(r, st.pos), n = r.st.length, alvo = BY[st.seq[st.idx]];
  euMk.setLngLat(st.pos);
  if (dist(st.pos, [alvo.lon, alvo.lat]) < 25) {
    banner({ t: "arrive" }, null, "Você chegou: " + alvo.n);
    aviso(st.idx < st.seq.length - 1 ? "Toque em › para seguir para a próxima parada do dia." : "Última parada do dia.");
    numeros(r.cum[r.cum.length - 1]); return;
  }
  if (e.d > 40) { st.fora++; if (st.fora >= 2 && Date.now() - st.ultRecalc > 20000 && navigator.onLine) { st.fora = 0; aviso("Fora da rota: recalculando…"); calcula().then(() => aviso("")); return; } }
  else st.fora = 0;
  const q = desenhaRota(e.al);
  let k = 1; while (k < n - 1 && r.man[k] <= e.al + 5) k++;
  banner(r.st[k], r.man[k] - e.al, texto(r.st[k], alvo.n), r.st[k + 1]);
  numeros(e.al);
  $("#nv-pas").textContent = `${k}/${n - 1}`;
  const b = st.head != null ? st.head : q.b;
  euMk.setRotation(b);
  if (primeira) st.seguir = true;
  camera(st.pos, b);
}

/* ---------- visão geral e recentrar ---------- */
let geral = false;
$("#nv-geral").onclick = () => {
  if (!st) return;
  geral = !geral; $("#nv-geral").textContent = geral ? "Seguir" : "Visão geral";
  if (geral && st.r) {
    st.seguir = false;
    const b = st.r.cs.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(st.r.cs[0], st.r.cs[0]));
    nmap.fitBounds(b, { padding: { top: 230, bottom: 330, left: 50, right: 70 }, pitch: 0, bearing: 0, duration: 700 });
  } else { st.seguir = true; st.modo === "previa" ? mostraPasso() : atualizaGps(true); }
};
$("#nv-centro").onclick = () => { if (!st) return; geral = false; $("#nv-geral").textContent = "Visão geral"; st.seguir = true; st.modo === "previa" ? (st.r && mostraPasso()) : atualizaGps(true); };
})();
