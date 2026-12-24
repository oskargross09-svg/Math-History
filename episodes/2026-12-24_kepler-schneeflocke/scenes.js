// Folge: Keplers Schneeflocke – „Strena seu de nive sexangula“ (Prag, Neujahrsgabe 1611) für Wackher von Wackenfels.
// Wortspiel lat. nix (Schnee) / dt. Nix (nichts); Flocken auf dem Mantel auf der Karlsbrücke; Waben, Granatapfelkerne,
// Kanonenkugeln (Frage von Thomas Harriot) → Kepler-Vermutung (dichteste Kugelpackung ≈ 74 %); Beweis Thomas Hales 1998,
// formale Computerprüfung (Flyspeck) 2014.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (frühes 17. Jh.: dunkler Rock mit weissem Kragen; modern: Anzug)
const KEPLER = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.creme, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};
const WACK = {kleidung: 'anzug', farbe: K.rot, hose: K.gd, krawatte: K.creme, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'voll', bartFarbe: K.haarGrau};
const HALES = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarBraun, brille: true};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));
const figL = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : G(`translate(${2 * x} 0) scale(-1 1)`, fig(spec, t, x, s, pose, seed, dy));

// Titel, der immer in die Breite passt
function titel(txt, t, a, d = .5) {
  const size = Math.min(64, Math.floor(64 * 850 / tw(txt, 64, true)));
  return chalkText(txt, X0, TITLE_Y, {size, p: prog(t, a, d)});
}
// Text, der in maxW passt
function fitText(txt, x, y, size, maxW, o = {}) {
  const disp = o.disp !== false;
  const sz = Math.min(size, Math.floor(size * maxW / tw(txt, size, disp)));
  return chalkText(txt, x, y, {...o, size: sz});
}
const at = (x, y, s, inner, rot = 0) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`, inner, RIM);
const f1 = v => v.toFixed(1);

// ---------- Requisiten ----------
// Schneeflocke mit sechs Armen und Seitenästen, Mitte 0,0, Radius r
function flakeD(r) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    d += `M0,0 L${f1(r * c)},${f1(r * s)} `;
    [.5, .75].forEach((f, j) => {
      const bx = f * r * c, by = f * r * s, l = (j ? .2 : .3) * r;
      [-1, 1].forEach(sg => { const a2 = a + sg * Math.PI / 3.6; d += `M${f1(bx)},${f1(by)} L${f1(bx + l * Math.cos(a2))},${f1(by + l * Math.sin(a2))} `; });
    });
  }
  return d;
}
function flake(r, col = K.weiss) {
  const d = flakeD(r), w = Math.max(3, r * .1);
  return `<path d="${d}" fill="none" stroke="#111111" stroke-width="${f1(w + 7)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>` + C(0, 0, f1(Math.max(5, r * .14)), col, 3.5);
}
// Fallender Schnee im Bereich y0..y1
function snow(t, n, y0, y1, seed = 1, x0 = X0 + 20, x1 = X1 - 20) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const sp = 70 + (i % 5) * 18, h = y1 - y0;
    const y = y0 + ((t * sp + i * 173 + seed * 59) % h);
    const x = x0 + ((i * 211 + seed * 97) % (x1 - x0)) + Math.sin(t * 1.3 + i) * 14;
    const a = Math.min(clamp((y - y0) / 40), clamp((y1 - y) / 40));
    if (a <= 0) continue;
    s += G(`translate(${f1(x)} ${f1(y)}) rotate(${f1(t * 30 + i * 20)})`, flake(10 + (i % 3) * 4), `opacity="${a.toFixed(2)}"`);
  }
  return s;
}
// Geschenk: Schachtel, Boden-Mitte 0,0; lid = Deckel-Anhebung (px)
function geschenk(lid = 0, lrot = 0, la = 1) {
  let s = R(-80, -120, 160, 120, 8, K.rot) + R(-14, -120, 28, 120, 3, K.gelb, 4);
  if (la <= 0) return s;
  s += G(`translate(0 ${-lid}) rotate(${lrot} 0 -130)`,
    E(-26, -164, 30, 16, K.gelb, 4.5, 'transform="rotate(-25 -26 -164)"') + E(26, -164, 30, 16, K.gelb, 4.5, 'transform="rotate(25 26 -164)"') +
    R(-92, -150, 184, 36, 8, K.rot) + R(-14, -150, 28, 36, 3, K.gelb, 4) + C(0, -152, 11, K.gelb, 4), `opacity="${la.toFixed(2)}"`);
  return s;
}
const muenze = () => C(0, 0, 30, K.gelb) + C(0, 0, 19, 'none', 3.5);
// Buch mit Schneeflocke auf dem Deckel, Mitte 0,0
const buch = (fl = 0) => R(-80, -104, 160, 208, 10, K.creme) + R(-88, -110, 160, 208, 10, K.blau) + R(-88, -110, 24, 208, 8, K.braun, 4.5) +
  (fl > 0 ? G(`translate(6 -14) scale(${fl.toFixed(3)})`, flake(50)) : '');
