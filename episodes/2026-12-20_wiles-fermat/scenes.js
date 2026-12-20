// Folge: Andrew Wiles beweist Fermats letzten Satz – Bibliothek um 1963, sieben Jahre heimlich (ab 1986),
// Vortrag Cambridge 23. Juni 1993 („I think I'll stop here“), Lücke, Reparatur mit Richard Taylor, 19. September 1994.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (England/USA, 1960er–1990er)
const WILES_KID = {kleidung: 'anzug', farbe: K.rot, hose: K.blau, haar: 'kurz', haarFarbe: K.haarBraun};
const WILES = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, haar: 'kurz', haarFarbe: K.haarBraun};
const TAYLOR = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, haar: 'kurz', haarFarbe: K.haarDunkel};
const GUTACHTER = {kleidung: 'anzug', farbe: K.braun, krawatte: K.senf, haar: 'kurz', haarFarbe: K.haarGrau, bart: 'kurz', bartFarbe: K.haarGrau, brille: true};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));

// ---------- Requisiten ----------
// geschlossenes Buch (Mitte 0,0)
const buch = (s = 1, col = K.blau) => G(`scale(${s})`, R(-46, -60, 92, 120, 8, col) + R(36, -54, 12, 108, 3, K.creme, 3.5) + R(-46, -60, 18, 120, 6, K.gd, 4) + LN('M-14,-30 L26,-30 M-14,-14 L18,-14', 4));
// aufgeschlagenes Buch (Mitte Bund 0,0), ca. 280 × 120
const offenesBuch = (s = 1) => G(`scale(${s})`,
  P('M-150,-6 L-150,92 L150,92 L150,-6 Z', K.blau) +
  P('M0,-10 Q-64,-34 -138,-16 L-138,78 Q-64,60 0,84 Z', K.creme) + P('M0,-10 Q64,-34 138,-16 L138,78 Q64,60 0,84 Z', K.creme) +
  LN('M-118,6 L-24,10 M-118,26 L-30,30 M-118,46 L-40,50 M24,10 L118,6 M30,30 L118,26 M40,50 L100,46', 4));
// Bücherregal, Boden-Mitte 0,0 (380 × 560); fehlt = Index des fehlenden Buchs (-1 = keins)
const REGAL = (() => {
  const cols = [K.rot, K.blau, K.gruen, K.senf, K.orange, K.creme, K.braun], rows = [-372, -196, -20], out = [];
  let k = 0;
  rows.forEach((y, r) => {
    let x = -160;
    while (x < 130) {
      const w = 30 + ((k * 7 + r * 3) % 4) * 6, h = 110 + ((k * 5) % 4) * 12;
      if (x + w > 162) break;
      out.push({x, y, w, h, col: cols[(k * 3 + r) % cols.length]}); x += w + 2; k++;
    }
  });
  return out;
})();
const BUCH_I = 12;  // dieses Buch nimmt der kleine Andrew
function regal(fehlt = -1) {
  let r = R(-190, -560, 380, 560, 10, K.holz) + R(-170, -540, 340, 520, 4, K.braun, 4);
  [-372, -196].forEach(y => r += R(-174, y, 348, 18, 4, K.holz, 4));
  REGAL.forEach((b, i) => { if (i !== fehlt) r += R(b.x, b.y - b.h, b.w, b.h, 4, b.col, 4) + LN(`M${b.x + 6},${b.y - b.h + 18} L${b.x + b.w - 6},${b.y - b.h + 18}`, 3); });
  return r;
}
// Lupe (Ursprung = Griffende in der Hand)
const lupe = (s = 1) => G(`scale(${s})`, `<path d="M0,0 L34,-46" stroke="#111111" stroke-width="22" stroke-linecap="round"/><path d="M0,0 L34,-46" stroke="${K.holz}" stroke-width="12" stroke-linecap="round"/>` + C(58, -80, 38, K.metall, 6) + `<circle cx="58" cy="-80" r="28" fill="${K.wasser}" fill-opacity=".55" stroke="#111111" stroke-width="4"/>`);
// Schreibtisch, Boden-Mitte 0,0 (360 × 200)
const tisch = () => R(-160, -180, 22, 180, 6, K.holz) + R(138, -180, 22, 180, 6, K.holz) + R(-180, -200, 360, 26, 8, K.holz);
// Lampe auf dem Tisch, Fuss-Mitte 0,0
const lampe = (on) => (on ? P('M-70,-150 L-100,-20 L40,-20 L10,-150 Z', K.gelb, 0, 'fill-opacity=".25"') : '') +
  E(0, -6, 40, 10, K.metall, 4) + LN('M0,-8 L-20,-120 L-40,-150', 8) + P('M-80,-150 L-6,-176 L4,-150 Q-30,-130 -80,-150 Z', K.gruen, 4);
