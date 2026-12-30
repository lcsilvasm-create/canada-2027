{
const G = window.GUIA;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const TILEJSON = "https://tiles.openfreemap.org/planet";
const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
const FONTS = ["Noto Sans Regular", "Noto Sans Bold", "Noto Sans Italic"];
const KIND = { a: "Atração", e: "Estação e transporte", h: "Hospedagem", s: "Passeio fora do centro" };

/* ---------- dados pessoais (só no aparelho) ---------- */
function importarPrivado(txtLink) {
  const m = (txtLink || location.hash).match(/#dados=([A-Za-z0-9_\-]+)/);
  if (!m) return false;
  try {
    let b = m[1].replace(/-/g, "+").replace(/_/g, "/");
    b += "=".repeat((4 - b.length % 4) % 4);
    const txt = decodeURIComponent(escape(atob(b)));
    ls.set("priv", JSON.parse(txt));
    if (!txtLink) { history.replaceState(null, "", location.pathname); setTimeout(() => alertaSuave("Seus dados da viagem foram guardados neste aparelho."), 600); }
    return true;
  } catch (e) { console.log("dados inválidos", e); return false; }
}
importarPrivado();
const PRIV = ls.get("priv", null);
/* localiza os endereços pessoais uma vez, com internet */
(async () => {
  if (!PRIV || !navigator.onLine) return;
  let mudou = false;
  for (const k of ["tor", "ott", "qc", "mtl"]) {
    const x = PRIV[k];
    if (!x || !x.end || x.lat != null) continue;
    try {
      const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(x.end.replace(/,?\s*apto\s*\d+/i, "")));
      const j = await r.json();
      if (j[0]) { x.lat = +j[0].lat; x.lon = +j[0].lon; mudou = true; }
    } catch (e) {}
    await new Promise(r => setTimeout(r, 1100));
  }
  if (mudou) { ls.set("priv", PRIV); Object.keys(localStorage).filter(k => k.startsWith("rota_")).forEach(k => localStorage.removeItem(k)); location.reload(); }
})();
const P = G.P.map(p => {
  if (p.priv && PRIV && PRIV[p.priv]) {
    const x = PRIV[p.priv];
    return { ...p, n: x.n || p.n, end: x.end, q: x.end || p.q, lat: x.lat ?? p.lat, lon: x.lon ?? p.lon, hr: x.info || p.hr, cod: x.cod };
  }
  return p;
});
const BY = Object.fromEntries(P.map(p => [p.id, p]));
const numDia = {};

function alertaSuave(t) {
  const d = document.createElement("div");
  d.textContent = t;
  d.style.cssText = "position:fixed;left:16px;right:16px;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:50;background:#1c1d20;color:#fff;padding:12px 14px;border-radius:12px;font-size:15px;box-shadow:0 4px 16px rgba(0,0,0,.3)";
  document.body.appendChild(d); setTimeout(() => d.remove(), 4200);
}

/* ---------- estado ---------- */
function diaHoje() {
  const t = new Date(), s = t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate();
  if (s >= 20270302 && s <= 20270314) return s - 20270301;
  return null;
}
let dia = diaHoje() || ls.get("dia", 1);
let cidade = (G.DIAS.find(d => d.n === dia) || G.DIAS[0]).c;
let selId = null;

/* ---------- abas ---------- */
const MOVE = !matchMedia("(prefers-reduced-motion: reduce)").matches;
/* transição: uma folha de bordo cruza a tela e a tela nova entra no rastro dela */
function folhaPassa(entra, sai) {
  const f = $("#folha"); if (!f || !MOVE) return;
  clearTimeout(folhaPassa.t);
  document.querySelectorAll(".f-entra,.f-sai").forEach(s => s.classList.remove("f-entra", "f-sai"));
  if (sai) sai.classList.add("f-sai");
  if (entra) entra.classList.add("f-entra");
  f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
  folhaPassa.t = setTimeout(() => { f.classList.remove("on"); document.querySelectorAll(".f-entra,.f-sai").forEach(s => s.classList.remove("f-entra", "f-sai")); }, 1900);
}
window.folhaPassa = folhaPassa;
function mostra(v) {
  const velho = document.querySelector(".view.on"), novo = $("#v-" + v);
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  if (velho && novo && velho !== novo) folhaPassa(novo, velho);
  document.querySelectorAll("#tabs button,#mn-lista button").forEach(b => b.setAttribute("aria-current", b.dataset.v === v));
  if (v !== "mapa") fechaSheet();
  if (v === "mapa" && map) setTimeout(() => map.resize(), 50);
  if (v === "tempo") renderTempo();
  if (v === "rateio" && window.RATEIO) RATEIO.render($("#rateio"), cabPg("Rateio"));
  if (v === "conf") { renderConf(); novo.scrollTop = 0; }
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-conf]"); if (!b) return;
  const ab = $("#abertura"); if (ab && !ab.hidden) { ab.hidden = true; try { sessionStorage.setItem("abriu", "1"); } catch (x) {} }
  if (window.fechaNav) window.fechaNav();
  mostra("conf");
});
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => mostra(b.dataset.v));
/* ---------- menu lateral (☰) com todas as abas ---------- */
const MENU = [
  ["roteiro", "Roteiro", '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
  ["mapa", "Mapa", '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'],
  ["guia", "Guia", '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>'],
  ["transp", "Transporte", '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/>'],
  ["rateio", "Rateio", '<path d="M5 12h14"/><circle cx="12" cy="6" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="18" r="1.7" fill="currentColor" stroke="none"/>'],
  ["compras", "Shopping", '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'],
  ["eventos", "Eventos", '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M9 6v12" stroke-dasharray="2 2"/>'],
  ["tempo", "Tempo", '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>'],
  ["conf", "Configurações", '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>']
];
function abreMenu() {
  const m = $("#menu"); if (!m) return;
  const atual = (document.querySelector(".view.on") || {}).id || "";
  $("#mn-lista").innerHTML = MENU.map(([v, t, ic], i) => `${i === 5 || i === 8 ? '<li class="mn-sep" aria-hidden="true"></li>' : ""}<li><button type="button" data-v="${v}" aria-current="${atual === "v-" + v}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${t}</span><i aria-hidden="true">›</i></button></li>`).join("");
  m.hidden = false; void m.offsetWidth; m.classList.add("on");
}
function fechaMenu() {
  const m = $("#menu"); if (!m || m.hidden) return;
  m.classList.remove("on"); setTimeout(() => { if (!m.classList.contains("on")) m.hidden = true; }, 260);
}
window.fechaMenu = fechaMenu;
document.addEventListener("click", e => {
  if (!e.target.closest) return;
  if (e.target.closest("[data-menu]")) {
    const ab = $("#abertura"); if (ab && !ab.hidden) { ab.hidden = true; try { sessionStorage.setItem("abriu", "1"); } catch (x) {} }
    if (window.fechaNav) window.fechaNav();
    abreMenu(); return;
  }
  if (e.target.closest("[data-mnx]")) { fechaMenu(); return; }
  const it = e.target.closest("#mn-lista button[data-v]");
  if (it) { const v = it.dataset.v; fechaMenu(); mostra(v); const nv = $("#v-" + v); if (nv) nv.scrollTop = 0; }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") fechaMenu(); });

/* ---------- estilo próprio do mapa ---------- */
/* paleta iGuide: Dia (neve) e Noite */
const PAL = {
  neve: { land: "#f3f5f7", water: "#bcdcea", park: "#e1ebe2", bld: "#e4e9ee", road: "#ffffff", major: "#e2eaf1", casing: "#cfd9e2", text: "#34485c", halo: "#f3f5f7", rail: "#b4c3d1", wtext: "#0a5a72", poi: "#5c6f82",
          foot: "#7a2fe0", car: "#c0179e", rcase: "#ffffff" },
  noite: { land: "#0f1e2d", water: "#1d3d57", park: "#13291f", bld: "#16293b", road: "#1f3548", major: "#2a4157", casing: "#0a1622", text: "#a9bccd", halo: "#0f1e2d", rail: "#3a5670", wtext: "#8fd6ea", poi: "#8aa0b4",
           foot: "#b48cff", car: "#ef6fd2", rcase: "#0b1a2a" }
};
let tema = document.documentElement.getAttribute("data-theme") === "noite" ? "noite" : "neve";
let C = PAL[tema];
const dark = tema === "noite";
const nm = ["coalesce", ["get", "name:pt"], ["get", "name"]];
const estilo = {
  version: 8,
  glyphs: GLYPHS,
  sources: { omt: { type: "vector", url: TILEJSON } },
  layers: [
    { id: "bg", type: "background", paint: { "background-color": C.land } },
    { id: "park", type: "fill", source: "omt", "source-layer": "park", paint: { "fill-color": C.park } },
    { id: "lc", type: "fill", source: "omt", "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["wood", "grass"]]], paint: { "fill-color": C.park, "fill-opacity": .7 } },
    { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": C.water } },
    { id: "wway", type: "line", source: "omt", "source-layer": "waterway", paint: { "line-color": C.water, "line-width": 1.5 } },
    { id: "bld", type: "fill", source: "omt", "source-layer": "building", minzoom: 14, paint: { "fill-color": C.bld, "fill-outline-color": C.casing } },
    { id: "rail", type: "line", source: "omt", "source-layer": "transportation", filter: ["==", ["get", "class"], "rail"], paint: { "line-color": C.rail, "line-width": 1.2, "line-dasharray": [3, 2] } },
    { id: "rd-case", type: "line", source: "omt", "source-layer": "transportation", filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary", "tertiary", "minor"]]], layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.casing, "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1, 14, 5, 17, 16] } },
    { id: "rd", type: "line", source: "omt", "source-layer": "transportation", filter: ["in", ["get", "class"], ["literal", ["tertiary", "minor", "service"]]], layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.road, "line-width": ["interpolate", ["linear"], ["zoom"], 12, .5, 14, 3.5, 17, 13] } },
    { id: "rd-maj", type: "line", source: "omt", "source-layer": "transportation", filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary"]]], layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.major, "line-width": ["interpolate", ["linear"], ["zoom"], 8, .8, 14, 4, 17, 14] } },
    { id: "path", type: "line", source: "omt", "source-layer": "transportation", minzoom: 15, filter: ["==", ["get", "class"], "path"], paint: { "line-color": C.casing, "line-width": 1, "line-dasharray": [2, 1] } },
    { id: "wname", type: "symbol", source: "omt", "source-layer": "water_name", layout: { "text-field": nm, "text-font": ["Noto Sans Italic"], "text-size": 13 }, paint: { "text-color": C.wtext, "text-halo-color": C.halo, "text-halo-width": 1 } },
    { id: "rname", type: "symbol", source: "omt", "source-layer": "transportation_name", minzoom: 14, layout: { "symbol-placement": "line", "text-field": nm, "text-font": ["Noto Sans Regular"], "text-size": 12 }, paint: { "text-color": C.text, "text-halo-color": C.halo, "text-halo-width": 1.5 } },
    { id: "poi", type: "symbol", source: "omt", "source-layer": "poi", minzoom: 16, filter: ["<=", ["get", "rank"], 20], layout: { "text-field": nm, "text-font": ["Noto Sans Regular"], "text-size": 11, "text-max-width": 8 }, paint: { "text-color": C.poi, "text-halo-color": C.halo, "text-halo-width": 1.2 } },
    { id: "place", type: "symbol", source: "omt", "source-layer": "place", filter: ["in", ["get", "class"], ["literal", ["city", "town", "village", "suburb", "neighbourhood", "quarter"]]],
      layout: { "text-field": nm, "text-font": ["Noto Sans Bold"], "text-size": ["match", ["get", "class"], "city", 16, "town", 14, 12], "text-transform": ["match", ["get", "class"], ["suburb", "neighbourhood", "quarter"], "uppercase", "none"], "text-letter-spacing": ["match", ["get", "class"], ["suburb", "neighbourhood", "quarter"], .08, 0], "text-max-width": 8 },
      paint: { "text-color": C.text, "text-halo-color": C.halo, "text-halo-width": 1.5 } }
  ]
};

/* ---------- tema Dia / Noite ---------- */
function pintaMapa() {
  if (!map || !map.getLayer || !map.getLayer("bg")) return;
  const P_ = (l, k, v) => { if (map.getLayer(l)) map.setPaintProperty(l, k, v); };
  P_("bg", "background-color", C.land); P_("park", "fill-color", C.park); P_("lc", "fill-color", C.park);
  P_("water", "fill-color", C.water); P_("wway", "line-color", C.water);
  P_("bld", "fill-color", C.bld); P_("bld", "fill-outline-color", C.casing); P_("rail", "line-color", C.rail);
  P_("rd-case", "line-color", C.casing); P_("rd", "line-color", C.road); P_("rd-maj", "line-color", C.major); P_("path", "line-color", C.casing);
  P_("wname", "text-color", C.wtext); P_("wname", "text-halo-color", C.halo);
  ["rname", "place"].forEach(l => { P_(l, "text-color", C.text); P_(l, "text-halo-color", C.halo); });
  P_("poi", "text-color", C.poi); P_("poi", "text-halo-color", C.halo);
  const cor = ["match", ["get", "m"], "car", C.car, C.foot];
  P_("rota-case", "line-color", C.rcase); P_("rota", "line-color", cor); P_("rota-reta", "line-color", cor);
}
function sincronizaTema() {
  document.querySelectorAll("[data-tema]").forEach(b => b.setAttribute("aria-label", tema === "noite" ? "Ativar modo dia" : "Ativar modo noturno"));
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = tema === "noite" ? "#08131f" : "#f6f8fa";
}
function trocaTema() {
  tema = tema === "noite" ? "neve" : "noite"; C = PAL[tema];
  document.documentElement.setAttribute("data-theme", tema);
  try { localStorage.setItem("tema", tema); } catch (e) {}
  sincronizaTema(); pintaMapa();
  window.dispatchEvent(new CustomEvent("tema", { detail: tema }));
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-tema]"); if (b) trocaTema(); });
sincronizaTema();

/* ---------- mapa ---------- */
let map = null, markers = [];
try {
  map = new maplibregl.Map({ container: "map", style: estilo, center: G.CIDADES[cidade].centro, zoom: G.CIDADES[cidade].zoom, attributionControl: false, maxPitch: 0, dragRotate: false });
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }), "bottom-left");
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
  map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true, showAccuracyCircle: true }), "bottom-right");
  map.touchZoomRotate.disableRotation();
  window.__mapa = map;
  map.on("load", () => { addRouteLayers(); addTranspLayers(); addMuseuLayers(); desenhaDia(); atualizaMuseus(); });
  map.on("moveend", () => atualizaMuseus());
  map.on("error", e => console.log("map", e && e.error && e.error.message));
  setTimeout(() => { desenhaDia(); enquadra(); }, 0);
} catch (e) { console.log("mapa indisponível", e); }

