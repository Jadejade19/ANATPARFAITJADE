"use strict";
// ============================================================================
//  GAMIF.JS : garderie agrandie, décors « surprises » à gagner (les enfants
//  jouent avec, comme la piscine à balles) et croquettes rééquilibrées.
//  Fichier à part, chargé JUSTE AVANT app.js (après parc.js) :
//  - les nouveaux décors sont ajoutés tout de suite au catalogue du parc
//    (sinon app.js efface du parc les éléments qu'il ne connaît pas) ;
//  - le reste remplace quelques fonctions d'app.js une fois la page chargée,
//    sans toucher à app.js.
// ============================================================================
(function () {
  if (typeof PARC === "undefined") return;
  const OW = 1800, OH = 1150; // taille d'origine du parc (le décor d'origine reste en haut à gauche)
  // nouvelle taille du parc (2800 × 1600 au lieu de 1800 × 1150) : appliquée une fois app.js chargé
  const XMAX = () => PK.W - 60, YMAX = () => PK.H - 30;

  // ---------------------------------------------------------------- décors à gagner
  const C = (x, y, r, f, s = "", w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ""}/>`, E = (x, y, rx, ry, f, s = "", w = 2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ""}/>`, R = (x, y, w, h, r, f, s = "", k = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${k}"` : ""}/>`, P = (d, f, s = "", w = 2) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ""}/>`, N = (d, s, w = 3) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sh = w => E(0, 2, w, w * .16, "#2f5a2a").replace("/>", ' opacity=".22"/>'), star = (x, y, r, f) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return P(d + "Z", f); };
  const fl = (x, y, r, c) => [0, 72, 144, 216, 288].map(a => C(x + r * Math.cos(a / 57.3), y + r * Math.sin(a / 57.3), r * .85, c)).join("") + C(x, y, r * .6, "#ffd84d");
  const RAINBOW = ["#ff6f8f", "#ffb45c", "#ffd15c", "#7fd68c", "#63b8f7", "#b48cf2"];
  const NEW = [];
  const GXD = {"jets": "court entre les jets d'eau en criant de joie… tout mouillé !", "feuilles": "saute dans le tas de feuilles et les lance en l'air en riant !", "neige": "lance des boules de neige sur le bonhomme… et le rate souvent !", "xylo": "tape sur les lames colorées avec ses maillets : ding, dong !", "pinata": "tape sur la piñata… et les bonbons tombent en pluie !", "papillons": "regarde les papillons voleter tout autour de lui.", "cerf": "court en tirant sur la ficelle pour faire voler le cerf-volant très haut !", "confettis": "lance le canon à confettis : boum, c'est la fête !"};
  const add = (id, n, p, w, h, s, flat) => NEW.push({ id, c: "surprises", n, p, w, h, s, flat: !!flat, d: GXD[id] || "" });
  add("jets", "Jeux d'eau", 130, 190, 80, E(0, -18, 90, 26, "#bfe9fb", "#5fb5e0", 4) + E(0, -20, 70, 18, "#d9f4ff") + [[-52, -20], [-20, -28], [20, -28], [52, -20], [0, -12]].map(([x, y]) => E(x, y, 7, 3, "#3f86b0") + N(`M${x},${y} q-8,-26 -16,-6 M${x},${y} q0,-34 2,-40 M${x},${y} q8,-26 16,-6`, "#8fd5f5", 3)).join(""), 1);
  add("feuilles", "Tas de feuilles", 90, 160, 70, sh(70) + P("M-74,0 C-70,-34 -40,-52 0,-54 C40,-52 70,-34 74,0Z", "#e9963c", "#b5622c", 3) + [[-50, -12, "#e5643c"], [-26, -32, "#ffd15c"], [4, -40, "#c9472c"], [30, -26, "#f2a04c"], [52, -10, "#ffd15c"], [-8, -16, "#c9472c"], [22, -8, "#e5643c"]].map(([x, y, c], i) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="6" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join(""));
  add("neige", "Bonhomme de neige", 140, 140, 160, sh(60) + E(0, -6, 64, 16, "#f4f9ff", "#c9dcef", 3) + C(0, -46, 36, "#fff", "#c9dcef", 3) + C(0, -104, 25, "#fff", "#c9dcef", 3) + C(-8, -110, 3, "#2a2a3a") + C(8, -110, 3, "#2a2a3a") + P("M0,-102 l18,4 l-18,4Z", "#f5873c") + R(-22, -136, 44, 8, 3, "#4a4558") + R(-14, -158, 28, 24, 4, "#4a4558") + N("M-20,-82 Q0,-72 20,-82", "#e5485a", 8) + [-58, -34, 50].map(x => C(x, -10, 9, "#fff", "#c9dcef", 2)).join("") + N("M-34,-52 L-62,-74 M34,-52 L62,-70", "#8a5a30", 4));
  add("xylo", "Xylophone géant", 120, 200, 70, E(0, -6, 96, 16, "#2f5a2a").replace("/>", ' opacity=".18"/>') + R(-94, -40, 188, 10, 4, "#c98f52", "#8a5a30", 2) + R(-94, -16, 188, 10, 4, "#c98f52", "#8a5a30", 2) + RAINBOW.concat(["#ff8fb5"]).map((c, i) => R(-88 + i * 25, -50 + i * 2, 22, 48 - i * 4, 5, c, "#ffffffaa", 2)).join(""), 1);
  add("pinata", "Piñata", 160, 150, 180, sh(40) + N("M-40,0 V-160 H48", "#8a5a30", 9) + N("M40,-160 V-128", "#4a4558", 2) + `<g transform="translate(40 -104)">${star(0, 0, 28, "#ff6f9c")}${C(0, 0, 11, "#ffd15c")}${N("M-16,22 l-6,18 M0,26 v18 M16,22 l6,18", "#5fb5f0", 4)}</g>` + R(-62, -6, 30, 8, 3, "#5fa8f0") + C(-20, -6, 6, "#ffd15c") + C(-6, -4, 5, "#7fd68c"));
  add("papillons", "Jardin aux papillons", 110, 160, 100, sh(70) + P("M-70,0 C-76,-40 -40,-64 -10,-56 C0,-80 40,-80 52,-54 C78,-50 84,-14 70,0Z", "#7fc46c", "#4f9a5c", 3) + [[-46, -30], [-16, -50], [20, -60], [46, -36], [0, -22], [30, -14]].map(([x, y], i) => fl(x, y, 6, ["#ff9fc0", "#fff", "#c9a9f2", "#ffb45c"][i % 4])).join("") + `<g transform="translate(-30 -84)">${P("M0,0 C-14,-14 -20,4 0,4Z M0,0 C14,-14 20,4 0,4Z", "#b48cf2")}</g><g transform="translate(40 -92)">${P("M0,0 C-12,-12 -18,4 0,4Z M0,0 C12,-12 18,4 0,4Z", "#ffb45c")}</g>`);
  add("cerf", "Cerf-volant", 130, 130, 170, sh(46) + N("M0,0 V-60", "#8a5a30", 6) + N("M0,-60 Q-20,-100 -6,-120", "#4a4558", 1.5) + `<g transform="translate(-6 -140)">${P("M0,-30 L22,0 L0,34 L-22,0Z", "#ff6f8f", "#b5476f", 3)}${P("M0,-30 L22,0 L0,0Z", "#ffd15c")}${P("M0,0 L-22,0 L0,34Z", "#5fa8f0")}</g>` + N("M-6,-106 q10,10 0,20 q-10,10 0,20", "#7fd68c", 3) + E(0, -4, 28, 7, "#c98f52", "#8a5a30", 2));
  add("confettis", "Canon à confettis", 150, 130, 120, sh(50) + C(-24, -18, 18, "#6b7490", "#3f4660", 3) + C(24, -18, 18, "#6b7490", "#3f4660", 3) + `<g transform="rotate(-30 0 -40)">${R(-46, -58, 92, 36, 14, "#ff6f9c", "#b5476f", 4)}${R(36, -64, 18, 48, 6, "#ffd15c", "#b5862c", 3)}${N("M-30,-58 V-22 M-10,-58 V-22 M10,-58 V-22", "#fff", 4)}</g>` + [[-30, -94, "#7fd68c"], [10, -110, "#ffd15c"], [48, -100, "#63b8f7"]].map(([x, y, c]) => R(x, y, 10, 6, 2, c)).join(""));
  for (const x of NEW) if (!PARC.byId[x.id]) { PARC.list.push(x); PARC.byId[x.id] = x; }
  PARC.CATS = { surprises: "🎁 Surprises", ...PARC.CATS };
  const SURPRISES = NEW.map(x => x.id);
  document.addEventListener("DOMContentLoaded", () => { if (typeof PK === "undefined" || typeof goodAnswer !== "function") return;

  // ---------------------------------------------------------------- ce que font les enfants avec ces décors
  const noise = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const burst = (g, x0, y0, t, period, cnt, k, colors, draw) => { // une gerbe qui part de (x0, y0) toutes les « period » secondes
    const q = t % period; if (q > period * .9) return; const lap = Math.floor(t / period);
    for (let j = 0; j < cnt; j++) { const a = -Math.PI / 2 + (noise(j + lap * 31) - .5) * 2.2, v = (140 + noise(j * 7 + lap) * 140) * k, x = x0 + Math.cos(a) * v * q, y = y0 + Math.sin(a) * v * q + 260 * k * q * q; g.save(); g.globalAlpha = Math.max(0, 1 - q / (period * .9)); g.translate(x, y); g.rotate(q * 6 + j); g.fillStyle = colors[j % colors.length]; draw(g, j); g.restore(); }
  };
  const ITEM = typeof ITEM_ACTS === "object" ? ITEM_ACTS : null;
  if (ITEM) Object.assign(ITEM, {
    jets: (i, k) => ({ at: [i.x, i.y - 4], dur: 11, f: t => ({ x: i.x + Math.sin(t * 1.2) * 52 * k, y: i.y - 14 * k + Math.cos(t * .9) * 6 * k, z: i.y + 1, hop: Math.abs(Math.sin(t * 5)) * 16, r: Math.sin(t * 5) * .08 }),
      post: (g, s, H, t) => { g.fillStyle = "#8fd5f5"; g.strokeStyle = "#5fb5e0"; g.lineWidth = 1.5; [[-52, -20], [-20, -28], [20, -28], [52, -20], [0, -12]].forEach(([x, y], n) => { for (let m = 0; m < 4; m++) { const u = (t * 1.3 + n * .23 + m * .25) % 1, h = Math.sin(u * 3.14) * (70 + n * 8) * k; g.beginPath(); g.arc(i.x + x * k + (m - 1.5) * 6 * k * u, i.y + y * k - h, 3.5 * k, 0, 7); g.fill(); g.stroke(); } }); } }),
    feuilles: (i, k) => ({ at: [i.x, i.y + 18], dur: 10, f: t => ({ x: i.x + Math.sin(t * .8) * 30 * k, y: i.y - 4 * k, z: i.y + 1, cut: i.y - 26 * k, hop: Math.abs(Math.sin(t * 2.6)) * 40 * k, air: 1 }),
      post: (g, s, H, t) => burst(g, i.x, i.y - 30 * k, t, 1.2, 12, k, ["#e5643c", "#ffd15c", "#c9472c", "#f2a04c"], gg => { gg.beginPath(); gg.ellipse(0, 0, 11 * k, 6 * k, 0, 0, 7); gg.fill(); }) }),
    neige: (i, k) => ({ at: [i.x - 80 * k, i.y + 20], dur: 11, f: t => ({ x: i.x - 80 * k, y: i.y + 20, z: i.y + 20, hop: t % 2 < .4 ? Math.sin((t % 2) / .4 * 3.14) * 10 : 0, r: t % 2 < .4 ? -.12 : 0 }),
      post: (g, s, H, t) => { const q = (t % 2) / 2, tx = i.x + (noise(Math.floor(t / 2)) - .5) * 80 * k, ty = i.y - (40 + noise(Math.floor(t / 2) + 9) * 70) * k; if (q < .7) { const u = q / .7; g.fillStyle = "#fff"; g.strokeStyle = "#a9c4df"; g.lineWidth = 2; g.beginPath(); g.arc(mixN(s.x + 14, tx, u), mixN(s.y - H * .7, ty, u) - Math.sin(u * 3.14) * 50 * k, 7 * k, 0, 7); g.fill(); g.stroke(); } else { g.fillStyle = "#fff"; for (let n = 0; n < 6; n++) { const a = n * 1.05, d = (q - .7) / .3 * 22 * k; g.beginPath(); g.arc(tx + Math.cos(a) * d, ty + Math.sin(a) * d, 3 * k, 0, 7); g.fill(); } } } }),
    xylo: (i, k) => ({ at: [i.x - 76 * k, i.y + 4], dur: 10, f: t => { const q = t * 1.6, n = Math.floor(q), u = q - n, w = m => { const c = m % 12; return c < 7 ? c : 12 - c; }, a = w(n), b = w(n + 1); return { x: i.x + (-76 + mixN(a, b, u) * 25) * k, y: i.y - 8 * k, z: i.y + 1, hop: Math.sin(u * 3.14) * 18 * k }; },
      post: (g, s, H, t) => { g.font = `${20 * k}px sans-serif`; g.textAlign = "center"; for (let n = 0; n < 3; n++) { const u = (t * .6 + n / 3) % 1; g.globalAlpha = 1 - u; g.fillStyle = RAINBOW[(Math.floor(t * .6 + n / 3) * 2 + n) % 6]; g.fillText(n % 2 ? "♫" : "♪", s.x + (n - 1) * 26 * k, s.y - H - u * 60 * k); } g.globalAlpha = 1; } }),
    pinata: (i, k) => ({ at: [i.x + 10 * k, i.y + 22], dur: 12, f: t => ({ x: i.x + 10 * k, y: i.y + 22, z: i.y + 22, r: t % 2.5 < .4 ? -.2 : Math.sin(t * 2) * .03, hop: t % 2.5 > 1.6 && t % 2.5 < 2 ? 10 : 0 }),
      post: (g, s, H, t) => burst(g, i.x + 40 * k, i.y - 104 * k, t, 2.5, 10, k, ["#ff6f9c", "#ffd15c", "#7fd68c", "#63b8f7", "#b48cf2"], (gg, j) => { if (j % 2) { gg.beginPath(); gg.arc(0, 0, 5 * k, 0, 7); gg.fill(); } else gg.fillRect(-6 * k, -3 * k, 12 * k, 6 * k); }) }),
    papillons: (i, k) => ({ at: [i.x, i.y + 22], dur: 12, f: t => ({ x: i.x + Math.sin(t * .7) * 20 * k, y: i.y + 22, z: i.y + 22, r: Math.sin(t * 1.5) * .06, hop: Math.abs(Math.sin(t * 1.5)) * 4 }),
      post: (g, s, H, t) => { ["#b48cf2", "#ffb45c", "#ff6f9c", "#63b8f7"].forEach((c, n) => { const a = t * (1 + n * .2) + n * 1.57, x = s.x + Math.cos(a) * (30 + n * 8) * k, y = s.y - H * .8 + Math.sin(a * 1.3) * 22 * k, f = .3 + Math.abs(Math.sin(t * 14 + n)) * .7; g.fillStyle = c; g.save(); g.translate(x, y); g.scale(f, 1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-10 * k, -11 * k, -15 * k, 3 * k, 0, 3 * k); g.moveTo(0, 0); g.bezierCurveTo(10 * k, -11 * k, 15 * k, 3 * k, 0, 3 * k); g.fill(); g.restore(); }); } }),
    cerf: (i, k) => ({ at: [i.x - 40 * k, i.y + 30], dur: 14, f: t => ({ x: i.x - 40 * k + Math.sin(t * .7) * 110 * k, y: i.y + 30, z: i.y + 30, hop: Math.abs(Math.sin(t * 6)) * 5, r: Math.cos(t * .7) * .08 }),
      post: (g, s, H, t) => { const kx = s.x + 70 * k + Math.sin(t * 1.1) * 26 * k, ky = s.y - H - 170 * k + Math.cos(t * 1.4) * 16 * k; g.strokeStyle = "#4a4558"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s.x + 10, s.y - H * .6); g.quadraticCurveTo(s.x + 60 * k, ky + 80 * k, kx, ky + 30 * k); g.stroke(); g.save(); g.translate(kx, ky); g.rotate(Math.sin(t * 1.7) * .2); [["#ff6f8f", [0, -30, 22, 0, -22, 0]], ["#ffd15c", [0, -30, 22, 0, 0, 0]], ["#5fa8f0", [0, 0, -22, 0, 0, 34]], ["#ff6f8f", [0, 0, 22, 0, 0, 34]]].forEach(([c, p]) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0] * k, p[1] * k); g.lineTo(p[2] * k, p[3] * k); g.lineTo(p[4] * k, p[5] * k); g.closePath(); g.fill(); }); g.strokeStyle = "#7fd68c"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 34 * k); for (let n = 1; n <= 4; n++) g.lineTo(Math.sin(t * 5 + n) * 8 * k, (34 + n * 12) * k); g.stroke(); g.restore(); } }),
    confettis: (i, k) => ({ at: [i.x - 56 * k, i.y + 14], dur: 10, f: t => ({ x: i.x - 56 * k, y: i.y + 14, z: i.y + 14, hop: t % 3 < .5 ? Math.sin((t % 3) / .5 * 3.14) * 24 : 0 }),
      post: (g, s, H, t) => burst(g, i.x + 40 * k, i.y - 80 * k, t, 3, 22, k, RAINBOW, gg => gg.fillRect(-5 * k, -3 * k, 10 * k, 6 * k)) })
  });

  // (le parc agrandi, son décor et ses jeux animés sont maintenant dans app.js et parc2.js)
  // ---------------------------------------------------------------- croquettes : de quoi nourrir toute la garderie
  const FULL = () => ART.HFED[ART.HFED.length - 1]; // 40 croquettes pour qu'un enfant ait fini de grandir
  const growing = () => PET.kids.filter(id => ((PET.care[id] || {}).fedDays || 0) < FULL() && !(typeof pathoGrows === "function" && pathoGrows(id))).length; // les enfants des pathologies grandissent avec leurs questions, pas avec des croquettes
  const SURPRISE_EVERY = 15, BONUS_EVERY = 8; // questions plus dures : surprises et bonus plus fréquents
  PET.gx = { drop: null, n20: 0, n40: 0, ...(PET.gx || {}) };
  const baseGood = goodAnswer;
  goodAnswer = function () {
    const out = baseGood(); try {
      const tg = DAILY.todayGood || 0, gx = PET.gx, msg = [];
      // 1) plus de plafond : après les 10 croquettes du jour, toujours 1 croquette toutes les 5 bonnes réponses
      if (tg > KIB_EVERY * KIB_DAY && tg % KIB_EVERY === 0) { DAILY.kibbles = (DAILY.kibbles || 0) + 1; out.kibble = true; }
      // 2) le panier des parents : 1 fois par jour (dès 3 bonnes réponses), 1 croquette par enfant qui grandit encore
      const n = growing(), tk = todayKey(); if (tg >= 3 && gx.drop !== tk) { gx.drop = tk; if (n) { DAILY.kibbles = (DAILY.kibbles || 0) + n; msg.push(`🧺 Les parents ont déposé ${plural(n, "croquette")} à la garderie (1 par enfant qui grandit)`); } }
      // 3) toutes les 20 bonnes réponses : 1 croquette pour 3 enfants qui grandissent encore
      if (++gx.n20 >= BONUS_EVERY) { gx.n20 = 0; const b = Math.ceil(n / 3); if (b) { DAILY.kibbles = (DAILY.kibbles || 0) + b; msg.push(`🍪 +${plural(b, "croquette")} pour la garderie (${BONUS_EVERY} bonnes réponses)`); } }
      // 4) toutes les 40 bonnes réponses : un décor surprise
      if (++gx.n40 >= SURPRISE_EVERY) { gx.n40 = 0; const notYet = SURPRISES.filter(id => !bagN(id) && !PET.park.items.some(i => i.k === id)), id = pickOne(notYet.length ? notYet : SURPRISES); PET.park.bag[id] = bagN(id) + 1; out.surprise = id; msg.push(`🎁 Décor gagné : <b>${esc(PARC.byId[id].n)}</b> ! Pose-le depuis Garderie › Aménager le parc › Surprises`); }
      save(K_DAILY, DAILY); save(K_PET, PET); if (msg.length) setTimeout(() => toast(msg.join("<br>"), "ok"), 400);
    } catch (e) { console.warn("gamif", e); } return out;
  };
  const baseFeed = feed;
  feed = function (id) { const r = arguments.length ? baseFeed(id) : baseFeed(); if (r && !r.ok && /^Plus de croquette : encore demain/.test(r.msg || "")) r.msg = "Plus de croquette : chaque bonne réponse en donne (1 par horloge de la question), sans limite par jour !"; return r; };

  // ---------------------------------------------------------------- une ligne d'info dans la garderie
  function gxInfo() { try {
      if (!/^#\/garderie/.test(location.hash)) return; const sec = document.querySelector("#app section.card"); if (!sec || sec.querySelector(".gxinfo")) return;
      const n = growing(), p = document.createElement("p"); p.className = "small gxinfo";
      p.innerHTML = `${KIB} ${plural(DAILY.kibbles || 0, "croquette")} · ${plural(n, "enfant grandit", "enfants grandissent")} encore · panier des parents ${PET.gx.drop === todayKey() ? "reçu aujourd'hui ✔" : "dès 3 bonnes réponses aujourd'hui"} · bonus garderie dans ${plural(BONUS_EVERY - PET.gx.n20, "bonne réponse", "bonnes réponses")} · 🎁 décor surprise dans ${plural(SURPRISE_EVERY - PET.gx.n40, "bonne réponse", "bonnes réponses")}`;
      const h = sec.querySelector(".xpbar") || sec.querySelector("h2"); if (h) h.after(p);
    } catch (e) { console.warn("gamif", e); } }
  const baseRender = render;
  render = function () { baseRender(); gxInfo(); };
  window.addEventListener("hashchange", gxInfo); // app.js appelle aussi son propre render au changement de page

  // le parc a peut-être déjà été dessiné à l'ancienne taille : on le redessine
  PK.bg = null; PK.z = 0; PK.x = PK.W / 2; PK.y = PK.H / 2; if (/^#\/garderie/.test(location.hash)) render(); else gxInfo();
  });
})();
