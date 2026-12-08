"use strict";
// ============================================================================
//  ENFANTS DES PATHOLOGIES : la page de chaque enfant (son décor + la fiche
//  complète de sa pathologie, lue dans l'appli MSP ou ortho du même site),
//  la collection, et leur arrivée à la garderie.
//  Rien n'est inventé : la fiche affichée EST celle de l'appli MSP / ortho
//  (avec ses liens vers les pages de tes cours), et la question que pose
//  l'enfant est un vrai QCM de cette pathologie.
//  À charger AVANT app.js (les fonctions utilisent ce que définit app.js).
// ============================================================================
const PKIDS = () => (window.ANIMALS_ART && ANIMALS_ART.PATHO_KIDS) || [];
const PAPP = { msp: { url: "../MSPARFAITJADE/", nom: "appli MSP", route: id => `#/msp/p/${encodeURIComponent(id)}` }, ortho: { url: "../OTRPARFAITJADE/", nom: "appli ortho", route: id => `#/ortho/p/${encodeURIComponent(id)}` } };
const pathoUrl = (k, embed) => PAPP[k.patho.app].url + "index.html" + (embed ? "?embed=1" : "") + PAPP[k.patho.app].route(k.patho.pid);
// ---------- quand gagne-t-on l'enfant ? ----------
// MSP : fiche classée « maîtrisée » (st:p ≥ 3) ; ortho : pathologie parfaitement sue (comme les jeux du parc)
const pathoWon = (k, M, P) => { const { app, pid } = k.patho; if (app === "msp") return (M["st:p:" + pid] || 0) >= 3;
  const c = (window.ORTHO_CADEAUX || []).find(x => x.id === pid); return c ? (c.q.length ? c.q.every(id => P["q:" + id] && P["q:" + id].r === 1) : P["s:p:" + pid] === 3) : P["s:p:" + pid] === 3; };
const pathoHow = k => k.patho.app === "msp" ? `classe la fiche « ${esc(k.patho.titre)} » comme <b>maîtrisée</b> dans ton appli MSP` : `réussis toutes les questions de « ${esc(k.patho.titre)} » dans ton appli ortho`;
// ---------- comment grandit-il ? (à la place des croquettes) ----------
// Chaque bonne réponse sur SA pathologie le fait grandir : les questions qu'il pose dans son décor,
// et les QCM de cette pathologie réussis dans l'appli MSP / ortho APRÈS son arrivée à la garderie.
// 6 âges (5 étapes pour grandir), comme les autres enfants ; seuils en bonnes réponses.
const PFED = [0, 2, 5, 9, 14, 20];
const PCROQ = new Set(["patho-msp-ns_periph", "patho-ortho-lomb-spondylolisthesis"]); // anciens mangeurs de croquettes
const PNOQ = new Set([]); // 08/12 : « Neuropathies périphériques » (MSP) et « Spondylolyse / spondylolisthésis » (ortho) ont maintenant leurs QCM : plus aucun enfant ne mange de croquettes
const isPatho = id => !!(ANIMAL_BY_ID[id] && ANIMAL_BY_ID[id].patho);
const pathoGrows = id => isPatho(id) && !PNOQ.has(id) && !(PET.care[id] || {}).noq; // grandit avec ses questions (pas de croquettes)
const pathoExtOk = (k, M, P) => { const { app, pid } = k.patho; let n = 0;
  if (app === "msp") { const pre = "msp:" + pid + ":"; for (const key in M) if (key.startsWith(pre) && M[key] && M[key].ok) n += M[key].ok; return n; }
  const c = (window.ORTHO_CADEAUX || []).find(x => x.id === pid); if (c) for (const id of c.q) { const r = P["q:" + id]; if (r && r.ok) n += r.ok; } return n; };