// Papierstapel, Boden-Mitte 0,0
function stapel(n) {
  let r = '';
  for (let i = 0; i < n; i++) r += R(-80 + Math.sin(i * 2.3) * 7, -(i + 1) * 13, 160, 13, 3, i % 2 ? K.weiss : K.creme, 3.5);
  return r;
}
// Vorhängeschloss (Mitte 0,0)
const schloss = (s = 1) => G(`scale(${s})`, `<path d="M-26,-6 L-26,-40 A26,26 0 0 1 26,-40 L26,-6" fill="none" stroke="#111111" stroke-width="20"/><path d="M-26,-6 L-26,-40 A26,26 0 0 1 26,-40 L26,-6" fill="none" stroke="${K.metall}" stroke-width="10"/>` +
  R(-44, -14, 88, 70, 12, K.gelb) + C(0, 14, 9, '#111111', 0) + R(-4, 14, 8, 22, 3, '#111111', 0));
// zerknülltes Papier
const knaeuel = (r = 26) => C(0, 0, r, K.creme, 4) + LN(`M${-r * .6},${-r * .2} L${-r * .1},${r * .3} L${r * .5},${-r * .3} M${-r * .3},${r * .6} L${r * .2},${r * .1}`, 3);
// Medaille (Mitte 0,0) und Silberplakette
const medaille = (s = 1) => G(`scale(${s})`, P('M-40,-150 L-14,-50 L14,-50 L40,-150 Z', K.blau, 4) + P('M-40,-150 L-20,-150 L4,-56 L-14,-50 Z', K.rot, 4) + C(0, 0, 60, K.gelb) + C(0, 0, 42, 'none', 4) + P('M0,-22 L7,-7 L22,-6 L10,4 L14,20 L0,11 L-14,20 L-10,4 L-22,-6 L-7,-7 Z', K.senf, 3.5));
const plakette = (s = 1) => G(`scale(${s})`, R(-120, -90, 240, 180, 16, K.silber) + R(-96, -66, 192, 132, 8, 'none', 4) + C(0, -20, 26, K.metall, 4) + LN('M-60,30 L60,30 M-40,48 L40,48', 4));
// Glitzer-Stern
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 130, anchor: 'middle'}));

// Formel aⁿ + bⁿ = cⁿ in Kreide, Schreib-Fortschritt p; gibt [svg, x der Gleichheitszeichen-Mitte] zurück
function formel(x, y, size, p) {
  const sup = Math.round(size * .6), op = size * .32;
  const parts = [['a', 0], ['n', 1], ['+', 2], ['b', 0], ['n', 1], ['=', 2], ['c', 0], ['n', 1]];
  const wd = parts.map(([s, k]) => tw(s, k === 1 ? sup : size, true) + (k === 2 ? 2 * op : k === 1 ? 4 : 0));
  let cx = x - wd.reduce((a, b) => a + b, 0) / 2, svg = '', eq = 0;
  parts.forEach(([s, k], i) => {
    const pi = clamp(p * parts.length - i);
    const xx = cx + (k === 2 ? op : k === 1 ? 4 : 0);
    if (k === 2 && s === '=') eq = xx + tw(s, size, true) / 2;
    if (pi > 0) svg += chalkText(s, xx, k === 1 ? y - size * .36 : y, {size: k === 1 ? sup : size, p: pi});
    cx += wd[i];
  });
  return [svg, eq];
}