function addRouteLayers() {
  map.addSource("rota", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  map.addLayer({ id: "rota-case", type: "line", source: "rota", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": C.rcase, "line-width": 9, "line-opacity": .9 } });
  const cor = ["match", ["get", "m"], "car", C.car, C.foot];
  map.addLayer({ id: "rota", type: "line", source: "rota", filter: ["!", ["get", "reta"]], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": cor, "line-width": 5 } });
  map.addLayer({ id: "rota-reta", type: "line", source: "rota", filter: ["get", "reta"], paint: { "line-color": cor, "line-width": 4, "line-dasharray": [1.5, 1.5] } });
}

/* ---------- transporte público no mapa (dados do OpenStreetMap, guardados no app) ---------- */
const VAZIO = { type: "FeatureCollection", features: [] };
const TR = {};
let verTransp = ls.get("verTransp", true);
const TIPO = { subway: "Metrô", light_rail: "Trem leve", tram: "Bonde (streetcar)", bus: "Ônibus" };
const nomeTipo = t => t === "light_rail" ? (cidade === "ottawa" ? "O-Train" : "REM (trem leve)") : TIPO[t];
const TRP = {};
function dadosTransp(c) { return TRP[c] || (TRP[c] = _dadosTransp(c)); }
async function _dadosTransp(c) {
  try {
    const j = await (await fetch(`dados/transit-${c}.json`)).json();
    j.stops.features.forEach(f => { const l = f.properties.l; f.properties.c = l.length ? l[0][2] : "#555"; });
    TR[c] = j;
  } catch (e) { TR[c] = null; }
  return TR[c];
}
function addTranspLayers() {
  map.addSource("tr-l", { type: "geojson", data: VAZIO });
  map.addSource("tr-s", { type: "geojson", data: VAZIO });
  // textos em fontes separadas: se as letras do mapa não carregarem, linhas e paradas continuam aparecendo
  map.addSource("tr-lt", { type: "geojson", data: VAZIO });
  map.addSource("tr-st", { type: "geojson", data: VAZIO });
  const B = "rota-case", metro = ["in", ["get", "t"], ["literal", ["subway", "light_rail"]]];
  const L = (o) => map.addLayer(o, B);
  L({ id: "tr-bus", type: "line", source: "tr-l", minzoom: 14, filter: ["==", ["get", "t"], "bus"], layout: { "line-join": "round" }, paint: { "line-color": ["get", "c"], "line-width": ["interpolate", ["linear"], ["zoom"], 14, 1, 17, 3], "line-opacity": .5 } });
  L({ id: "tr-tram", type: "line", source: "tr-l", minzoom: 11.5, filter: ["==", ["get", "t"], "tram"], layout: { "line-join": "round" }, paint: { "line-color": ["get", "c"], "line-width": ["interpolate", ["linear"], ["zoom"], 12, 1.2, 16, 3.5], "line-opacity": .85 } });
  L({ id: "tr-metro-case", type: "line", source: "tr-l", filter: metro, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ffffff", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 3.5, 16, 10] } });
  L({ id: "tr-metro", type: "line", source: "tr-l", filter: metro, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": ["get", "c"], "line-width": ["interpolate", ["linear"], ["zoom"], 10, 2, 16, 6] } });
  L({ id: "tr-lbl", type: "symbol", source: "tr-lt", minzoom: 15, filter: ["!=", ["get", "t"], "bus"], layout: { "symbol-placement": "line", "symbol-spacing": 280, "text-field": ["get", "r"], "text-font": ["Noto Sans Bold"], "text-size": 11 }, paint: { "text-color": "#ffffff", "text-halo-color": ["get", "c"], "text-halo-width": 3 } });
  L({ id: "tr-lbl-bus", type: "symbol", source: "tr-lt", minzoom: 16, filter: ["==", ["get", "t"], "bus"], layout: { "symbol-placement": "line", "symbol-spacing": 320, "text-field": ["get", "r"], "text-font": ["Noto Sans Bold"], "text-size": 10 }, paint: { "text-color": "#ffffff", "text-halo-color": "#5d6b7d", "text-halo-width": 2.5 } });
  L({ id: "tr-st-bus", type: "circle", source: "tr-s", minzoom: 15.5, filter: ["==", ["get", "k"], "bus"], paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 15.5, 3, 18, 6], "circle-color": "#ffffff", "circle-stroke-color": "#4a5869", "circle-stroke-width": 2 } });
  L({ id: "tr-st-tram", type: "circle", source: "tr-s", minzoom: 14, filter: ["==", ["get", "k"], "tram"], paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 14, 3, 18, 7], "circle-color": "#ffffff", "circle-stroke-color": "#d52b1e", "circle-stroke-width": 2.5 } });
  L({ id: "tr-st-metro", type: "circle", source: "tr-s", filter: ["==", ["get", "k"], "subway"], paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 3, 14, 6, 17, 10], "circle-color": "#ffffff", "circle-stroke-color": ["get", "c"], "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 10, 2, 16, 4] } });
  L({ id: "tr-st-metro-m", type: "symbol", source: "tr-st", minzoom: 14, filter: ["==", ["get", "k"], "subway"], layout: { "text-field": "M", "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 14, 9, 17, 13], "text-allow-overlap": true }, paint: { "text-color": "#1c1d20" } });
  L({ id: "tr-st-metro-n", type: "symbol", source: "tr-st", minzoom: 12.5, filter: ["==", ["get", "k"], "subway"], layout: { "text-field": ["get", "n"], "text-font": ["Noto Sans Bold"], "text-size": 12, "text-offset": [0, 1.3], "text-anchor": "top", "text-max-width": 9 }, paint: { "text-color": "#1c1d20", "text-halo-color": "#ffffff", "text-halo-width": 1.8 } });
  L({ id: "tr-st-n", type: "symbol", source: "tr-st", minzoom: 16.5, filter: ["!=", ["get", "k"], "subway"], layout: { "text-field": ["get", "n"], "text-font": ["Noto Sans Regular"], "text-size": 10.5, "text-offset": [0, 1], "text-anchor": "top", "text-max-width": 8, "text-optional": true }, paint: { "text-color": "#3b3d42", "text-halo-color": "#ffffff", "text-halo-width": 1.5 } });
  aplicaVisTransp();
}
const TR_LAYERS = ["tr-bus", "tr-tram", "tr-metro-case", "tr-metro", "tr-lbl", "tr-lbl-bus", "tr-st-bus", "tr-st-tram", "tr-st-metro", "tr-st-metro-m", "tr-st-metro-n", "tr-st-n"];
function aplicaVisTransp() {
  if (!map || !map.getLayer("tr-metro")) return;
  TR_LAYERS.forEach(l => map.setLayoutProperty(l, "visibility", verTransp ? "visible" : "none"));
  const b = $("#btn-transp"); if (b) b.setAttribute("aria-pressed", verTransp);
}
let trCidade = null;
async function atualizaTransp() {
  if (!map || !map.getSource("tr-l")) return;
  const c = cidade; if (trCidade === c) return;
  const d = await dadosTransp(c);
  if (c !== cidade) return;
  trCidade = c;
  map.getSource("tr-l").setData(d ? d.lines : VAZIO);
  map.getSource("tr-s").setData(d ? d.stops : VAZIO);
  map.getSource("tr-lt").setData(d ? d.lines : VAZIO);
  map.getSource("tr-st").setData(d ? d.stops : VAZIO);
}
function chips(l) {
  const grupos = {};
  l.forEach(([t, r, c]) => (grupos[t] = grupos[t] || []).push([r, c]));
  return Object.entries(grupos).map(([t, rs]) => `<p class="tg">${esc(nomeTipo(t))}</p><div class="lns">${rs.map(([r, c]) => `<span class="ln" style="background:${esc(c)}">${esc(r)}</span>`).join("")}</div>`).join("");
}
let popup = null;
function cliqueTransp(e) {
  if (!map.getLayer("tr-st-metro") || !verTransp) return false;
  const bx = [[e.point.x - 12, e.point.y - 12], [e.point.x + 12, e.point.y + 12]];
  const st = map.queryRenderedFeatures(bx, { layers: ["tr-st-metro", "tr-st-tram", "tr-st-bus"] });
  let html = "";
  if (st.length) {
    const p = st[0].properties, l = JSON.parse(p.l || "[]");
    const k = { subway: "Estação", tram: "Parada de bonde", bus: "Parada de ônibus" }[p.k];
    html = `<p class="k">${k}</p><b>${esc(p.n)}</b>${l.length ? `<p class="tg0">Linhas que passam aqui</p>` + chips(l) : `<p class="note">Linhas não informadas no mapa.</p>`}`;
  } else {
    const ln = map.queryRenderedFeatures(bx, { layers: ["tr-metro", "tr-tram", "tr-bus"] });
    if (!ln.length) return false;
    const vistos = new Set(), l = [];
    ln.forEach(f => { const q = f.properties, key = q.t + q.r; if (!vistos.has(key)) { vistos.add(key); l.push([q.t, q.r, q.c, q.n]); } });
    html = `<p class="k">Linhas neste trecho</p>` + l.slice(0, 8).map(([t, r, c, n]) => `<p class="lr"><span class="ln" style="background:${esc(c)}">${esc(r)}</span> ${esc(nomeTipo(t))}${n ? ` · ${esc(n)}` : ""}</p>`).join("");
  }
  if (popup) popup.remove();
  popup = new maplibregl.Popup({ closeButton: true, maxWidth: "290px", className: "trpop" }).setLngLat(e.lngLat).setHTML(html).addTo(map);
  return true;
}

/* ---------- andares dos museus sobre o mapa ---------- */
let MM = null;
const andarSel = {};
const PLAN_LUGAR = {};
G.P.forEach(p => { if (p.plan) PLAN_LUGAR[p.plan] = p.id; });
function andarRua(k) {
  const a = G.PLANTAS[k].andares, i = a.findIndex(x => /rua|Térreo|^Nível 1$/.test(x[0]));
  return i >= 0 ? i : a.length - 1;
}
function centro(g) { let x = 0, y = 0; g.forEach(p => { x += p[0]; y += p[1]; }); return [x / g.length, y / g.length]; }
async function addMuseuLayers() {
  map.addSource("mu", { type: "geojson", data: VAZIO });
  map.addSource("mu-t", { type: "geojson", data: VAZIO });
  map.addLayer({ id: "mu-fill", type: "fill", source: "mu", minzoom: 15.5, paint: { "fill-color": ["get", "c"], "fill-opacity": .88 } }, "rota-case");
  map.addLayer({ id: "mu-line", type: "line", source: "mu", minzoom: 15.5, paint: { "line-color": ["case", ["get", "m"], "#1c1d20", "#8a857d"], "line-width": ["case", ["get", "m"], 2, 1] } }, "rota-case");
  map.addLayer({ id: "mu-t", type: "symbol", source: "mu-t", minzoom: 16.3, layout: { "text-field": ["get", "t"], "text-font": ["Noto Sans Bold"], "text-size": ["case", ["get", "m"], 13, 11], "text-max-width": 12, "text-allow-overlap": true }, paint: { "text-color": "#1c1d20", "text-halo-color": "#ffffff", "text-halo-width": 2 } });
  try { MM = await (await fetch("dados/museus-mapa.json")).json(); } catch (e) { MM = null; }
  pintaMuseus();
}
function pintaMuseus() {
  if (!MM || !map.getSource("mu")) return;
  const fs = [], ts = [];
  Object.entries(MM).forEach(([k, parts]) => {
    const pl = G.PLANTAS[k]; if (!pl) return;
    const i = andarSel[k] ?? andarRua(k), [lv, txt, cs] = pl.andares[i];
    parts.forEach(pt => {
      fs.push({ type: "Feature", properties: { k, m: !!pt.m, c: pt.m ? cs[0] : "#e4e1dc" }, geometry: { type: "Polygon", coordinates: [pt.g] } });
      if (!pt.m) ts.push({ type: "Feature", properties: { m: false, t: pt.n }, geometry: { type: "Point", coordinates: centro(pt.g) } });
    });
    const main = parts.find(p => p.m);
    if (main) ts.push({ type: "Feature", properties: { m: true, t: `${lv}: ${txt}` }, geometry: { type: "Point", coordinates: centro(main.g) } });
  });
  map.getSource("mu").setData({ type: "FeatureCollection", features: fs });
  map.getSource("mu-t").setData({ type: "FeatureCollection", features: ts });
}
let museuAtivo = null;
function atualizaMuseus() {
  if (!map || !MM) return;
  let k = null;
  if (map.getZoom() >= 15.5) {
    const b = map.getBounds(), c = map.getCenter(); let best = 1e9;
    Object.entries(MM).forEach(([kk, parts]) => {
      const m = parts.find(p => p.m); if (!m) return;
      const [x, y] = centro(m.g);
      if (!b.contains([x, y])) return;
      const d = Math.hypot(x - c.lng, y - c.lat); if (d < best) { best = d; k = kk; }
    });
  }
  museuAtivo = k;
  const el = $("#andares");
  const tx = $("#andar-txt");
  if (!k) { el.hidden = true; tx.hidden = true; return; }
  const pl = G.PLANTAS[k], sel = andarSel[k] ?? andarRua(k);
  el.hidden = false; tx.hidden = false;
  const [lv, txt, cs] = pl.andares[sel];
  tx.innerHTML = `<span class="sw" style="background:${esc(cs[0])}"></span><div><b>${esc(pl.n)} · ${esc(lv)}</b><br>${esc(txt)}<br><small>Esquema aproximado; confira o mapa na entrada.</small><br><button class="lnk" id="andar-pl">Ver planta ilustrada</button></div>`;
  $("#andar-pl").onclick = () => abrePlanta(k);
  el.innerHTML = `<p>${esc(pl.n.replace(/\s*\(.*\)/, ""))}</p>` + pl.andares.map(([lv], i) => `<button data-i="${i}" aria-pressed="${i === sel}">${esc(lv.replace(" (rua)", "").replace(" (abaixo)", ""))}</button>`).join("");
  el.querySelectorAll("button").forEach(b => b.onclick = () => { andarSel[k] = +b.dataset.i; pintaMuseus(); atualizaMuseus(); });
}
function mostraAndares(k, voa) {
  const m = MM && MM[k] && MM[k].find(p => p.m);
  if (voa && map && m) { fechaSheet(); map.flyTo({ center: centro(m.g), zoom: 17.2, duration: 800 }); }
}

function stopsDoDia(d, c) {
  if (d.c === c) return { s: d.s, m: d.m };
  if (d.c2 === c) return { s: d.s2, m: "car" };
  return null;
}
function diasDaCidade(c) { return G.DIAS.filter(d => d.c === c || d.c2 === c); }

function limpaMarkers() { markers.forEach(m => m.remove()); markers = []; }
function desenhaDia() {
  if (!map) { renderTopo(); return; }
  limpaMarkers();
  atualizaTransp();
  const d = G.DIAS.find(x => x.n === dia);
  const sd = stopsDoDia(d, cidade);
  const ids = sd ? sd.s : [];
  for (const k in numDia) delete numDia[k];
  let i = 0;
  ids.forEach(id => { if (numDia[id] == null) numDia[id] = BY[id].k === "h" ? "H" : String(++i); });
  (d.x || []).forEach(id => { if (BY[id].c === cidade && numDia[id] == null) numDia[id] = String(++i); });
  P.filter(p => p.c === cidade).forEach(p => {
    const el = document.createElement("button");
    const n = numDia[p.id];
    const ex = (d.x || []).includes(p.id) && !ids.includes(p.id);
    el.className = "pin " + (p.k === "a" ? "" : p.k) + (ex ? " ex" : "") + (n == null ? " sm" : "") + (p.id === selId ? " sel" : "");
    el.textContent = n || "";
    el.setAttribute("aria-label", p.n);
    el.onclick = ev => { ev.stopPropagation(); abre(p.id); };
    el.dataset.id = p.id;
    const mk = new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(map);
    el.setAttribute("aria-label", p.n);
    mk._id = p.id; markers.push(mk);
  });
  const src = map.getSource && map.getSource("rota");
  if (src) {
    const key = chaveR(dia, cidade);
    const r = ls.get(key, null);
    const pts = ids.map(id => [BY[id].lon, BY[id].lat]);
    const feats = r ? [{ type: "Feature", properties: { m: sd.m, reta: false }, geometry: r.g }]
      : pts.length > 1 ? [{ type: "Feature", properties: { m: sd ? sd.m : "foot", reta: true }, geometry: { type: "LineString", coordinates: pts } }] : [];
    src.setData({ type: "FeatureCollection", features: feats });
    if (!r && navigator.onLine && pts.length > 1) calculaRota(dia, cidade).then(ok => ok && desenhaDia());
  }
  renderTopo();
}

function enquadra() {
  if (!map) return;
  const d = G.DIAS.find(x => x.n === dia), sd = stopsDoDia(d, cidade);
  let ids = sd ? sd.s : [];
  const perto = ids.filter(id => BY[id].k !== "s");
  if (perto.length > 1) ids = perto;
  const pts = ids.map(id => [BY[id].lon, BY[id].lat]);
  if (pts.length > 1) {
    const b = pts.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(pts[0], pts[0]));
    map.fitBounds(b, { padding: { top: 190, bottom: 70, left: 40, right: 60 }, maxZoom: 15.5, duration: 600 });
  } else map.flyTo({ center: G.CIDADES[cidade].centro, zoom: G.CIDADES[cidade].zoom });
}

/* ---------- rotas (calculadas com internet e guardadas) ---------- */
/* a rota guardada leva a lista de paradas na chave: se o dia mudar, recalcula */
function chaveR(n, c) { const d = G.DIAS.find(x => x.n === n), sd = d && stopsDoDia(d, c); return "rota_" + n + "_" + c + "_" + (sd ? sd.s.join(".") : ""); }
async function calculaRota(n, c) {
  const d = G.DIAS.find(x => x.n === n), sd = stopsDoDia(d, c);
  if (!sd || sd.s.length < 2) return false;
  const coords = sd.s.map(id => BY[id].lon.toFixed(5) + "," + BY[id].lat.toFixed(5)).join(";");
  const perfil = sd.m === "foot" ? "routed-foot" : "routed-car";
  try {
    const r = await fetch(`https://routing.openstreetmap.de/${perfil}/route/v1/driving/${coords}?overview=full&geometries=geojson`);
    if (!r.ok) return false;
    const j = await r.json();
    if (!j.routes || !j.routes[0]) return false;
    const rt = j.routes[0];
    ls.set(chaveR(n, c), { g: rt.geometry, dist: rt.distance, dur: rt.duration, legs: rt.legs.map(l => [l.distance, l.duration]), m: sd.m });
    return true;
  } catch (e) { return false; }
}

const fmtKm = m => m >= 1000 ? (m / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(m / 10) * 10 + " m";
const fmtMin = s => { const m = Math.round(s / 60); return m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min"; };

function linkGoogleDia(n, c) {
  const d = G.DIAS.find(x => x.n === n), sd = stopsDoDia(d, c);
  if (!sd || sd.s.length < 2) return null;
  const q = id => encodeURIComponent(BY[id].q || (BY[id].lat + "," + BY[id].lon));
  const s = sd.s, mid = s.slice(1, -1).slice(0, 8);
  return `https://www.google.com/maps/dir/?api=1&origin=${q(s[0])}&destination=${q(s[s.length - 1])}${mid.length ? "&waypoints=" + mid.map(q).join("%7C") : ""}&travelmode=${sd.m === "car" ? "driving" : sd.m === "bus" ? "transit" : "walking"}`;
}

/* ---------- topo do mapa ---------- */
function renderTopo() {
  const C = G.CIDADES, est = estadias(), SETA = '<svg class="dd-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', OK = '<svg class="dd-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>';
  const dA = G.DIAS.find(x => x.n === dia);
  $("#dd-c").innerHTML = `<button class="dd-bt" type="button" aria-haspopup="listbox" aria-expanded="false"><b>${esc(C[cidade].nome)}</b>${SETA}</button>
    <div class="dd-lista" role="listbox" hidden>${Object.entries(C).map(([k, c]) => `<button type="button" role="option" data-c="${k}" aria-selected="${k === cidade}"><span><b>${esc(c.nome)}</b><small>${est[k] || ""}</small></span>${k === cidade ? OK : ""}</button>`).join("")}</div>`;
  $("#dd-d").innerHTML = `<button class="dd-bt" type="button" aria-haspopup="listbox" aria-expanded="false"><b>Dia ${dA.n}</b><span>${esc(dA.lbl)}</span>${SETA}</button>
    <div class="dd-lista" role="listbox" hidden>${diasDaCidade(cidade).map(d => `<button type="button" role="option" data-d="${d.n}" aria-selected="${d.n === dia}"><span><b>Dia ${d.n} · ${esc(d.lbl)}</b><small>${esc(d.t)}</small></span>${d.n === dia ? OK : ""}</button>`).join("")}</div>`;
  document.querySelectorAll("#dd-c [data-c]").forEach(b => b.onclick = () => {
    fechaDD(); if (b.dataset.c === cidade) return;
    cidade = b.dataset.c;
    const ds = diasDaCidade(cidade);
    if (!ds.some(d => d.n === dia)) dia = ds[0].n;
    ls.set("dia", dia); fechaSheet(); desenhaDia(); enquadra();
  });
  document.querySelectorAll("#dd-d [data-d]").forEach(b => b.onclick = () => { fechaDD(); dia = +b.dataset.d; ls.set("dia", dia); fechaSheet(); desenhaDia(); enquadra(); });
  const d = G.DIAS.find(x => x.n === dia);
  const r = ls.get(chaveR(dia, cidade), null);
  const g = linkGoogleDia(dia, cidade);
  $("#dayinfo").innerHTML = `<p><b>${esc(d.t)}</b><br><small>${r ? (r.m === "car" ? "De carro " : r.m === "bus" ? "De ônibus e táxi " : "A pé ") + fmtKm(r.dist) + " · " + fmtMin(r.dur) + " de deslocamento" : "Rota aproximada (linha tracejada) até calcular com internet"}</small></p>${(stopsDoDia(d, cidade) || { s: [] }).s.length > 1 ? `<button class="navg" id="navg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 18.5-7.5-4.2-7.5 4.2z"/></svg>Navegar</button>` : ""}${ruasDoDia(d, cidade).map(k => `<button class="go rr" data-rr="${k}" title="${esc(G.RUAS[k].n)}">Rua a rua</button>`).join("")}${g ? `<a class="go" href="${esc(g)}" target="_blank" rel="noopener">Google Maps</a>` : ""}`;
  document.querySelectorAll("#dayinfo [data-rr]").forEach(b => b.onclick = () => abreRua(b.dataset.rr));
  const nb = $("#navg"); if (nb) nb.onclick = () => window.navegar && window.navegar({ dia, cidade });
}
/* listas suspensas de cidade e dia */
function fechaDD() { document.querySelectorAll(".dd").forEach(x => { x.classList.remove("on"); const l = x.querySelector(".dd-lista"); if (l) l.hidden = true; const b = x.querySelector(".dd-bt"); if (b) b.setAttribute("aria-expanded", "false"); }); }
document.addEventListener("click", e => {
  const bt = e.target.closest && e.target.closest(".dd-bt");
  if (bt) {
    const dd = bt.parentElement, abrir = !dd.classList.contains("on");
    fechaDD();
    if (abrir) { dd.classList.add("on"); bt.setAttribute("aria-expanded", "true"); const l = dd.querySelector(".dd-lista"); l.hidden = false; const s = l.querySelector("[aria-selected=true]"); if (s) s.scrollIntoView({ block: "nearest" }); }
    return;
  }
  if (!(e.target.closest && e.target.closest(".dd-lista"))) fechaDD();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") fechaDD(); });

/* ---------- ficha do lugar ---------- */
function diasDoLugar(id) { return G.DIAS.filter(d => [...d.s, ...(d.s2 || []), ...(d.x || [])].includes(id)).map(d => "Dia " + d.n + " (" + d.lbl + ")" + (![...d.s, ...(d.s2 || [])].includes(id) ? ", extra" : "")); }
function abre(id, voa = true) {
  selId = id;
  const p = BY[id];
  if (p.c !== cidade) { cidade = p.c; const ds = diasDaCidade(cidade); if (!ds.some(d => d.n === dia)) dia = ds[0].n; desenhaDia(); }
  markers.forEach(m => m.getElement().classList.toggle("sel", m._id === id));
  if (map && voa) map.flyTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 16), offset: [0, -120], duration: 700 });
  const fotos = ls.get("fotos", {});
  const f = fotos[id];
  const ds = diasDoLugar(id);
  const dest = encodeURIComponent(p.q || p.n + ", " + G.CIDADES[p.c].nome);
  const leg = (() => {
    const d = G.DIAS.find(x => x.n === dia), sd = stopsDoDia(d, cidade), r = ls.get(chaveR(dia, cidade), null);
    if (!sd || !r) return "";
    const i = sd.s.indexOf(id);
    if (i < 1 || !r.legs[i - 1]) return "";
    const [m, s] = r.legs[i - 1];
    return `<dt>Do ponto anterior do dia</dt><dd>${fmtKm(m)}, cerca de ${fmtMin(s)} ${r.m === "car" ? "de carro" : r.m === "bus" ? "de ônibus ou táxi" : "a pé"}</dd>`;
  })();
  const D = (window.DET || {})[id] || {};
  const fato = (t, v) => v ? `<span><b>${t}</b>${esc(v)}</span>` : "";
  $("#sheetc").innerHTML =
    galeria(id, p, f) +
    `<div class="in"><p class="k">${esc(KIND[p.k])}</p><h2>${esc(p.n)}</h2>` +
    (ds.length ? `<p class="dias">${esc(ds.join(" · "))}</p>` : "") +
    `<div class="facts">${fato("Quanto custa", p.p)}${fato("Horário", p.hr)}${fato("Tempo sugerido", p.t)}</div>` +
    (D.txt ? `<div class="txt">${D.txt.split("\n\n").map(x => `<p>${esc(x)}</p>`).join("")}</div>` : "") +
    `<dl>` + (D.dest && D.dest.length ? `<dt>O que ver</dt><dd><ul class="dest">${D.dest.map(x => `<li>${esc(x)}</li>`).join("")}</ul></dd>` : p.ver ? `<dt>O que ver</dt><dd>${esc(p.ver)}</dd>` : "") +
    `<dt>História</dt><dd>${esc(D.hist || p.h)}</dd>` +
    (p.end ? `<dt>Endereço</dt><dd>${esc(p.end)}</dd>` : "") + (p.cod ? `<dt>Reserva</dt><dd>${esc(p.cod)}</dd>` : "") +
    (D.como ? `<dt>Como chegar</dt><dd>${esc(D.como)}</dd>` : "") +
    (D.dic ? `<dt>Dicas</dt><dd>${esc(D.dic)}</dd>` : "") + leg + `</dl>` +
    (D.kid ? `<p class="kid"><b>Com criança:</b> ${esc(D.kid)}</p>` : "") +
    `<div class="acts"><button class="btn" id="navaqui"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="M12 2.5l7.5 18.5-7.5-4.2-7.5 4.2z"/></svg>Navegar até aqui</button><a class="btn alt" href="https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=walking" target="_blank" rel="noopener">Google Maps</a>` +
    `<button class="btn alt" id="zoomin">Ver de perto</button>` + (p.plan ? `<button class="btn alt" id="verplan">Planta ilustrada</button><button class="btn alt" id="vermapa">Andares no mapa</button>` : "") + `</div>` +
    `</div>`;
  $("#sheet").classList.add("on"); $("#sheet").scrollTop = 0;
  $("#zoomin").onclick = () => map && map.flyTo({ center: [p.lon, p.lat], zoom: 17.5, offset: [0, -140] });
  $("#navaqui").onclick = () => window.navegar && window.navegar({ dia, cidade, alvo: id });
  if (p.plan) $("#vermapa").onclick = () => mostraAndares(p.plan, true);
  if (p.plan) $("#verplan").onclick = () => abrePlanta(p.plan);
}
function galeria(id, p, f) {
  const FT = (window.FOTOS || {})[id] || [];
  if (!FT.length) return f ? `<img class="ph" src="${esc(f.u)}" alt="${esc(p.n)}">` : "";
  return `<div class="gal" id="gal">${FT.map((x, i) => `<figure><img src="${esc(x.f)}" alt="${esc(p.n)}, foto ${i + 1}" ${i ? 'loading="lazy"' : ""}>` +
    `${FT.length > 1 ? `<span class="gnum">${i + 1}/${FT.length}</span>` : ""}</figure>`).join("")}</div>`;
}
function fechaSheet() { $("#sheet").classList.remove("on"); selId = null; markers.forEach(m => m.getElement().classList.remove("sel")); }
$("#sheetx").onclick = fechaSheet;
if (map) map.on("click", e => {
  const t = e.originalEvent && e.originalEvent.target; if (t && t.closest && t.closest(".pin")) return;
  if (cliqueTransp(e)) return;
  fechaSheet();
});

const SVGC = {};
async function svgPlanta(u) {
  if (SVGC[u]) return SVGC[u];
  try { const t = await (await fetch(u)).text(); if (t.startsWith("<svg")) return (SVGC[u] = t); } catch (e) {}
  return `<p class="note">A planta não carregou. Abra uma vez com internet.</p>`;
}
let zoomPl = 1;
async function abrePlanta(k) {
  const pl = G.PLANTAS[k]; if (!pl || !pl.svg) return;
  abreSvg(pl.n, pl.svg);
}
/* rua a rua: mapas ilustrados de cada região, oferecidos nos dias em que ela é visitada */
function ruasDoDia(d, c) {
  const R = G.RUAS || {}, ids = [...d.s, ...(d.s2 || []), ...(d.x || [])];
  return Object.keys(R).filter(k => (c ? R[k].c === c : (R[k].c === d.c || R[k].c === d.c2)) &&
    ids.some(id => { const p = BY[id]; return p && p.k !== "h" && p.lat >= R[k].b[0] && p.lat <= R[k].b[2] && p.lon >= R[k].b[1] && p.lon <= R[k].b[3]; }));
}
function abreRua(k) { const r = (G.RUAS || {})[k]; if (r) abreSvg("Rua a rua · " + r.n, r.svg); }
async function abreSvg(titulo, url) {
  const v = $("#viewer");
  v.querySelector("h2").textContent = titulo;
  const box = v.querySelector(".vbody");
  box.innerHTML = `<div class="vin">${await svgPlanta(url)}</div>`;
  zoomPl = 1; aplicaZoom();
  v.hidden = false; box.scrollTop = 0; box.scrollLeft = 0;
}
function aplicaZoom() { const i = $("#viewer .vin"); if (i) i.style.width = (zoomPl * 100) + "%"; $("#vz").textContent = zoomPl === 1 ? "Ampliar" : zoomPl === 2 ? "Ampliar mais" : "Tamanho normal"; }
$("#vz").onclick = () => { zoomPl = zoomPl >= 3 ? 1 : zoomPl + 1; aplicaZoom(); };
$("#vx").onclick = () => { $("#viewer").hidden = true; };
function planta(id) {
  const pl = G.PLANTAS[id];
  return `<h3 style="margin-top:16px">${esc(pl.n)}: andar por andar</h3><div class="plan">` +
    pl.andares.map(([lv, txt, cs]) => `<div class="fl"><div class="lv">${esc(lv)}</div><div class="bx" style="background:${cs[1] ? `linear-gradient(90deg,${cs[0]} 0 calc(100% - 16px),${cs[1]} calc(100% - 16px))` : cs[0]}">${esc(txt)}</div></div>`).join("") +
    `</div><p class="note">Esquema nosso, feito a partir do guia (edição antiga). As galerias mudam: confira o mapa na entrada.</p>`;
}

/* ---------- fotos e peças do iGuide ---------- */
const FOTO_IG = {
  pais: ["fotos/ig/ottawa-parlamento.jpg", "Parlamento do Canadá em Ottawa sob neve", "Andre Forget", "CC0", "https://commons.wikimedia.org/wiki/File:Canada150_at_Parliament_Hill_in_December_2017_(25185231738).jpg"],
  toronto: ["fotos/ig/toronto-skyline-gelo.jpg", "Skyline de Toronto visto da ilha Algonquin, com o lago congelado", "Dillan Payne", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Toronto_Skyline_from_Algonquin_Island,_February_28_2026_(05)_(cropped).jpg", "6% 50%"],
  ottawa: ["fotos/ig/ottawa-parlamento-inverno.jpg", "Bloco Central e a Biblioteca do Parlamento, em Ottawa, no inverno", "Matti Blume", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Parliament_Hill_(DSC04317).jpg", "50% 50%"],
  quebec: ["fotos/ig/quebec-frontenac-rio.jpg", "Château Frontenac e o rio São Lourenço no inverno", "MikeDicaire", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_Frontenac_et_le_fleuve_en_hiver.jpg"],
  montreal: ["fotos/ig/montreal-notre-dame-inverno.jpg", "Basílica de Notre-Dame de Montreal numa noite de janeiro, com neve na Place d'Armes", "Pierre5018", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Basilique_Notre-Dame_de_Montr%C3%A9al,_ext%C3%A9rieur_04.jpg", "55% 12%"]
};
FOTO_IG.abertura = ["fotos/ig/quebec-frontenac-entardecer.jpg", "Château Frontenac depois de um dia de chuva congelante", "Wilfredo Rodríguez (Wilfredor)", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_Frontenac_after_a_freezing_rain_day_in_Quebec_city.jpg"];
/* créditos das fotos: as licenças pedem autor e licença; ficam juntos no fim da aba Tempo, fora das telas */
function creditosFotos() {
  const vistos = new Set(), li = [];
  const add = (nome, a_, l, s) => { if (!s || vistos.has(s)) return; vistos.add(s); li.push(`<li><b>${esc(nome)}</b>: ${esc(a_)} · ${esc(l)} · <a href="${esc(s)}" target="_blank" rel="noopener">Commons</a></li>`); };
  Object.values(FOTO_IG).forEach(x => add(x[1], x[2], x[3], x[4]));
  Object.entries(window.FOTOS || {}).forEach(([id, fs]) => fs.forEach(x => add((BY[id] || {}).n || id, x.a, x.l, x.s)));
  return `<details class="card creditos"><summary>Créditos das fotos (${li.length})</summary><p class="note">Fotos do Wikimedia Commons, usadas conforme a licença de cada uma.</p><ul>${li.join("")}</ul></details>`;
}
const PROV = { toronto: "Ontário", ottawa: "Ontário", quebec: "Quebec", montreal: "Quebec" };
/* 6º campo: enquadramento (object-position) para o marco da cidade não sair do recorte vertical */
const imgIG = (k, extra = "") => `<img src="${FOTO_IG[k][0]}" alt="${esc(FOTO_IG[k][1])}"${FOTO_IG[k][5] ? ` style="object-position:${FOTO_IG[k][5]}"` : ""} ${extra}>`;
const LUA = '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', SOL = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
const btTema = (x = "") => `<button class="ig-tema${x}" type="button" data-tema aria-label="${tema === "noite" ? "Ativar modo dia" : "Ativar modo noturno"}"><svg class="so-neve" viewBox="0 0 24 24" aria-hidden="true">${LUA}</svg><svg class="so-noite" viewBox="0 0 24 24" aria-hidden="true">${SOL}</svg></button>`;
const ENGR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const btMenu = (x = "") => `<button class="ig-tema${x}" type="button" data-menu aria-label="Abrir menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>`;
const btConf = (x = "") => `<button class="ig-tema${x}" type="button" data-conf aria-label="Configurações">${ENGR}</button>`;
const cabPg = t => `<div class="pgcab"><h1>${t}</h1><div class="cabbt">${btMenu()}${t === "Configurações" ? "" : btConf()}${btTema()}</div></div>`;
const IC_TREM = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/></svg>';
function numera(ids) { const r = {}; let i = 0; ids.forEach(id => { if (r[id] == null) r[id] = BY[id].k === "h" ? "H" : String(++i); }); return r; }

/* ---------- roteiro (Destinos + dia a dia) ---------- */
function renderRoteiro() {
  const ks = Object.keys(G.CIDADES), hj = diaHoje();
  const chip = (id, num, cls = "") => `<button class="st" data-id="${id}" data-d="${chip.d}"><i class="${cls}">${esc(num)}</i>${esc(BY[id].n)}</button>`;
  $("#roteiro").innerHTML =
    `<header class="dest-hero ig-foto"><img class="so-neve" src="arte/skyline-dia.svg" alt="Skyline ilustrado com a CN Tower, o Parlamento, a Notre-Dame, a torre Olímpica e o Château Frontenac na neve"><img class="so-noite" src="arte/skyline-noite.svg" alt="O mesmo skyline à noite, com aurora boreal">
      <div class="dest-barra"><img class="logo so-neve" src="icons/logo-h-neve.svg" alt="iGuide Canada 2027"><img class="logo so-noite" src="icons/logo-h-noite.svg" alt="iGuide Canada 2027"><div class="cabbt">${btMenu(" ig-tema--foto")}${btConf(" ig-tema--foto")}${btTema(" ig-tema--foto")}</div></div>
      <div><p class="rotulo">${G.DIAS.length} dias · ${ks.length} cidades · 2 a 14/mar</p><h1>Canadá</h1>
      <div class="fatos"><span>Capital Ottawa</span><span>CAD</span><span>Inglês · Francês</span></div></div>
    </header>
    <div class="dest-corpo">
      <div class="cab"><h2>Seu roteiro</h2><span>${esc(G.CIDADES[ks[0]].nome)} → ${esc(G.CIDADES[ks[ks.length - 1]].nome)}</span></div>
      <div class="grade">${ks.map((k, i) => `<button class="tile ig-foto" data-g="${i + 1}">${imgIG(k, 'loading="lazy"')}<span class="num">${String(i + 1).padStart(2, "0")}</span><span><span class="rotulo">${esc(PROV[k] || "")}</span><b>${esc(G.CIDADES[k].nome)}</b><small>${esc(G.CIDADES[k].datas)}</small></span></button>`).join("")}</div>
      <div class="cab" style="margin-top:26px"><h2>De trem</h2><span>VIA Rail</span></div>
      <ul class="trens card" style="padding:4px 14px">${G.TRENS.map(t => `<li><span class="ic">${IC_TREM}</span><div><b>${esc(t[0])} · ${esc(t[1])}</b><span>${esc(t[2])}</span></div></li>`).join("")}</ul>
      <p class="note">Cheguem 30 min antes; o embarque fecha alguns minutos antes da partida.</p>
      <div class="cab" style="margin-top:26px"><h2>Dia a dia</h2><span>toque para ver no mapa</span></div>` +
    G.DIAS.map(d => {
      chip.d = d.n;
      const n1 = numera(d.s), n2 = d.s2 ? numera(d.s2) : {};
      const uniq = a => a.filter((v, i, x) => x.indexOf(v) === i);
      const ext = (d.x || []).filter(id => !d.s.includes(id) && !(d.s2 || []).includes(id));
      const tr = G.TRENS.find(t => t[0] === d.lbl);
      return `<article class="dia${hj === d.n ? " hoje" : ""}"><div class="n"><span>Dia</span><b>${String(d.n).padStart(2, "0")}</b></div><div>
        <h3 class="tr">${esc(G.CIDADES[d.c].nome)}${d.c2 ? ` ${IC_TREM} ${esc(G.CIDADES[d.c2].nome)}` : ""}</h3>
        <p class="sub">${esc(d.lbl)} · ${esc(d.t)}${hj === d.n ? " · <b>hoje</b>" : ""}</p>
        ${tr ? `<p class="sub"><b>${esc(tr[1])}</b> · ${esc(tr[2])}</p>` : ""}
        <p class="txt">${esc(d.d)}</p>
        ${eventosDoDia(d.n).length ? `<button class="evchip" data-ev="1">${eventosDoDia(d.n).map(e => esc(e.t) + " · " + esc(e.hr.split("·").pop().trim())).join(" | ")}</button>` : ""}
        <div class="stops">${uniq(d.s).map(id => chip(id, n1[id], n1[id] === "H" ? "h" : "")).join("")}${uniq(d.s2 || []).map(id => chip(id, n2[id], n2[id] === "H" ? "h" : "")).join("")}${ext.map(id => chip(id, "+", "x")).join("")}</div>
        <div class="acts"><button class="btn alt" data-vd="${d.n}">Ver o dia no mapa</button>${d.s.length > 1 ? `<button class="btn" data-nv="${d.n}">Navegar</button>` : ""}${ruasDoDia(d).map(k => `<button class="btn alt rrb" data-rr="${k}">Rua a rua: ${esc(G.RUAS[k].n)}</button>`).join("")}</div>
      </div></article>`;
    }).join("") + `</div>`;
  document.querySelectorAll("#roteiro [data-vd]").forEach(b => b.onclick = () => { dia = +b.dataset.vd; cidade = G.DIAS.find(x => x.n === dia).c; ls.set("dia", dia); mostra("mapa"); desenhaDia(); enquadra(); });
  document.querySelectorAll("#roteiro [data-ev]").forEach(b => b.onclick = () => { mostra("eventos"); $("#v-eventos").scrollTop = 0; });
  document.querySelectorAll("#roteiro [data-rr]").forEach(b => b.onclick = () => abreRua(b.dataset.rr));
  document.querySelectorAll("#roteiro [data-nv]").forEach(b => b.onclick = () => { const n = +b.dataset.nv; window.navegar && window.navegar({ dia: n, cidade: G.DIAS.find(x => x.n === n).c }); });
  document.querySelectorAll("#roteiro .st").forEach(b => b.onclick = () => { dia = +b.dataset.d; cidade = BY[b.dataset.id].c; mostra("mapa"); desenhaDia(); abre(b.dataset.id); });
  document.querySelectorAll("#roteiro .tile").forEach(b => b.onclick = () => { mostra("guia"); guiaShow && guiaShow(+b.dataset.g); $("#v-guia").scrollTop = 0; });
}

/* ---------- guia ---------- */
let guiaShow = null;
function renderGuia() {
  const PA = G.PAIS;
  $("#guia").innerHTML = `${cabPg("Guia")}<p class="lead">O país e as quatro cidades da viagem.</p>
  <div class="seg" id="gseg">${["Canadá", ...Object.values(G.CIDADES).map(c => c.nome), "Museus"].map((t, i) => `<button class="chip" data-g="${i}" aria-pressed="${i === 0}">${t}</button>`).join("")}</div><div id="gbody"></div>`;
  const keys = Object.keys(G.CIDADES);
  const show = i => {
    document.querySelectorAll("#gseg .chip").forEach(b => b.setAttribute("aria-pressed", +b.dataset.g === i));
    let h = "";
    if (i === 0) {
      h = `<h2>Resumo</h2>` + PA.resumo.map(([t, x]) => `<div class="card"><b>${esc(t)}</b><p>${esc(x)}</p></div>`).join("") +
        `<h2>Entrada no país</h2><div class="card"><p>${esc(PA.entrada)}</p></div>` +
        `<h2>História em linhas</h2><div class="tempo">` + PA.historia.map(([t, x]) => `<div class="it"><span class="ano${/^\d/.test(t) ? "" : " txt"}">${esc(t)}</span><span class="pt"></span><p>${esc(x)}</p></div>`).join("") + `</div>` +
        `<h2>Curiosidades</h2><ul class="list">` + PA.curiosidades.map(x => `<li>${esc(x)}</li>`).join("") + `</ul>`;
    } else if (i <= keys.length) {
      const k = keys[i - 1], c = G.CIDADES[k], cl = G.CLIMA[k];
      h = `<header class="cid-hero ig-foto">${FOTO_IG[k] ? imgIG(k) : ""}<p class="rotulo">${String(i).padStart(2, "0")} · ${esc(PROV[k] || "")} · ${esc(c.datas)}</p><h2>${esc(c.nome)}</h2><div class="fatos"><span>${diasDaCidade(k).length} dias</span><span>Março ~${cl[0]}° / ${cl[1]}°</span></div></header>
      <p class="cid-resumo">${esc(c.resumo)}</p>
      <div class="card"><b>Março, em média</b><p>Máxima por volta de ${cl[0]} °C e mínima por volta de ${cl[1]} °C. Neve ainda é comum.</p></div>
      <h3>Bairros</h3><ul class="list">${c.bairros.map(([a, b]) => `<li><b>${esc(a)}</b><br>${esc(b)}</li>`).join("")}</ul>
      <h3>Dicas</h3><ul class="list">${c.dicas.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      ${Object.keys(G.RUAS || {}).filter(r => G.RUAS[r].c === k).map(r => `<h3>Rua a rua · ${esc(G.RUAS[r].n)}</h3><p class="note">${diasDaCidade(k).filter(d => ruasDoDia(d, k).includes(r)).map(d => "Dia " + d.n).join(", ") || ""}. Toque para abrir em tela cheia e ampliar.</p><button class="plthumb" data-rr="${r}"><span class="svgbox" data-svg="${esc(G.RUAS[r].svg)}"></span></button>`).join("")}
      <h3>Lugares</h3><ul class="list">${P.filter(p => p.c === k).map(p => `<li><button class="st" data-id="${p.id}">${esc(p.n)}</button> <span class="note">${esc(p.p || KIND[p.k])}</span></li>`).join("")}</ul>`;
    } else {
      h = `<p class="lead">Plantas ilustradas: toque para abrir em tela cheia e ampliar.</p>` + Object.entries(G.PLANTAS).map(([k, pl]) => `<button class="plthumb" data-k="${k}"><span class="svgbox" data-svg="${esc(pl.svg)}"></span></button>`).join("");
    }
    $("#gbody").innerHTML = h;
    document.querySelectorAll("#gbody .svgbox").forEach(async el => { el.innerHTML = await svgPlanta(el.dataset.svg); });
    document.querySelectorAll("#gbody .plthumb").forEach(b => b.onclick = () => b.dataset.rr ? abreRua(b.dataset.rr) : abrePlanta(b.dataset.k));
    document.querySelectorAll("#gbody .st").forEach(b => b.onclick = () => { mostra("mapa"); abre(b.dataset.id); });
  };
  document.querySelectorAll("#gseg .chip").forEach(b => b.onclick = () => show(+b.dataset.g));
  guiaShow = show;
  show(0);
}

/* ---------- transporte ---------- */
function renderTransp() {
  const pv = PRIV && PRIV.voos;
  $("#transp").innerHTML = `${cabPg("Transporte")}<p class="lead">Aeroportos, estações e hospedagens: como ir, quanto tempo e quanto custa.</p>
  ${pv ? `<h2>Voos</h2><div class="card">${pv.map(v => `<p>${esc(v)}</p>`).join("")}</div>` : ""}
  <h2>Trens VIA Rail</h2><div class="card">${G.TRENS.map(t => `<p><b>${esc(t[0])} · ${esc(t[1])}</b><br>${esc(t[2])}</p>`).join("")}<p class="note">Cheguem 30 min antes; o embarque fecha alguns minutos antes da partida.</p></div>` +
  Object.entries(G.CIDADES).map(([k, c]) => `<h2>${esc(c.nome)}</h2>` + G.TRANSPORTE.filter(t => t.c === k).map(t =>
    `<div class="card"><b>${esc(t.t)}</b>${t.o.map(([a, b, p]) => `<h3>${esc(a)}</h3><p>${esc(b)}</p><p class="note">${esc(p)}</p>`).join("")}</div>`).join("")).join("") +
  `<p class="note">Preços conferidos em dezembro de 2026 nos sites oficiais e podem mudar.</p>`;
}

/* ---------- shopping ---------- */
function renderCompras() {
  const C = G.COMPRAS; if (!C) return;
  $("#compras").innerHTML = `${cabPg("Shopping")}<p class="lead">Onde comprar em cada cidade, com horários e como chegar. Nada disso é obrigatório: encaixe quando der.</p>` +
    `<div class="card">${C.geral.map(([t, x]) => `<p><b>${esc(t)}</b><br>${esc(x)}</p>`).join("")}</div>` +
    Object.entries(G.CIDADES).map(([k, c]) => (C.cidades[k] || []).length ? `<h2>${esc(c.nome)}</h2>` + C.cidades[k].map(it =>
      `<div class="card"><p class="note">${esc(it.tipo)}</p><b>${esc(it.n)}</b><p>${esc(it.ver)}</p>` +
      (it.hr ? `<h3>Horário</h3><p>${esc(it.hr)}</p>` : "") + (it.como ? `<h3>Como chegar</h3><p>${esc(it.como)}</p>` : "") +
      (it.dica ? `<h3>Dica</h3><p>${esc(it.dica)}</p>` : "") +
      (it.id && BY[it.id] ? `<div class="acts"><button class="btn alt" data-cid="${it.id}">Ver no mapa</button></div>` : "") + `</div>`).join("") : "").join("") +
    `<p class="note">Horários conferidos em dezembro de 2026 nos sites dos shoppings e lojas; podem mudar em março.</p>`;
  document.querySelectorAll("#compras [data-cid]").forEach(b => b.onclick = () => { mostra("mapa"); abre(b.dataset.cid); });
}

/* ---------- eventos ---------- */
const mapsQ = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
function eventosDoDia(n) { return ((G.EVENTOS || {}).itens || []).filter(e => e.dia === n && !e.conf); }
function renderEventos() {
  const E = G.EVENTOS; if (!E) return;
  const card = e => `<div class="card ev" id="ev-${e.dia}-${encodeURIComponent(e.t).slice(0, 12)}"><p class="note">${esc(e.tipo)}${e.conf ? " · a confirmar" : ""}</p><b>${esc(e.t)}</b>
    <p class="evq"><span>${esc(e.hr)}</span> · ${esc(e.onde)}</p><p>${esc(e.ver)}</p>` +
    (e.como ? `<h3>Como chegar</h3><p>${esc(e.como)}</p>` : "") + (e.dica ? `<h3>Dica</h3><p>${esc(e.dica)}</p>` : "") +
    `<div class="acts">${e.id && BY[e.id] ? `<button class="btn alt" data-cid="${e.id}">Ver no mapa</button>` : `<a class="btn alt" href="${esc(mapsQ(e.q || e.onde))}" target="_blank" rel="noopener">Abrir no Google Maps</a>`}${e.link ? `<a class="btn alt" href="${esc(e.link)}" target="_blank" rel="noopener">Site oficial</a>` : ""}</div></div>`;
  let h = `${cabPg("Eventos")}<p class="lead">Jogos de hóquei, programas grátis e o que acontece em cada cidade nos dias em que vocês estão lá. Nada é obrigatório.</p>
    <div class="card">${E.geral.map(([t, x]) => `<p><b>${esc(t)}</b><br>${esc(x)}</p>`).join("")}</div>`;
  Object.entries(G.CIDADES).forEach(([k, c]) => {
    const its = E.itens.filter(e => e.c === k).sort((a, b) => a.dia - b.dia);
    h += `<h2>${esc(c.nome)} <small class="note">${esc(c.datas)}</small></h2>`;
    let ult = 0;
    its.forEach(e => { if (e.dia !== ult) { const d = G.DIAS.find(x => x.n === e.dia); h += `<p class="evdia">Dia ${e.dia} · ${esc(d ? d.lbl : "")}</p>`; ult = e.dia; } h += card(e); });
    (E.sempre[k] || []).forEach(([t, x, id]) => { h += `<div class="card"><p class="note">Todos os dias</p><b>${esc(t)}</b><p>${esc(x)}</p>${id && BY[id] ? `<div class="acts"><button class="btn alt" data-cid="${id}">Ver no mapa</button></div>` : ""}</div>`; });
  });
  h += `<h2>Fica de fora</h2><ul class="list">${E.fora.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="note">Datas e horários pesquisados em dezembro de 2026 nos sites das ligas, dos times e dos organizadores. Os marcados «a confirmar» ainda não têm data oficial para 2027.</p>`;
  $("#eventos").innerHTML = h;
  document.querySelectorAll("#eventos [data-cid]").forEach(b => b.onclick = () => { mostra("mapa"); abre(b.dataset.cid); });
}

/* ---------- tempo + offline ---------- */
function icone(c, s = 40) {
  const sol = '<circle cx="24" cy="24" r="9" fill="#f5b400"/><g stroke="#f5b400" stroke-width="3" stroke-linecap="round"><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2"/></g>';
  const solp = '<circle cx="17" cy="17" r="7" fill="#f5b400"/><g stroke="#f5b400" stroke-width="2.5" stroke-linecap="round"><path d="M17 3v4M3 17h4M7 7l2.8 2.8M27 7l-2.8 2.8"/></g>';
  const nuv = (y = 0, cor = "#9aa3ad") => `<path transform="translate(0 ${y})" d="M14 36h22a8 8 0 0 0 0-16 11 11 0 0 0-21-2 8 8 0 0 0-1 18z" fill="${cor}"/>`;
  const gotas = '<g stroke="#2f7fd6" stroke-width="2.6" stroke-linecap="round"><path d="M17 39l-2 5M25 39l-2 5M33 39l-2 5"/></g>';
  const neve = '<g fill="#5aa9e6"><circle cx="16" cy="42" r="2.4"/><circle cx="24" cy="45" r="2.4"/><circle cx="32" cy="42" r="2.4"/></g>';
  const raio = '<path d="M25 33l-5 8h5l-3 7 8-10h-5l3-5z" fill="#f5b400"/>';
  const nev = '<g stroke="#9aa3ad" stroke-width="3" stroke-linecap="round"><path d="M8 18h32M12 26h28M8 34h30"/></g>';
  let g;
  if (c === 0) g = sol;
  else if (c <= 2) g = solp + nuv(4, "#b8c0c8");
  else if (c === 3) g = nuv(0);
  else if (c <= 48) g = nev;
  else if (c <= 67 || (c >= 80 && c <= 82)) g = nuv(-4) + gotas;
  else if (c <= 77 || c === 85 || c === 86) g = nuv(-4, "#a9b4bf") + neve;
  else g = nuv(-6, "#7d8792") + raio;
  return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">${g}</svg>`;
}
const WMO = c => c === 0 ? "céu limpo" : c <= 2 ? "poucas nuvens" : c === 3 ? "nublado" : c <= 48 ? "neblina" : c <= 57 ? "garoa" : c <= 67 ? "chuva" : c <= 77 ? "neve" : c <= 82 ? "pancadas" : c <= 86 ? "neve forte" : "tempestade";
async function atualizaTempo() {
  const d = await WX.buscar(G.CIDADES);
  if (d) ls.set("tempo2", { t: Date.now(), d });
  return !!d;
}
function estadias() {
  const o = {};
  Object.keys(G.CIDADES).forEach(k => { const ds = G.DIAS.filter(d => d.c === k).map(d => d.dt).sort(); if (ds.length) o[k] = `${+ds[0].slice(8)} a ${+ds[ds.length - 1].slice(8)}/mar`; });
  return o;
}
function renderTempo() {
  const hj = new Date(), md = String(hj.getMonth() + 1).padStart(2, "0") + "-" + String(hj.getDate()).padStart(2, "0");
  const dHoje = hj.getFullYear() === 2027 ? G.DIAS.find(d => d.dt.slice(5) === md) : null;
  WX.render($("#tempo"), ls.get("tempo2", null), { cidades: G.CIDADES, clima: G.CLIMA, estadia: estadias(), botoes: btMenu() + btConf() + btTema(),
    inicial: dHoje ? Object.keys(G.CIDADES).indexOf(dHoje.c) : null });
}

/* ---------- configurações ---------- */
function renderConf() {
  const ok = ls.get("offline3", null);
  $("#conf").innerHTML = `${cabPg("Configurações")}
    <h2>Usar sem internet</h2><div class="card"><p>${ok ? "Último download completo: " + new Date(ok.t).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + " (" + ok.n + " arquivos)." : "Ainda não baixado. Com Wi-Fi, toque no botão: guarda o mapa das 4 cidades e dos passeios, as fotos, as rotas e a previsão."}</p>
    <div class="bar"><i id="pbar"></i></div><p class="note" id="pmsg"></p>
    <button class="btn" id="baixar">${ok ? "Atualizar dados offline" : "Baixar para offline"}</button></div>
    <h2>Dados pessoais da viagem</h2><div class="card"><p>${PRIV ? "Guardados neste aparelho (endereços das hospedagens, códigos de reserva, carros e voos)." : "Ainda não carregados neste aparelho."}</p>
    <p class="note">Copie o link pessoal (o que termina em #dados=…) e cole aqui.</p>
    <input id="linkdados" type="url" inputmode="url" autocomplete="off" placeholder="Cole aqui o link pessoal" style="width:100%;box-sizing:border-box;min-height:44px;margin:4px 0 10px;padding:0 12px;border:1.5px solid var(--line);border-radius:12px;font:inherit;background:transparent;color:inherit">
    <button class="btn" id="colardados">${PRIV ? "Substituir dados" : "Guardar dados"}</button><p class="note" id="dmsg"></p></div>
    <h2>Aparência</h2><div class="card"><p>Modo ${tema === "noite" ? "noturno" : "dia"} ligado.</p><button class="btn alt" type="button" id="conftema">${tema === "noite" ? "Usar modo dia" : "Usar modo noturno"}</button></div>
    <h2>Instalar no iPhone</h2><div class="card"><p>No Safari, abra <b>lcsilvasm-create.github.io/canada-2027</b>, toque em ••• › Compartilhar › Adicionar à Tela de Início, com <b>Abrir como App Web</b> ligado.</p><p class="note">Versão nova do app: abra com internet, feche e abra de novo.</p></div>
    <h2>Créditos</h2><p class="note">Previsão: Open-Meteo. Mapa: OpenFreeMap e OpenStreetMap. Rotas: OSRM (routing.openstreetmap.de). Fotos: Wikimedia Commons (autor e licença em "Créditos das fotos", abaixo). Linhas e paradas: OpenStreetMap; confira horários no app da empresa local.</p>` + creditosFotos();
  $("#baixar").onclick = baixarTudo;
  $("#conftema").onclick = () => { trocaTema(); renderConf(); };
  $("#colardados").onclick = () => {
    if (importarPrivado($("#linkdados").value.trim())) { $("#dmsg").textContent = "Guardado. Recarregando…"; setTimeout(() => location.reload(), 700); }
    else $("#dmsg").textContent = "Esse texto não parece o link pessoal. Ele termina com #dados= seguido de letras e números.";
  };
}

/* ---------- download offline ---------- */
const AREAS = [
  [-80.0, 43.2, -70.7, 47.2, 5, 9],
  [-79.66, 43.58, -79.30, 43.72, 10, 14], [-79.86, 43.57, -79.80, 43.61, 12, 14],
  [-75.73, 45.40, -75.63, 45.45, 10, 14],
  [-71.50, 46.76, -70.90, 47.06, 10, 13], [-71.25, 46.79, -71.19, 46.83, 14, 14], [-71.17, 46.87, -71.13, 46.90, 14, 14], [-70.95, 47.01, -70.91, 47.04, 14, 14], [-71.48, 46.93, -71.44, 46.96, 14, 14],
  [-73.76, 45.44, -73.53, 45.57, 10, 14], [-74.31, 45.43, -74.26, 45.47, 11, 14]
];
const lon2x = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z);
const lat2y = (lat, z) => { const r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };
async function baixarTudo() {
  if (!navigator.onLine) { $("#pmsg").textContent = "Sem internet agora. Tente com Wi-Fi."; return; }
  const btn = $("#baixar"); btn.disabled = true;
  const msg = t => { const e = $("#pmsg"); if (e) e.textContent = t; };
  const bar = f => { const e = $("#pbar"); if (e) e.style.width = Math.round(f * 100) + "%"; };
  try {
    if (navigator.storage && navigator.storage.persist) { try { await navigator.storage.persist(); } catch (e) {} }
    msg("Preparando o mapa…");
    const tj = await (await fetch(TILEJSON)).json();
    const cache = await caches.open("mapa-v1");
    await cache.put(TILEJSON, new Response(JSON.stringify(tj), { headers: { "Content-Type": "application/json" } }));
    const tpl = tj.tiles[0], maxz = tj.maxzoom || 14;
    const urls = new Set();
    for (const [w, s, e, n, z0, z1] of AREAS) for (let z = z0; z <= Math.min(z1, maxz); z++)
      for (let x = lon2x(w, z); x <= lon2x(e, z); x++) for (let y = lat2y(n, z); y <= lat2y(s, z); y++)
        urls.add(tpl.replace("{z}", z).replace("{x}", x).replace("{y}", y));
    for (const f of FONTS) for (const r of ["0-255", "256-511", "8192-8447"]) urls.add(GLYPHS.replace("{fontstack}", encodeURIComponent(f)).replace("{range}", r));
    const lista = [...urls];
    let feitos = 0, falhas = 0;
    const total = lista.length + listaFotos().length + G.DIAS.length * 2 + 1;
    const passo = () => { feitos++; bar(feitos / total); };
    async function pega(u) {
      try {
        if (await cache.match(u)) return passo();
        const r = await fetch(u); if (r.ok) await cache.put(u, r); else falhas++;
      } catch (e) { falhas++; }
      passo();
    }
    msg(`Baixando ${lista.length} pedaços de mapa…`);
    let i = 0;
    await Promise.all(Array.from({ length: 8 }, async () => { while (i < lista.length) await pega(lista[i++]); }));
    msg("Guardando as fotos dos lugares…");
    await guardaFotos(passo);
    msg("Calculando as rotas dos dias…");
    for (const d of G.DIAS) for (const c of [d.c, d.c2]) { if (c) { await calculaRota(d.n, c); } passo(); }
    msg("Atualizando a previsão do tempo…");
    await atualizaTempo(); passo();
    ls.set("offline3", { t: Date.now(), n: feitos });
    let est = "";
    try { const q = await navigator.storage.estimate(); est = ` Ocupa cerca de ${Math.round(q.usage / 1048576)} MB.`; } catch (e) {}
    bar(1); msg(`Pronto.${falhas ? " " + falhas + " itens falharam; toque de novo mais tarde para completar." : ""}${est}`);
    desenhaDia();
  } catch (e) { msg("O download parou: " + e.message + ". Tente de novo com Wi-Fi."); }
  btn.disabled = false;
}

/* ---------- fotos guardadas no aparelho ---------- */
const listaFotos = () => [...Object.values(window.FOTOS || {}).flat().map(x => x.f), ...Object.values(FOTO_IG).map(x => x[0])];
async function guardaFotos(passo) {
  if (!("caches" in window)) return 0;
  const c = await caches.open("fotos-v3"), fs = listaFotos();
  let i = 0, novas = 0;
  const base = new URL(".", location.href).href;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < fs.length) {
      const u = base + fs[i++];
      try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) { await c.put(u, r); novas++; } } } catch (e) {}
      if (passo) passo();
    }
  }));
  return novas;
}

/* ---------- partida ---------- */
renderRoteiro(); renderGuia(); renderTransp(); renderCompras(); renderEventos(); renderTopo();
/* abertura: aparece ao abrir o app; "Comece a viajar" leva sempre ao roteiro, a página inicial */
(() => {
  const ab = $("#abertura"); if (!ab) return;
  let ja = false; try { ja = sessionStorage.getItem("abriu") === "1"; } catch (e) {}
  mostra("roteiro");
  if (ja) { ab.hidden = true; return; }
  $("#comecar").onclick = () => { if (MOVE) { ab.classList.add("f-sai-ab"); folhaPassa(); setTimeout(() => { ab.hidden = true; ab.classList.remove("f-sai-ab"); }, 1850); } else ab.hidden = true; try { sessionStorage.setItem("abriu", "1"); } catch (e) {} mostra("roteiro"); };
})();
/* o que o modo Navegar (nav.js) usa daqui */
window.__cb = { G, P, BY, esc, ls, PAL, stopsDoDia, numera, fmtKm, fmtMin, TILEJSON, GLYPHS, get tema() { return tema; }, get C() { return C; }, get dia() { return dia; }, get cidade() { return cidade; } };
if (!map) $("#v-mapa").insertAdjacentHTML("beforeend", `<p class="card" style="position:absolute;left:16px;right:16px;top:45%">O mapa não carregou. Abra uma vez com internet e use "Baixar para offline" em Configurações.</p>`);
const w = ls.get("tempo2", null);
if (navigator.onLine && (!w || Date.now() - w.t > 3 * 3600e3)) atualizaTempo();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(e => console.log("sw", e));
if (navigator.onLine) setTimeout(() => guardaFotos().catch(() => {}), 4000);
$("#btn-transp").onclick = () => { verTransp = !verTransp; ls.set("verTransp", verTransp); aplicaVisTransp(); if (popup) popup.remove(); };
}