function pathoGrowSync(M, P, quiet) { // recalcule l'âge des enfants des pathologies ; renvoie ceux qui ont grandi
  if (!PKIDS().length || typeof PET === "undefined") return [];
  M = M || load("revanat-msp-v1", {}) || {}; P = P || load("revanat-ortho-v1", {}) || {}; const grew = []; let ch = false;
  for (const k of PKIDS()) { if (!PET.kids.includes(k.id) || !pathoGrows(k.id)) continue; const c = petCare(k.id), ext = pathoExtOk(k, M, P);
    if (c.pb === undefined) { c.pb = ext; c.pq = c.pq || 0; ch = true; } // réponses déjà données avant son arrivée : elles ne comptent pas
    if (PCROQ.has(k.id) && !c.qcm08) { c.pb = ext; c.pq = c.fedDays || 0; c.qcm08 = 1; ch = true; } // grandissait avec des croquettes : il garde son âge, puis grandit avec ses QCM
    const n = (c.pq || 0) + Math.max(0, ext - c.pb); if (n === (c.fedDays || 0)) continue;
    const st0 = kidStage(c.fedDays || 0, k.id); if (n > (c.fedDays || 0)) c.happiness = Math.min(100, (c.happiness || 0) + 5 * (n - (c.fedDays || 0)));
    c.fedDays = n; ch = true; if (kidStage(n, k.id) > st0) grew.push(k); }
  if (ch) save(K_PET, PET);
  if (grew.length && !quiet) setTimeout(() => toast(grew.length === 1 ? `🎉 <b>${esc(grew[0].name)} a grandi : ${esc(stageName(grew[0].id, stgOf(grew[0].id)))} !</b><br>Grâce à tes bonnes réponses sur « ${esc(grew[0].patho.titre)} ». <a href="#/patho/${grew[0].id}">Le voir</a>` : `🎉 <b>${grew.length} enfants des pathologies ont grandi</b> grâce à tes bonnes réponses ! <a href="#/patho">Les voir</a>`, "ok"), 900);
  return grew;
}
const pathoLeft = id => { const c = PET.care[id] || {}, st = stgOf(id); return st < PFED.length - 1 ? PFED[st + 1] - (c.fedDays || 0) : 0; };
function pathoKidsSync() {
  if (!PKIDS().length || typeof PET === "undefined") return [];
  const M = load("revanat-msp-v1", {}) || {}, P = load("revanat-ortho-v1", {}) || {}, got = [];
  for (const k of PKIDS()) { if (PET.kids.includes(k.id) || !pathoWon(k, M, P)) continue; PET.kids.push(k.id); const c = petCare(k.id); c.pb = pathoExtOk(k, M, P); c.pq = 0; PET.when[k.id] = Date.now(); got.push(k); }
  if (got.length) { save(K_PET, PET); setTimeout(() => toast(got.length === 1 ? `${got[0].patho.ico} <b>${esc(got[0].name)} arrive à la garderie !</b><br>Il représente « ${esc(got[0].patho.titre)} », que tu maîtrises dans ton ${PAPP[got[0].patho.app].nom}. <a href="#/patho/${got[0].id}">Voir son décor</a>` : `🎉 <b>${got.length} enfants des pathologies arrivent à la garderie !</b> <a href="#/patho">Les voir</a>`, "ok"), 5200); if (typeof render === "function" && /^#\/(garderie|patho)/.test(location.hash)) render(); }
  pathoGrowSync(M, P);
  return got;
}
// ---------- la collection ----------
const PF = { f: "all" };
const PFAM = [["all", "Toutes"], ["neuro", "🧠 Neuro"], ["respi", "🫁 Respi"], ["sport", "🦵 Sport / membres"], ["cabinet", "🦴 Rachis, hanche"], ["maison", "👵 Gériatrie"], ["jeux", "👶 Pédiatrie"]];
function viewPathoList() {
  const L = PKIDS(), own = L.filter(k => PET.kids.includes(k.id)).length, F = L.filter(k => PF.f === "all" || k.patho.decor === PF.f || PF.f === "msp" && k.patho.app === "msp" || PF.f === "ortho" && k.patho.app === "ortho");
  return `<section class="card"><h2>🏥 Les enfants des pathologies</h2><p class="big">${own} / ${L.length} enfants</p><div class="xpbar"><i style="width:${pct(own, L.length)}%"></i></div>
    <p class="small">Un enfant par pathologie : il arrive à la garderie quand tu maîtrises sa fiche dans ton <a href="../MSPARFAITJADE/">appli MSP</a> (fiche classée « maîtrisée ») ou dans ton <a href="../OTRPARFAITJADE/">appli ortho</a> (toutes ses questions réussies). Touche un enfant pour le voir dans son décor, avec toute sa fiche.</p>
    <div class="chips">${[...PFAM, ["msp", "Appli MSP"], ["ortho", "Appli ortho"]].map(([k, l]) => `<button data-act="pkF" data-k="${k}" class="${PF.f === k ? "on" : ""}">${l}</button>`).join("")}</div></section>
  <div class="mgrid">${F.map(k => { const on = PET.kids.includes(k.id); return `<a class="mcard pkcard ${on ? "" : "locked"}" href="#/patho/${k.id}"><div class="top">${petSvg(k, "pet-svg" + (on ? "" : " ghost"), on ? {} : { stg: 2 })}</div><b>${on ? esc(k.name) : "?"}</b><span class="small">${k.patho.ico} ${esc(k.patho.titre)}</span><span class="small">${on ? stageName(k.id, stgOf(k.id)) : k.patho.app === "msp" ? "🔒 appli MSP" : "🔒 appli ortho"}</span></a>`; }).join("")}</div>`;
}
// ---------- la page d'un enfant : décor + question + fiche complète ----------
let PQ = { id: "", q: null, pick: null, n: 0, ok: 0 };
function viewPatho(id) {
  const k = ANIMAL_BY_ID[id]; if (!k || !k.patho) return viewPathoList();
  const on = PET.kids.includes(id), c = petCare(id), st = on ? stgOf(id) : 2, F = stepsOf(id);
  if (PQ.id !== id) PQ = { id, q: null, pick: null, n: 0, ok: 0 };
  return `<section class="card pscene-card"><div class="pscene">${ANIMALS_ART.PATHO_DECOR(k.patho.decor)}<div class="pkid">${petSvg(k, "pet-svg" + (on ? joyCls(id) : " ghost"), { stg: st })}</div>
      <div class="pbubble" id="pbubble">${pathoBubble(k)}</div></div>
    <div class="phead"><h2>${on ? esc(k.name) : "Enfant à gagner"}</h2><span class="small">${k.patho.ico} représente <b>${esc(k.patho.titre)}</b> · ${PAPP[k.patho.app].nom}${k.patho.old ? " · patient âgé" : ""}</span>
      ${on ? `<span class="stages" aria-label="Âge : ${stageName(id, st)}">${F.map((x, i) => `<i class="${i <= st ? "on" : ""}"></i>`).join("")}</span><span class="small">Âge : <b>${stageName(id, st)}</b>${st < F.length - 1 ? ` · ${pathoGrows(id) ? plural(F[st + 1] - (c.fedDays || 0), "bonne réponse", "bonnes réponses") : plural(F[st + 1] - (c.fedDays || 0), "croquette")} avant ses ${stageName(id, st + 1)}` : " · a fini de grandir !"}</span>${pathoGrows(id) ? `<span class="small">🌱 Pas de croquettes : chaque bonne réponse sur « ${esc(k.patho.titre)} », ici ou dans ton ${PAPP[k.patho.app].nom}, ${k.g === "f" ? "la" : "le"} fait grandir.</span>` : ""}`
        : `<p class="small">🔒 Pour qu'il arrive à la garderie : ${pathoHow(k)}.</p>`}
      <div class="actions">${on ? `${pathoGrows(id) ? "" : feedBtn(id)}<button class="${PET.kid === id ? "primary" : ""}" data-act="setKid" data-id="${id}" ${PET.kid === id ? 'data-off="1"' : ""}>${PET.kid === id ? "⭐ Je le garde" : "Garder cet enfant"}</button>` : ""}<a class="btn" href="${pathoUrl(k)}">Ouvrir dans l'${PAPP[k.patho.app].nom}</a><a class="btn" href="#/patho">Tous les enfants</a></div></div></section>
  <section class="card pfiche"><h2>📖 Tout sur « ${esc(k.patho.titre)} »</h2><p class="small">C'est la fiche complète de ton ${PAPP[k.patho.app].nom} (avec les liens vers les pages de tes cours). Elle se charge depuis l'appli : il faut internet la première fois.</p>
    <iframe class="pframe" id="pframe" title="Fiche ${esc(k.patho.titre)}" src="${pathoUrl(k, true)}" loading="lazy"></iframe></section>`;
}
// la question de l'enfant : un vrai QCM de la pathologie, pris dans l'appli MSP / ortho
const pathoQcm = k => { const w = document.getElementById("pframe")?.contentWindow; if (!w) return null;
  try { if (k.patho.app === "msp") { const P = w.MSPDATA && w.MSPDATA.PATHOS; const p = P && (P[k.patho.pid] || Object.values(P).find(x => x.id === k.patho.pid)); return p ? p.qcm || [] : null; }
    const O = w.ORTHO; return O && O.qcm ? O.qcm.filter(q => q.patho === k.patho.pid) : null; } catch { return null; } };
function pathoBubble(k) {
  if (!PQ.q) return `<span class="small">💬 Je prépare ma question…</span>`;
  if (PQ.q.none) return `<span class="small">💬 Ton appli n'a pas encore de QCM sur ma pathologie : je grandis avec des croquettes !</span>`;
  const q = PQ.q, done = PQ.pick != null, okI = q._ok;
  return `<b>💬 ${esc(q.q)}</b><div class="pchoices">${q._opts.map((o, i) => `<button class="sm ${done ? (q._good.includes(i) ? "good" : i === PQ.pick ? "bad" : "") : ""}" data-act="pkAns" data-i="${i}" ${done ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>
    ${done ? `<p class="small">${q._good.includes(PQ.pick) ? "✅ Bravo !" : "❌ Pas tout à fait."}${q.expl ? " " + esc(q.expl) : ""}</p><button class="sm primary" data-act="pkNext">Une autre question (${PQ.ok}/${PQ.n})</button>` : ""}`;
}
function pathoNewQ(k) {
  const L = pathoQcm(k); if (!L) return false; if (L.length && (PET.care[k.id] || {}).noq) { delete PET.care[k.id].noq; save(K_PET, PET); pathoGrowSync(); } if (!L.length) { if (PET.kids.includes(k.id) && !(PET.care[k.id] || {}).noq) { petCare(k.id).noq = 1; save(K_PET, PET); render(); } const b = document.getElementById("pbubble"); if (b) b.innerHTML = `<span class="small">💬 Ton appli n'a pas encore de QCM sur ma pathologie : je grandis avec des croquettes !</span>`; PQ.q = { none: 1 }; return true; }
  const L2 = L.length > 1 ? L.filter(x => x.q !== (PQ.last || "")) : L, q = { ...pickOne(L2) }, a = Array.isArray(q.a) ? q.a : [q.a], d = q.d || []; PQ.last = q.q;
  if (a.length > 1) { q._opts = shuffle([...a, ...d]); q._good = q._opts.map((o, i) => a.includes(o) ? i : -1).filter(i => i >= 0); q.q += " (une des bonnes réponses)"; }
  else { q._opts = shuffle([a[0], ...d.slice(0, 3)]); q._good = [q._opts.indexOf(a[0])]; }
  PQ.q = q; PQ.pick = null; const b = document.getElementById("pbubble"); if (b) b.innerHTML = pathoBubble(k); return true;
}
let PFT = 0;
function pathoFrameWatch() { // ajuste la hauteur de la fiche et prépare la question de l'enfant
  clearInterval(PFT); const f = document.getElementById("pframe"); if (!f) return; const k = ANIMAL_BY_ID[PQ.id]; let tries = 0;
  PFT = setInterval(() => { const g = document.getElementById("pframe"); if (!g || !document.body.contains(g)) return clearInterval(PFT);
    try { const d = g.contentDocument; if (d && d.body) { const h = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight); if (h > 200 && Math.abs(h - g.offsetHeight) > 8) g.style.height = h + "px"; } } catch {}
    if (k && !PQ.q && ++tries < 120) { if (pathoNewQ(k) === false && tries > 60) { const b = document.getElementById("pbubble"); if (b && !PQ.q) b.innerHTML = `<span class="small">💬 Ouvre-moi avec internet pour que je te pose une question !</span>`; } }
  }, 500);
}
function updPathoAge(k) { // met à jour l'âge et le compteur sans recharger la fiche
  const id = k.id, st = stgOf(id), F = stepsOf(id), c = PET.care[id] || {}, h = document.querySelector(".phead .stages"); if (h) h.innerHTML = F.map((x, i) => `<i class="${i <= st ? "on" : ""}"></i>`).join("");
  const a = h && h.nextElementSibling; if (a) a.innerHTML = `Âge : <b>${stageName(id, st)}</b>${st < F.length - 1 ? ` · ${plural(F[st + 1] - (c.fedDays || 0), "bonne réponse", "bonnes réponses")} avant ses ${stageName(id, st + 1)}` : " · a fini de grandir !"}`; }
window.PATHO_ACT = {
  pkF: el => { PF.f = el.dataset.k; render(); },
  pkAns: el => { const k = ANIMAL_BY_ID[PQ.id]; if (!PQ.q || PQ.q.none || PQ.pick != null) return; PQ.pick = +el.dataset.i; PQ.n++; const good = PQ.q._good.includes(PQ.pick);
    if (good) { PQ.ok++; if (PET.kids.includes(PQ.id) && pathoGrows(PQ.id)) { const c = petCare(PQ.id); c.pq = (c.pq || 0) + 1; const g = pathoGrowSync(null, null, true);
      if (g.length) { toast(`🎉 <b>${esc(k.name)} a grandi : ${esc(stageName(k.id, stgOf(k.id)))} !</b>`, "ok"); const box = document.querySelector(".pscene .pkid"); if (box) box.innerHTML = petSvg(k, "pet-svg" + joyCls(k.id), { stg: stgOf(k.id) }); }
      updPathoAge(k); document.querySelectorAll(".pscene .pkid .pet-svg").forEach(s => s.classList.add("happy", ...(g.length ? ["grow"] : []))); } }
    const b = document.getElementById("pbubble"); if (b) b.innerHTML = pathoBubble(k); },
  pkNext: () => { const k = ANIMAL_BY_ID[PQ.id]; if (k) pathoNewQ(k); },
};