// Sechseck (Spitze oben), Mitte cx,cy, Radius r
function hexD(cx, cy, r) {
  let d = '';
  for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; d += (k ? ' L' : 'M') + f1(cx + r * Math.cos(a)) + ',' + f1(cy + r * Math.sin(a)); }
  return d + ' Z';
}
// Bienenwabe: 7 Zellen; p = Anteil sichtbarer Zellen (0..1), t für Pop
function wabe(t, a) {
  const r = 52, w = r * Math.sqrt(3);
  const cells = [[0, 0], [w, 0], [-w, 0], [w / 2, -1.5 * r], [-w / 2, -1.5 * r], [w / 2, 1.5 * r], [-w / 2, 1.5 * r]];
  let s = '';
  cells.forEach(([x, y], i) => {
    const k = pop(t, a + i * .12, .3); if (k <= 0) return;
    s += G(`translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(3)})`, P(hexD(0, 0, r - 2), K.gelb, 5) + P(hexD(0, 0, r - 18), K.senf, 3.5));
  });
  return s;
}
// Granatapfel, aufgeschnitten, mit dicht gepackten Kernen
function granatapfel(t, a) {
  let s = P('M-24,-118 L-30,-150 L-10,-132 L0,-156 L10,-132 L30,-150 L24,-118 Z', K.rot, 4.5) + C(0, 0, 124, K.rot) + C(0, 0, 100, K.creme, 4);
  const r = 15, w = r * Math.sqrt(3);
  let i = 0;
  for (let row = -5; row <= 5; row++) {
    for (let col = -6; col <= 6; col++) {
      const x = col * w + (row % 2 ? w / 2 : 0), y = row * 1.5 * r;
      if (Math.hypot(x, y) > 82) continue;
      const k = pop(t, a + (i++ % 12) * .04, .25); if (k <= 0) continue;
      s += G(`translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(3)})`, P(hexD(0, 0, r - 1.5), K.zunge, 3));
    }
  }
  return s;
}
// Kugelstapel (Pyramide 4-3-2-1 von vorne), Boden-Mitte 0,0
function stapel(t, a, col, rr = 36) {
  let s = '', i = 0;
  [4, 3, 2, 1].forEach((n, row) => {
    for (let k = 0; k < n; k++) {
      const x = (k - (n - 1) / 2) * 2 * rr, y = -rr - row * rr * 1.75;
      const q = pop(t, a + i++ * .07, .3); if (q <= 0) continue;
      s += G(`translate(${f1(x)} ${f1(y)}) scale(${q.toFixed(3)})`, C(0, 0, rr, col) + (col === K.orange ? E(-10, -12, 9, 6, K.gelb, 0) : E(-12, -12, 9, 6, K.silber, 0)));
    }
  });
  return s;
}
// Bildschirm mit Rechenzeilen und grünen Häkchen, Mitte 0,0; p = Fortschritt
function monitor(p) {
  let s = P('M-44,150 L44,150 L66,196 L-66,196 Z', K.creme) + R(-210, -150, 420, 300, 16, K.creme) + R(-188, -128, 376, 256, 6, K.gd, 4);
  for (let i = 0; i < 6; i++) {
    const q = clamp(p * 6 - i); if (q <= 0) break;
    const y = -96 + i * 38;
    s += `<path d="M-160,${y} L${f1(-160 + 240 * q)},${y}" stroke="${K.gh}" stroke-width="10" stroke-linecap="round"/>`;
    if (q >= 1) s += `<path d="M112,${y - 2} l11,12 l22,-24" stroke="${K.gruen}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return s;
}
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));

// Prag im Hintergrund (Kreide, gedämpft)
const skyline = p => chalkLine('M330,900 L330,760 L360,730 L390,760 L390,900 M420,900 L420,700 L445,640 L470,700 L470,900 M500,900 L500,700 L525,640 L550,700 L550,900 M580,900 L580,780 L640,740 L700,780 L700,900', p, 7, K.gh);
// Karlsbrücke (Kreide): Fahrbahn bei y 1150, Bögen bis zum Boden, Turm rechts
function bruecke(p) {
  let d = 'M64,1150 L800,1150 M64,1172 L800,1172';
  for (let x = 64; x < 790; x += 184) d += ` M${x + 12},1262 Q${x + 92},1176 ${x + 172},1262`;
  d += ' M800,1262 L800,880 L850,800 L900,880 L900,1262 M830,960 L830,1010 M870,960 L870,1010';
  return chalkLine(d, p, 8);
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tg = Math.min(kw('hook', 'geld'), b.end - .9);
    // Geschenk wackelt, Münze wird durchgestrichen
    s += at(640, 1190, 1.35 * pop(t, .05, .4), geschenk(Math.abs(Math.sin(t * 5)) * 8), Math.sin(t * 4) * 4);
    s += at(760, 680 + idle(t, 2, 4), 1.6 * pop(t, tg - .2, .35), muenze());
    if (t > tg) s += chalkCross(760, 680, 62, prog(t, tg + .1, .4)) + frage(480, 820, pop(t, tg + .3, .3), -12) + frage(880, 880, pop(t, tg + .45, .3), 10);
    s += fig(KEPLER, t, 220, .58 * pop(t, .1, .4), {...POSE.stehen, expr: t > tg ? 'verwirrt' : 'denken'}, 1);
    return s;
  },
  prag(t, b) {
    let s = titel(T('ort'), t, b.start);
    const tk = kw('prag', 'kepler'), tg = kw('prag', 'geschenk'), tw2 = Math.min(kw('prag', 'wack'), b.end - 1);
    s += fitText(T('kepler'), X0, 430, 44, 856, {disp: false, p: prog(t, tk - .2, .6)});
    s += skyline(prog(t, b.start + .05, 1));
    s += snow(t, 7, 660, 1100, 2);
    s += at(CX, 1220, .8 * pop(t, tg - .2, .4), geschenk(0));
    if (t > tg) s += frage(CX, 1020, pop(t, tg + .1, .3), 6);
    s += fitText(T('wack'), X1, 560, 44, 520, {disp: false, anchor: 'end', p: prog(t, tw2 - .1, .5)});
    s += chalkText(T('freund'), X1, 606, {size: 34, disp: false, anchor: 'end', p: prog(t, tw2 + .3, .4)});
    s += fig(KEPLER, t, 200, .6 * pop(t, b.start + .05, .4), {...(t > tg ? POSE.zeigenSeite : POSE.stehen), expr: t > tg ? 'denken' : 'freundlich'}, 1);
    s += figL(WACK, t, 790, .6 * pop(t, tw2 - .2, .4), {...POSE.stehen, expr: 'freundlich'}, 2);
    return s;
  },
  flocke(t, b) {
    let s = titel(T('titel3'), t, b.start);
    const tm = kw('flocke', 'mantel'), te = Math.min(kw('flocke', 'ecken'), b.end - 1.4);
    s += bruecke(prog(t, b.start + .05, .8));
    s += snow(t, 9, 420, 1130, 3, X0 + 20, 780);
    // Kepler geht über die Brücke und bleibt stehen
    const kx = lerp(140, 320, easeInOut(prog(t, b.start, tm - b.start)));
    const s0 = .55, coatY = 1150 - 180 * s0;
    s += fig(KEPLER, t, kx, s0 * pop(t, b.start + .05, .4), {...(t > te ? POSE.staunen : POSE.stehen), expr: t > tm ? 'staunen' : 'freundlich'}, 3, -112);
    // eine Flocke landet auf dem Mantel
    const fy = lerp(560, coatY, easeInOut(prog(t, tm - 1, 1)));
    s += at(kx + 12 + Math.sin(t * 3) * 10 * (1 - prog(t, tm - .2, .2)), fy, 1, flake(16, K.weiss));
    // Lupe: grosse Flocke mit nummerierten Ecken
    const cx = 610, cy = 650, r = 110;
    if (t > tm) {
      s += chalkLine(`M${f1(kx + 30)},${f1(coatY - 10)} L${cx - 70},${cy + 120}`, prog(t, tm, .3), 5, K.gh);
      s += at(cx, cy, pop(t, tm + .2, .4), flake(r, K.wasser), t * 8);
    }
    if (t > te - .6) {
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - Math.PI / 2 + t * 8 * Math.PI / 180;
        s += chalkText(String(k + 1), cx + (r + 38) * Math.cos(a), cy + (r + 38) * Math.sin(a) + 14, {size: 44, disp: false, anchor: 'middle', p: prog(t, te - .6 + k * .12, .2)});
      }
    }
    if (t > te) s += chalkText(T('ecken'), X0, 640, {size: 72, p: prog(t, te + .1, .4)}) + chalkUnderline(X0, X0 + Math.min(330, tw(T('ecken'), 72, true)), 664, prog(t, te + .5, .3));
    return s;
  },
  nix(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const ti = kw('nix', 'idee'), tl = kw('nix', 'latein'), td = kw('nix', 'nixd'), tn = Math.min(kw('nix', 'nichts'), b.end - .9);
    s += chalkText(T('lat'), X0, 520, {size: 44, disp: false, p: prog(t, tl - .3, .4)});
    s += fitText(T('lat2'), X0, 620, 88, 600, {p: prog(t, tl, .6)});
    s += at(800, 590 + idle(t, 2, 4), pop(t, tl + .3, .4), flake(70, K.wasser), t * 10);
    s += chalkText(T('deu'), X0, 760, {size: 44, disp: false, p: prog(t, td - .3, .4)});
    s += fitText(T('deu2'), X0, 860, 88, 600, {p: prog(t, td, .6)});
    // „nichts“: leerer Kreis, durchgestrichen
    s += chalkLine('M860,830 A60,60 0 1 0 740,830 A60,60 0 1 0 860,830', prog(t, tn - .2, .4)) + chalkLine('M752,896 L848,764', prog(t, tn + .1, .3));
    if (t > tn) s += stern(560, 960, pop(t, tn + .2, .3)) + stern(680, 1010, pop(t, tn + .35, .3));
    s += at(340, 990 + idle(t, 2, 4), .75 * pop(t, ti - .1, .35), bulb(1));
    s += fig(KEPLER, t, 220, .45 * pop(t, b.start + .05, .4), {...(t > tn ? POSE.zeigen : POSE.denken), expr: t > tn ? 'lachen' : t > ti ? 'staunen' : 'denken'}, 4);
    return s;
  },
  buch(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const ts = kw('buch', 'schenkt2'), tb = kw('buch', 'buechlein'), tf = Math.min(kw('buch', 'flocke'), b.end - .9);
    s += fitText(T('buchtitel'), X0, 440, 44, 856, {disp: false, p: prog(t, tb - .1, .7)});
    s += fitText(T('buchsub'), X0, 492, 34, 856, {disp: false, p: prog(t, tb + .4, .7)});
    const lid = 160 * easeOut(prog(t, tb - .3, .4));
    s += at(CX, 1210, pop(t, b.start + .05, .4), geschenk(lid, -25 * prog(t, tb - .3, .4), 1 - prog(t, tb, .3)));
    // Buch steigt aus der Schachtel
    const by = lerp(1130, 810, easeOut(prog(t, tb - .1, .7)));
    if (t > tb - .1) s += at(CX, by + idle(t, 2, 4) * prog(t, tb + .6, .2), 1.05 * clamp(prog(t, tb - .1, .15) * 1.4), buch(pop(t, tf, .35)));
    if (t > tf) s += stern(CX - 140, 700, pop(t, tf + .1, .3)) + stern(CX + 150, 760, pop(t, tf + .25, .3));
    s += fig(KEPLER, t, 180, .5 * pop(t, b.start + .05, .4), {...(t > ts ? POSE.zeigenSeite : POSE.stehen), expr: 'zwinkern'}, 5);
    s += figL(WACK, t, 800, .5 * pop(t, b.start + .15, .4), {...(t > tf ? POSE.staunen : POSE.stehen), expr: t > tf ? 'lachen' : 'freundlich'}, 6);
    return s;
  },
  waben(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const tw0 = kw('waben', 'waben'), tg = kw('waben', 'granat'), te = Math.min(kw('waben', 'eng'), b.end - 1.3);
    s += at(250, 720, 1, wabe(t, tw0 - .3));
    s += fitText(T('wabe'), 250, 920, 44, 340, {disp: false, anchor: 'middle', p: prog(t, tw0, .4)});
    s += at(720, 740 + idle(t, 2, 3), pop(t, tg - .3, .4), granatapfel(t, tg));
    s += fitText(T('granat'), 720, 920, 44, 360, {disp: false, anchor: 'middle', p: prog(t, tg + .1, .5)});
    if (t > te) {
      const q = prog(t, te, .4);
      s += chalkArrow(540, 740, 580, 740, q, 7) + chalkArrow(900, 740, 860, 740, q, 7) + chalkArrow(720, 560, 720, 590, q, 7);
      s += chalkText(T('eng'), 720, 990, {size: 34, disp: false, anchor: 'middle', p: prog(t, te + .2, .4)});
    }
    s += fig(KEPLER, t, CX, .4 * pop(t, b.start + .05, .4), {...POSE.denken, expr: t > te ? 'staunen' : 'denken'}, 7);
    return s;
  },
  kugeln(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const tk = kw('kugeln', 'kanone'), td = kw('kugeln', 'dicht'), to = kw('kugeln', 'orangen'), tp = Math.min(kw('kugeln', 'prozent'), b.end - 1.2);
    s += fitText(T('harriot'), X0, 430, 34, 856, {disp: false, p: prog(t, b.start + .1, .8)});
    s += at(250, 900, 1, stapel(t, tk - .4, K.metall));
    s += fitText(T('kanone'), 250, 980, 44, 340, {disp: false, anchor: 'middle', p: prog(t, tk, .4)});
    if (t > td) s += frage(CX, 760, pop(t, td, .3), 8);
    s += at(730, 900, 1, stapel(t, to - .3, K.orange));
    s += fitText(T('orange'), 730, 980, 44, 360, {disp: false, anchor: 'middle', p: prog(t, to, .5)});
    if (t > tp - .2) {
      s += chalkText(T('prozent'), CX, 1150, {size: 120, anchor: 'middle', p: prog(t, tp - .2, .5)});
      s += chalkText(T('raum'), CX, 1228, {size: 44, disp: false, anchor: 'middle', p: prog(t, tp + .3, .5)});
      s += stern(780, 1080, pop(t, tp + .5, .3)) + stern(200, 1100, pop(t, tp + .65, .3));
    }
    return s;
  },
  beweis(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const tv = kw('beweis', 'vermutung'), th = kw('beweis', 'hales'), tc = Math.min(kw('beweis', 'computer'), b.end - 1.2);
    s += chalkText(T('vermutung'), X0, 430, {size: 44, disp: false, p: prog(t, tv - .2, .5)});
    s += chalkText(T('hales'), 220, 880, {size: 44, disp: false, anchor: 'middle', p: prog(t, th, .4)});
    s += at(650, 880 + idle(t, 2, 3), .95 * pop(t, th + .2, .4), monitor(prog(t, th + .5, Math.max(.5, tc - th - .3))));
    s += fig(HALES, t, 220, .58 * pop(t, b.start + .05, .4), {...(t > tc ? POSE.zeigenSeite : POSE.stehen), expr: t > tc ? 'lachen' : 'freundlich'}, 8);
    if (t > tc) s += stern(860, 680, pop(t, tc, .3)) + stern(440, 720, pop(t, tc + .15, .3));
    return s;
  },
  pointe(t, b) {
    let s = titel(T('titel9'), t, b.start, .4);
    const tp = kw('pointe', 'pruef'), tn = Math.min(kw('pointe', 'nichts2'), b.end - 2.8), tj = Math.min(kw('pointe', 'jahre'), b.end - 1.4);
    s += fitText(T('pruef'), X0, 450, 48, 760, {disp: false, p: prog(t, tp - .2, .7)});
    if (t > tp + .6) s += chalkCheck(X0 + Math.min(760, tw(T('pruef'), 48, false)) + 20, 432, prog(t, tp + .6, .3));
    s += snow(t, 8, 500, 1190, 5);
    // Zeitstrahl 1611 → 2014
    const tl = prog(t, tn, .9);
    s += chalkArrow(110, 700, 880, 700, tl);
    s += chalkText(T('j1'), 110, 660, {size: 56, disp: false, p: prog(t, tn - .1, .3)});
    s += chalkText(T('j2'), 880, 660, {size: 56, disp: false, anchor: 'end', p: prog(t, tn + .7, .3)});
    s += at(200, 900, .9 * pop(t, b.start + .1, .4), geschenk(Math.abs(Math.sin(t * 4)) * 6));
    s += at(150, 560, pop(t, tn, .4), flake(34, K.wasser), t * 20);
    if (t > tj) {
      s += fitText(T('fast'), 600, 960, 88, 560, {anchor: 'middle', p: prog(t, tj, .5)});
      s += chalkUnderline(380, 820, 990, prog(t, tj + .5, .4)) + stern(860, 860, pop(t, tj + .6, .3)) + stern(370, 860, pop(t, tj + .75, .3));
    }
    s += at(640, 1110 + idle(t, 2, 4), .8 * pop(t, b.start + .2, .4), buch(1));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'geld'), B.hook.end - .9) + .1, 'buzz', .4);
  add(B.prag.start, 'chalk'); add(kw('prag', 'geschenk') - .2, 'pop', .5); add(Math.min(kw('prag', 'wack'), B.prag.end - 1) - .2, 'pop', .5);
  add(B.flocke.start + .05, 'chalk', .6); add(kw('flocke', 'mantel') + .2, 'sparkle', .5); add(Math.min(kw('flocke', 'ecken'), B.flocke.end - 1.4) + .1, 'ding', .5);
  add(kw('nix', 'idee') - .1, 'ding', .5); add(kw('nix', 'latein'), 'chalk', .5); add(Math.min(kw('nix', 'nichts'), B.nix.end - .9) + .2, 'boing', .45);
  add(kw('buch', 'buechlein') - .3, 'whoosh', .5); add(Math.min(kw('buch', 'flocke'), B.buch.end - .9), 'sparkle', .5);
  add(kw('waben', 'waben') - .3, 'plop', .45); add(kw('waben', 'granat') - .3, 'pop', .5); add(Math.min(kw('waben', 'eng'), B.waben.end - .8), 'zip', .35);
  add(kw('kugeln', 'kanone') - .4, 'thud', .45); add(kw('kugeln', 'orangen') - .3, 'plop', .45); add(Math.min(kw('kugeln', 'prozent'), B.kugeln.end - 1.2) - .2, 'chalk', .6);
  add(kw('beweis', 'hales') + .2, 'pop', .5); add(Math.min(kw('beweis', 'computer'), B.beweis.end - 1.2), 'ding', .5);
  add(kw('pointe', 'pruef') + .6, 'ding', .4); add(Math.min(kw('pointe', 'nichts2'), B.pointe.end - 2.8), 'chalk', .5); add(Math.min(kw('pointe', 'jahre'), B.pointe.end - 1.4), 'chime', .5);
}