// „Beweis-Brücke“: 6 Blöcke, Block LUECKE fehlt/fällt; gold = goldener Ersatzblock (0..1)
const LUECKE = 3;
function bruecke(x0, y, s, o = {}) {
  let r = '';
  for (let i = 0; i < 6; i++) {
    let bx = i * 118, by = 0, rot = 0, op = 1;
    if (i === LUECKE) {
      const f = o.fall || 0;
      if (f >= 1 && !(o.gold > 0)) continue;
      if (o.gold > 0) { r += G(`translate(${bx + 52} ${35 - 150 * (1 - easeOut(o.gold))}) scale(${(.6 + .4 * o.gold).toFixed(3)})`, R(-52, -35, 104, 70, 10, K.gelb) + LN('M-30,-10 L30,-10 M-30,10 L20,10', 4)); continue; }
      by = 260 * easeIn(f); rot = 40 * f; op = 1 - f;
    }
    r += G(`translate(${bx + 52} ${by + 35}) rotate(${rot})`, R(-52, -35, 104, 70, 10, K.creme) + LN('M-30,-10 L30,-10 M-30,10 L20,10', 4), `opacity="${op.toFixed(2)}"`);
  }
  return G(`translate(${x0} ${y}) scale(${s.toFixed(3)})`, r, RIM);
}
// x-Mitte der Lücke für eine Brücke bei x0 mit Skalierung s
const lueckeX = (x0, s) => x0 + (LUECKE * 118 + 52) * s;

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 68, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 76, {size: 68, p: t < .05 ? 1 : prog(t, .05 + i * .5, .55)}));
    const tr = kw('hook', 'raetsel'), td = Math.min(kw('hook', 'dreissig'), b.end - 1.2);
    s += fig(WILES_KID, t, 210, .4 * pop(t, .05, .4), {...POSE.geben, lProp: buch(.55), expr: t > tr ? 'staunen' : 'freundlich'}, 1);
    s += frage(240, 880 + idle(t, 3, 5), pop(t, tr, .35), -10);
    if (t > td - .3) {
      s += chalkArrow(340, 1120, 590, 1120, prog(t, td - .3, .6));
      s += chalkText(T('jahre30'), 465, 1080, {size: 44, disp: false, anchor: 'middle', p: prog(t, td, .5)});
    }
    s += fig(WILES, t, 760, .56 * pop(t, td + .1, .4), {...POSE.zeigen, expr: 'lachen'}, 2);
    if (t > td + .5) s += chalkCheck(820, 720, prog(t, td + .5, .3), 1.3) + stern(700, 700, pop(t, td + .6, .3)) + stern(900, 860, pop(t, td + .7, .3));
    return s;
  },
  bib(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tw_ = kw('bib', 'wiles'), tb = kw('bib', 'bib'), tk = Math.min(kw('bib', 'buch'), b.end - .8);
    s += chalkText(T('kind'), X0, 430, {size: 44, disp: false, p: prog(t, tw_ - .1, .5)});
    s += chalkText(T('bib'), 660, 650, {size: 56, disp: false, anchor: 'middle', p: prog(t, tb - .1, .5)});
    const taken = t > tk - .4;
    s += G(`translate(660 ${FLOOR}) scale(${pop(t, b.start + .05, .4).toFixed(3)})`, regal(taken ? BUCH_I : -1), RIM);
    // Kind läuft zum Regal
    const kx = lerp(110, 330, easeInOut(prog(t, b.start + .1, Math.max(.5, tb - b.start))));
    const walk = t < tb ? Math.abs(Math.sin(t * 9)) * 10 : 0;
    const bk = REGAL[BUCH_I], sx = 660 + bk.x + bk.w / 2, sy = FLOOR + bk.y - bk.h / 2;
    if (t > tk - .4 && t < tk) {
      const f = easeInOut(prog(t, tk - .4, .4));
      s += G(`translate(${lerp(sx, kx + 60, f)} ${lerp(sy, FLOOR - 180, f) - 80 * Math.sin(f * Math.PI)}) rotate(${-360 * f})`, buch(.55, bk.col), RIM);
    }
    s += fig(WILES_KID, t, kx, .4, {...(t > tk ? POSE.geben : POSE.stehen), lProp: t > tk ? buch(.55, bk.col) : '', expr: t > tk ? 'staunen' : 'freundlich'}, 3, -walk);
    if (t > tk) s += stern(kx + 120, 900, pop(t, tk, .3)) + stern(kx - 40, 960, pop(t, tk + .1, .3));
    return s;
  },
  satz(t, b) {
    let s = chalkText(T('titel3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tsz = kw('satz', 'satz'), tj = kw('satz', 'jahre'), tn = Math.min(kw('satz', 'nie'), b.end - .8);
    const [fs, eq] = formel(CX, 580, 100, prog(t, b.start + .15, 1.2));
    s += fs;
    if (t > tsz + .6) s += chalkLine(`M${eq + 26},516 L${eq - 26},612`, prog(t, tsz + .6, .3), 10);
    s += chalkText(T('keine'), CX, 670, {size: 44, disp: false, anchor: 'middle', p: prog(t, tsz + .8, .6)});
    if (t > tj - .2) { s += chalkText(T('jahre'), CX, 750, {size: 44, disp: false, anchor: 'middle', p: prog(t, tj - .2, .6)}); s += chalkUnderline(260, 724, 770, prog(t, tj + .3, .4)); }
    s += G(`translate(650 1120) scale(${(1.5 * pop(t, b.start + .05, .4)).toFixed(3)}) rotate(${idle(t, 2, 2).toFixed(1)})`, offenesBuch(), RIM);
    if (t > tn - .2) s += chalkText(T('nie'), 650, 940, {size: 44, disp: false, anchor: 'middle', p: prog(t, tn - .2, .6)});
    s += fig(WILES_KID, t, 220, .44 * pop(t, b.start + .1, .4), {...(t > tn ? POSE.staunen : POSE.denken), expr: t > tn ? 'lachen' : 'denken'}, 4);
    if (t > tn + .3) s += stern(120, 900, pop(t, tn + .3, .3)) + stern(340, 860, pop(t, tn + .4, .3));
    return s;
  },
  geheim(t, b) {
    let s = chalkText(T('titel4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tp = kw('geheim', 'prof'), ts = kw('geheim', 'sieben'), th = Math.min(kw('geheim', 'heimlich'), b.end - .9);
    s += chalkText(T('prof'), X0, 430, {size: 44, disp: false, p: prog(t, tp - .1, .5)});
    // Jahreszähler 1986 → 1993
    const y = Math.round(lerp(1986, 1993, easeInOut(prog(t, ts - .2, Math.max(1, b.end - ts - .2)))));
    s += G(`translate(690 620) scale(${pop(t, b.start + .05, .35).toFixed(3)})`, chalkText(String(y), 0, 0, {size: 110, anchor: 'middle'}));
    // Schreibtisch mit wachsendem Papierstapel
    const n = Math.floor(lerp(2, 20, prog(t, b.start + .2, b.end - b.start - .2)));
    s += G(`translate(720 ${FLOOR})`, tisch() + G('translate(60 -200)', stapel(n)) + G('translate(-100 -200)', lampe(true)), RIM);
    if (t > th - .2) {
      s += chalkText(T('heimlich'), X0, 870, {size: 56, disp: false, p: prog(t, th - .2, .6)});
      s += G(`translate(240 ${760 + idle(t, 3, 4)}) rotate(-8) scale(${pop(t, th, .35).toFixed(3)})`, schloss(1), RIM);
    }
    s += fig(WILES, t, 240, .52 * pop(t, b.start + .1, .4), {...POSE.denken, expr: t > th ? 'zwinkern' : 'denken'}, 5);
    return s;
  },
  vortrag(t, b) {
    let s = chalkText(T('titel5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tt = kw('vortrag', 'tafel'), ta = Math.min(kw('vortrag', 'auf'), b.end - 1);
    s += G(`translate(600 800) scale(${(2.2 * pop(t, b.start + .05, .4)).toFixed(3)})`, tafel(1), RIM);
    // Kritzeleien des Vortrags, dann die Formel
    if (t < tt - .1) s += chalkLine('M380,700 L560,700 M380,750 L620,750 M380,800 L520,800 M380,850 L600,850', prog(t, b.start + .3, Math.max(.6, tt - b.start - .6)), 6);
    else {
      s += formel(600, 830, 84, prog(t, tt - .1, 1.1))[0];
      s += chalkUnderline(420, 780, 870, prog(t, tt + 1, .4));
    }
    if (t > ta - .2) s += chalkText(T('auf'), 600, 1225, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta - .2, .9)});
    s += fig(WILES, t, 190, .5 * pop(t, b.start + .1, .4), {...(t > ta ? POSE.stehen : t > tt - .4 ? POSE.zeigen : POSE.stehen), expr: t > ta ? 'zwinkern' : 'freundlich'}, 6);
    return s;
  },
  fehler(t, b) {
    let s = '';
    const tg = kw('fehler', 'gutachter'), tl = Math.min(kw('fehler', 'luecke'), b.end - .9);
    s += G(`translate(${CX} ${TITLE_Y + 10}) scale(${pop(t, b.start, .4).toFixed(3)})`, chalkText(T('jubel'), 0, 0, {size: 120, anchor: 'middle'}));
    for (let i = 0; i < 6; i++) s += stern(150 + i * 140 + (i % 2) * 30, 420 + (i % 3) * 30 + idle(t + i, 4, 6), pop(t, b.start + .1 + i * .08, .3) * (t > tl ? 0 : 1));
    s += bruecke(140, 560, 1, {fall: prog(t, tl, .7)});
    if (t > tl) {
      { const x = lueckeX(140, 1); s += chalkLine(`M${x + 84},595 A84,64 0 0 0 ${x - 84},595 A84,64 0 0 0 ${x + 84},595`, prog(t, tl + .1, .5), 8); }
      s += chalkText(T('luecke'), lueckeX(140, 1), 780, {size: 64, anchor: 'middle', p: prog(t, tl + .2, .4)});
    }
    if (t > tg - .2) s += chalkText(T('gutachter'), 740, 930, {size: 44, disp: false, anchor: 'middle', p: prog(t, tg - .2, .5)});
    s += fig(GUTACHTER, t, 740, .5 * pop(t, tg - .3, .4), {...POSE.geben, lProp: lupe(.8), expr: t > tl ? 'staunen' : 'denken'}, 7);
    s += fig(WILES, t, 220, .5 * pop(t, b.start + .05, .4), {...(t > tl ? POSE.staunen : POSE.stehen), expr: t > tl ? 'verwirrt' : 'lachen', schweiss: t > tl}, 8);
    return s;
  },
  taylor(t, b) {
    let s = chalkText(T('titel7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tt = kw('taylor', 'taylor'), ta = Math.min(kw('taylor', 'auf2'), b.end - .9);
    s += bruecke(196, 520, .8, {fall: 1});
    s += frage(lueckeX(196, .8), 660 + idle(t, 3, 5), pop(t, b.start + .2, .35));
    // zerknüllte Versuche sammeln sich am Boden
    const n = Math.floor(lerp(1, 9, prog(t, b.start + .2, b.end - b.start - .4)));
    for (let i = 0; i < n; i++) s += G(`translate(${400 + (i % 5) * 46 + (i > 4 ? 22 : 0)} ${FLOOR - 26 - (i > 4 ? 40 : 0)})`, knaeuel(24), RIM);
    if (t > tt - .2) s += chalkText(T('taylor'), 760, 920, {size: 44, disp: false, anchor: 'middle', p: prog(t, tt - .2, .5)});
    s += fig(TAYLOR, t, 760, .5 * pop(t, tt - .3, .4), {...POSE.denken, expr: 'denken'}, 9);
    if (t > ta - .1) s += chalkText(T('aufgeben'), 230, 920, {size: 56, anchor: 'middle', p: prog(t, ta - .1, .5)});
    s += fig(WILES, t, 230, .5 * pop(t, b.start + .05, .4), {...POSE.denken, expr: 'verwirrt', schweiss: t > ta, tilt: t > ta ? -10 : idle(t, 2, 4)}, 10);
    return s;
  },
  idee(t, b) {
    let s = chalkText(T('titel8'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const ti = kw('idee', 'idee'), ts = Math.min(kw('idee', 'schoen'), b.end - 1);
    const gold = prog(t, ti, .5);
    s += bruecke(140, 560, 1, {fall: 1, gold});
    if (gold >= 1) {
      s += chalkCheck(lueckeX(140, 1) - 30, 700, prog(t, ti + .5, .3), 1.2);
      s += stern(lueckeX(140, 1) - 80, 540, pop(t, ti + .5, .3)) + stern(lueckeX(140, 1) + 80, 550, pop(t, ti + .6, .3));
    }
    const bk = .8 * pop(t, ti - .2, .35);
    if (bk > 0) s += G(`translate(300 ${850 + idle(t, 5, 5)}) scale(${bk.toFixed(3)})`, bulb(1), RIM);
    if (t > ts - .2) s += chalkText(T('schoen'), X1, 940, {size: 56, disp: false, anchor: 'end', p: prog(t, ts - .2, .8)});
    s += fig(WILES, t, 300, .55 * pop(t, b.start + .05, .4), {...(t > ti ? POSE.staunen : POSE.denken), expr: t > ti ? 'lachen' : 'denken'}, 11);
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tf = kw('pointe', 'fields'), ta = kw('pointe', 'alt'), tp = Math.min(kw('pointe', 'plakette'), b.end - 1.5);
    s += G(`translate(290 ${730 + idle(t, 3, 4)}) scale(${(.9 * pop(t, tf - .3, .4)).toFixed(3)})`, medaille(1), RIM);
    s += chalkText(T('fields'), 290, 850, {size: 56, disp: false, anchor: 'middle', p: prog(t, tf - .1, .5)});
    if (t > ta - .1) {
      s += chalkCross(290, 730, 62, prog(t, ta - .1, .4));
      s += chalkText(T('alt'), 290, 910, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta + .2, .5)});
    }
    s += G(`translate(700 ${730 + idle(t + 1, 3, 4)}) rotate(4) scale(${(.95 * pop(t, tp - .2, .4)).toFixed(3)})`, plakette(1), RIM);
    if (t > tp) {
      s += chalkText(T('plakette'), 700, 880, {size: 44, disp: false, anchor: 'middle', p: prog(t, tp, .6)});
      s += stern(580, 620, pop(t, tp + .1, .3)) + stern(830, 640, pop(t, tp + .2, .3)) + stern(860, 800, pop(t, tp + .3, .3));
    }
    s += fig(WILES, t, 500, .42 * pop(t, b.start + .1, .4), {...(t > tp ? POSE.staunen : t > ta ? POSE.denken : POSE.stehen), expr: t > tp ? 'lachen' : t > ta ? 'verwirrt' : 'freundlich'}, 12, -60);
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  const td = Math.min(kw('hook', 'dreissig'), B.hook.end - 1.2);
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'raetsel'), 'hmm', .4); add(td + .1, 'sparkle', .5);
  add(B.bib.start, 'chalk'); add(Math.min(kw('bib', 'buch'), B.bib.end - .8) - .4, 'whoosh', .5); add(Math.min(kw('bib', 'buch'), B.bib.end - .8), 'sparkle', .4);
  add(B.satz.start, 'chalk'); add(kw('satz', 'satz') + .6, 'chalk', .6); add(Math.min(kw('satz', 'nie'), B.satz.end - .8), 'ding', .5);
  add(B.geheim.start, 'chalk'); add(kw('geheim', 'sieben') - .2, 'creak', .3); add(Math.min(kw('geheim', 'heimlich'), B.geheim.end - .9), 'zip', .5);
  add(B.vortrag.start, 'chalk'); add(kw('vortrag', 'tafel') - .1, 'chalk', .8); add(Math.min(kw('vortrag', 'auf'), B.vortrag.end - 1), 'ding', .5);
  add(B.fehler.start, 'sparkle', .6); add(kw('fehler', 'gutachter') - .3, 'pop', .5); add(Math.min(kw('fehler', 'luecke'), B.fehler.end - .9), 'thud', .6);
  add(B.taylor.start, 'chalk'); add(kw('taylor', 'taylor') - .3, 'pop', .5); add(Math.min(kw('taylor', 'auf2'), B.taylor.end - .9), 'hmm', .5);
  add(B.idee.start, 'chalk'); add(kw('idee', 'idee'), 'ding', .7); add(kw('idee', 'idee') + .5, 'sparkle', .5);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'alt') - .1, 'buzz', .4); add(Math.min(kw('pointe', 'plakette'), B.pointe.end - 1.5) - .2, 'coin', .6);
}
