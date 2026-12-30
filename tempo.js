/* Tempo no estilo dos apps de clima do iPhone: uma página por cidade, fundo animado
   conforme o céu (sol, nuvens, chuva, neve, estrelas), horas, 7 dias e quadros de detalhe.
   Dados: Open-Meteo (gratuito, sem chave). */
(() => {
const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hm = iso => { const [h, m] = iso.slice(11, 16).split(":"); return `${+h}h${m}`; };
const hh = iso => `${+iso.slice(11, 13)}h`;
const r0 = v => Math.round(v) === 0 ? 0 : Math.round(v); // evita "-0°"

async function buscar(cidades) {
  const ks = Object.keys(cidades);
  const lat = ks.map(k => cidades[k].centro[1]).join(","), lon = ks.map(k => cidades[k].centro[0]).join(",");
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day,relative_humidity_2m` +
    `&hourly=temperature_2m,weather_code,is_day,precipitation_probability` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,precipitation_probability_max,sunrise,sunset,wind_speed_10m_max` +
    `&timezone=America%2FToronto&forecast_days=7`;
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    let j = await r.json(); if (!Array.isArray(j)) j = [j];
    return Object.fromEntries(ks.map((k, i) => [k, j[i]]));
  } catch (e) { return null; }
}

/* ---- céu ---- */
function cena(c, dia) {
  const t = c <= 1 ? "limpo" : c === 2 ? "parcial" : c === 3 ? "nublado" : c <= 48 ? "nevoa"
    : (c <= 67 || (c >= 80 && c <= 82)) ? "chuva" : (c <= 77 || c === 85 || c === 86) ? "neve" : "tempestade";
  return t + (dia ? "-d" : "-n");
}
const TXT = c => c === 0 ? "Céu limpo" : c === 1 ? "Quase limpo" : c === 2 ? "Parcialmente nublado" : c === 3 ? "Nublado" : c <= 48 ? "Neblina"
  : c <= 57 ? "Garoa" : c <= 67 ? "Chuva" : c <= 77 ? "Neve" : c <= 82 ? "Pancadas de chuva" : c <= 86 ? "Neve forte" : "Tempestade";
const rnd = (a, b) => a + Math.random() * (b - a);
function fx(sc) {
  const [t, p] = sc.split("-"), noite = p === "n";
  let h = "";
  const nuvens = (n, op) => { for (let i = 0; i < n; i++) h += `<i class="nv" style="top:${rnd(-4, 38).toFixed(0)}%;--o:${(op * rnd(.7, 1.1)).toFixed(2)};--s:${rnd(.8, 1.5).toFixed(2)};animation-duration:${rnd(70, 140).toFixed(0)}s;animation-delay:-${rnd(0, 140).toFixed(0)}s"></i>`; };
  if (t === "limpo" || t === "parcial") {
    if (noite) { for (let i = 0; i < 46; i++) h += `<i class="es" style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(0, 55).toFixed(1)}%;--z:${rnd(1, 2.6).toFixed(1)}px;animation-delay:-${rnd(0, 5).toFixed(1)}s;animation-duration:${rnd(3, 6).toFixed(1)}s"></i>`; h += `<i class="lua"></i>`; }
    else h += `<i class="sol"></i><i class="raios"></i>`;
    if (t === "parcial") nuvens(2, noite ? .18 : .55);
  }
  if (t === "nublado") nuvens(5, noite ? .2 : .5);
  if (t === "nevoa") for (let i = 0; i < 4; i++) h += `<i class="nb" style="top:${15 + i * 18}%;animation-duration:${rnd(30, 55).toFixed(0)}s;animation-delay:-${rnd(0, 50).toFixed(0)}s"></i>`;
  if (t === "chuva" || t === "tempestade") {
    nuvens(3, noite ? .22 : .4);
    for (let i = 0; i < 70; i++) h += `<i class="gt" style="left:${rnd(-5, 105).toFixed(1)}%;animation-duration:${rnd(.55, .9).toFixed(2)}s;animation-delay:-${rnd(0, 2).toFixed(2)}s;--a:${rnd(.25, .6).toFixed(2)}"></i>`;
    if (t === "tempestade") h += `<i class="flash"></i>`;
  }
  if (t === "neve") {
    nuvens(3, noite ? .2 : .45);
    for (let i = 0; i < 60; i++) { const z = rnd(2, 6.5); h += `<i class="fl" style="left:${rnd(-5, 100).toFixed(1)}%;--z:${z.toFixed(1)}px;--x:${rnd(-40, 40).toFixed(0)}px;--a:${(z / 7 + .25).toFixed(2)};animation-duration:${rnd(7, 15).toFixed(1)}s;animation-delay:-${rnd(0, 15).toFixed(1)}s"></i>`; }
  }
  return `<div class="wx-fx" aria-hidden="true">${h}</div>`;
}

/* ---- ícones coloridos ---- */
function icone(c, dia = 1, s = 28) {
  const sol = '<circle cx="24" cy="24" r="9" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="3" stroke-linecap="round"><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2"/></g>';
  const lua = '<path d="M30 8a16 16 0 1 0 10 26A13 13 0 0 1 30 8z" fill="#f1f3f7"/>';
  const solp = '<circle cx="17" cy="17" r="7" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="2.5" stroke-linecap="round"><path d="M17 3v4M3 17h4M7 7l2.8 2.8M27 7l-2.8 2.8"/></g>';
  const luap = '<path d="M20 5a10 10 0 1 0 7 17A8.5 8.5 0 0 1 20 5z" fill="#f1f3f7"/>';
  const nuv = (y = 0) => `<path transform="translate(0 ${y})" d="M14 36h22a8 8 0 0 0 0-16 11 11 0 0 0-21-2 8 8 0 0 0-1 18z" fill="#fff"/>`;
  const gotas = '<g stroke="#5ec8ff" stroke-width="2.6" stroke-linecap="round"><path d="M17 39l-2 5M25 39l-2 5M33 39l-2 5"/></g>';
  const neve = '<g fill="#fff"><circle cx="16" cy="42" r="2.4"/><circle cx="24" cy="45.5" r="2.4"/><circle cx="32" cy="42" r="2.4"/></g>';
  const raio = '<path d="M25 33l-5 8h5l-3 7 8-10h-5l3-5z" fill="#ffd23f"/>';
  const nev = '<g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M8 18h32M12 26h28M8 34h30"/></g>';
  let g;
  if (c <= 1) g = dia ? sol : lua;
  else if (c === 2) g = (dia ? solp : luap) + nuv(4);
  else if (c === 3) g = nuv(0);
  else if (c <= 48) g = nev;
  else if (c <= 67 || (c >= 80 && c <= 82)) g = nuv(-4) + gotas;
  else if (c <= 77 || c === 85 || c === 86) g = nuv(-4) + neve;
  else g = nuv(-6) + raio;
  return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">${g}</svg>`;
}

/* cor da barra de temperatura, de -25 °C (anil) a 30 °C (laranja) */
const ESCALA = [[-25, [94, 92, 230]], [-12, [64, 140, 240]], [-2, [80, 200, 235]], [8, [110, 215, 150]], [18, [250, 210, 70]], [30, [245, 140, 60]]];
function cor(t) {
  if (t <= ESCALA[0][0]) return `rgb(${ESCALA[0][1]})`;
  for (let i = 1; i < ESCALA.length; i++) if (t <= ESCALA[i][0]) {
    const [t0, a] = ESCALA[i - 1], [t1, b] = ESCALA[i], f = (t - t0) / (t1 - t0);
    return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f))})`;
  }
  return `rgb(${ESCALA[ESCALA.length - 1][1]})`;
}

function pagina(k, c, x, ctx) {
  const cl = ctx.clima[k] || ["–", "–"];
  const viagem = ctx.estadia[k] ? `<p class="wx-via">Vocês aqui: ${esc(ctx.estadia[k])}</p>` : "";
  if (!x || !x.current) {
    const sc = "nublado-d";
    return `<article class="wx-pg sc-${sc}" data-sc="${sc}">${fx(sc)}<header class="wx-hd"><p class="wx-loc">${esc(c.nome)}</p>${viagem}<p class="wx-t">–</p><p class="wx-c">Sem previsão guardada</p></header>
      <section class="wx-card"><p class="wx-sum">Abra o app com internet para carregar a previsão. Média de março: máx. ${cl[0]}°, mín. ${cl[1]}°.</p></section></article>`;
  }
  const cur = x.current, d = x.daily, hr = x.hourly;
  const sc = cena(cur.weather_code, cur.is_day);
  // horas: da hora atual até 24 h depois, com nascer e pôr do sol no meio
  let i0 = hr.time.findIndex(t => t.slice(0, 13) === cur.time.slice(0, 13)); if (i0 < 0) i0 = 0;
  const fim = hr.time[Math.min(i0 + 24, hr.time.length - 1)];
  const eventos = [];
  d.sunrise.forEach(t => { if (t > cur.time && t < fim) eventos.push({ t, sol: 1 }); });
  d.sunset.forEach(t => { if (t > cur.time && t < fim) eventos.push({ t, sol: 0 }); });
  let horas = "", primeira = null;
  for (let i = i0; i < Math.min(i0 + 25, hr.time.length); i++) {
    const t = hr.time[i], pp = hr.precipitation_probability ? hr.precipitation_probability[i] : null, wc = hr.weather_code[i];
    if (primeira == null && i > i0 && wc >= 51 && (pp == null || pp >= 40)) primeira = { t, wc };
    horas += `<div class="wx-h"><span>${i === i0 ? "Agora" : hh(t)}</span>${icone(wc, hr.is_day[i])}${pp != null && pp >= 20 ? `<em>${pp}%</em>` : "<em></em>"}<b>${r0(i === i0 ? cur.temperature_2m : hr.temperature_2m[i])}°</b></div>`;
    eventos.filter(e => e.t.slice(0, 13) === t.slice(0, 13) && i !== i0).forEach(e => {
      horas += `<div class="wx-h ev"><span>${hm(e.t)}</span>${icone(e.sol ? 0 : 1, e.sol, 28)}<em></em><b>${e.sol ? "Nascer" : "Pôr do sol"}</b></div>`;
    });
  }
  const resumo = primeira ? `${/7[1-7]|8[56]/.test(String(primeira.wc)) ? "Neve" : "Chuva"} prevista por volta das ${hh(primeira.t)}. Vento de até ${Math.round(d.wind_speed_10m_max[0])} km/h hoje.`
    : `Sem chuva nem neve nas próximas horas. Vento de até ${Math.round(d.wind_speed_10m_max[0])} km/h hoje.`;
  // 7 dias com barra de temperatura
  const mn = Math.min(...d.temperature_2m_min), mx = Math.max(...d.temperature_2m_max), amp = Math.max(1, mx - mn);
  const dias = d.time.map((t, i) => {
    const dt = new Date(t + "T12:00"), lo = d.temperature_2m_min[i], hi = d.temperature_2m_max[i];
    const l = (lo - mn) / amp * 100, w = Math.max(6, (hi - lo) / amp * 100);
    const pp = d.precipitation_probability_max ? d.precipitation_probability_max[i] : null;
    const ponto = i === 0 ? `<i class="pt" style="left:${Math.min(100, Math.max(0, (cur.temperature_2m - mn) / amp * 100)).toFixed(1)}%"></i>` : "";
    return `<div class="wx-d"><span class="dn">${i === 0 ? "Hoje" : DIAS_CURTOS[dt.getDay()]}</span><span class="di">${icone(d.weather_code[i], 1, 26)}${pp != null && pp >= 20 ? `<em>${pp}%</em>` : ""}</span>
      <span class="lo">${r0(lo)}°</span><span class="br"><i style="left:${l.toFixed(1)}%;width:${w.toFixed(1)}%;background:linear-gradient(90deg,${cor(lo)},${cor(hi)})"></i>${ponto}</span><span class="hi">${r0(hi)}°</span></div>`;
  }).join("");
  const sens = cur.apparent_temperature, difs = cur.temperature_2m - sens;
  const neveH = d.snowfall_sum[0], neveA = d.snowfall_sum[1];
  const fmtCm = v => v > 0 ? String(Math.round(v * 10) / 10).replace(".", ",") + " cm" : "0 cm";
  const tile = (ic, tit, val, sub) => `<div class="wx-tl"><p class="wx-ch">${ic}${tit}</p><p class="v">${val}</p><p class="s">${sub}</p></div>`;
  const IC = {
    term: '<svg viewBox="0 0 24 24"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/></svg>',
    vento: '<svg viewBox="0 0 24 24"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/></svg>',
    neve: '<svg viewBox="0 0 24 24"><path d="M12 2v20M4.9 7l14.2 10M4.9 17L19.1 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>',
    sol: '<svg viewBox="0 0 24 24"><path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M5.6 10.6l2 2M18.4 10.6l-2 2"/></svg>',
    gota: '<svg viewBox="0 0 24 24"><path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    rel: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };
  return `<article class="wx-pg sc-${sc}" data-sc="${sc}" data-k="${k}">${fx(sc)}
    <header class="wx-hd"><p class="wx-loc">${esc(c.nome)}</p>${viagem}<p class="wx-t">${r0(cur.temperature_2m)}°</p><p class="wx-c">${TXT(cur.weather_code)}</p><p class="wx-hl">Máx.: ${r0(d.temperature_2m_max[0])}°&ensp;Mín.: ${r0(d.temperature_2m_min[0])}°</p></header>
    <section class="wx-card"><p class="wx-sum">${resumo}</p><div class="wx-hrs">${horas}</div></section>
    <section class="wx-card"><p class="wx-ch">${IC.cal}Previsão para 7 dias</p>${dias}</section>
    <div class="wx-grid">
      ${tile(IC.term, "Sensação", `${r0(sens)}°`, difs >= 2 ? "O vento faz parecer mais frio do que é." : "Parecida com a temperatura real.")}
      ${tile(IC.vento, "Vento", `${Math.round(cur.wind_speed_10m)} <small>km/h</small>`, `Rajadas do dia: até ${Math.round(d.wind_speed_10m_max[0])} km/h.`)}
      ${tile(IC.neve, "Neve hoje", fmtCm(neveH), `Amanhã: ${fmtCm(neveA)}.`)}
      ${tile(IC.sol, "Nascer do sol", hm(d.sunrise[0]), `Pôr do sol: ${hm(d.sunset[0])}.`)}
      ${tile(IC.gota, "Umidade", `${Math.round(cur.relative_humidity_2m)}%`, `Chuva ou neve hoje: ${String(Math.round(d.precipitation_sum[0] * 10) / 10).replace(".", ",")} mm.`)}
      ${tile(IC.rel, "Média de março", `${cl[0]}° <small>/ ${cl[1]}°</small>`, "Máxima e mínima típicas na viagem.")}
    </div></article>`;
}

let obs = null;
function render(el, w, ctx) {
  const ks = Object.keys(ctx.cidades);
  const quando = w ? new Date(w.t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
  el.innerHTML = `<div class="wx-top">${ctx.botoes}</div>
    <div class="wx-pager" id="wxpager">${ks.map(k => pagina(k, ctx.cidades[k], w && w.d[k], ctx)).join("")}</div>
    <div class="wx-dots" id="wxdots">${ks.map((k, i) => `<button type="button" data-i="${i}" aria-label="${esc(ctx.cidades[k].nome)}"></button>`).join("")}</div>
    <p class="wx-foot">${w ? `Atualizado em ${quando}${navigator.onLine ? "" : " · sem internet, mostrando a última previsão"}. ` : ""}Previsão: Open-Meteo.</p>`;
  const pager = el.querySelector("#wxpager"), dots = [...el.querySelectorAll("#wxdots button")], pgs = [...pager.children];
  const vista = el.closest(".view");
  const marca = i => {
    dots.forEach((b, j) => b.setAttribute("aria-current", j === i));
    if (vista && pgs[i]) vista.style.background = getComputedStyle(pgs[i]).getPropertyValue("--g3").trim();
    try { sessionStorage.setItem("wxpg", i); } catch (e) {}
  };
  let tm = null;
  pager.onscroll = () => { clearTimeout(tm); tm = setTimeout(() => marca(Math.round(pager.scrollLeft / pager.clientWidth)), 60); };
  dots.forEach(b => b.onclick = () => pager.scrollTo({ left: +b.dataset.i * pager.clientWidth, behavior: "smooth" }));
  let ini = 0;
  try { const s = sessionStorage.getItem("wxpg"); if (s != null) ini = +s; else if (ctx.inicial != null) ini = ctx.inicial; } catch (e) { if (ctx.inicial != null) ini = ctx.inicial; }
  ini = Math.min(Math.max(0, ini), pgs.length - 1);
  requestAnimationFrame(() => { pager.scrollLeft = ini * pager.clientWidth; marca(ini); });
  // só anima a página que está na tela
  if (obs) obs.disconnect();
  if ("IntersectionObserver" in window) {
    obs = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("vis", e.isIntersecting)), { root: pager, threshold: .35 });
    pgs.forEach(p => obs.observe(p));
  } else pgs.forEach(p => p.classList.add("vis"));
}

window.WX = { buscar, render };
})();
