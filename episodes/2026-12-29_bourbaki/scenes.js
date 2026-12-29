// Folge: Nicolas Bourbaki – der berühmte Mathematiker, den es nie gab.
// Café Capoulade, Paris, 10.12.1934 · Name nach General Bourbaki (1870/71) und Studentenstreich („Satz von Bourbaki“)
// Éléments ab 1939, über 7000 Seiten · Mitglieder sollten mit 50 aufhören · Ralph Boas → empörter Brief → „B.O.A.S. ist nur ein Akronym“.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (1930er/1870er), keine Porträts.
const WEIL = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.blau, haar: 'kurz', haarFarbe: K.haarDunkel, brille: true};
const CARTAN = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, krawatte: K.senf, haar: 'kurz', haarFarbe: K.haarBraun};
const BOAS = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.gelb, haar: 'kurz', haarFarbe: K.haarBraun, brille: true};
const GENERAL = {kleidung: 'anzug', farbe: K.blau, hose: K.rot, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'voll', bartFarbe: K.haarGrau};
const STUDENT = {kleidung: 'anzug', farbe: K.senf, hose: K.gd, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'gross', bartFarbe: K.haarGrau}; // mit falschem Bart verkleidet
// Képi (Figuren-Koordinaten)
const KEPI = P('M136,104 L152,30 Q200,20 248,30 L264,104 Z', K.rot) + R(126, 84, 148, 26, 8, K.blau, 5) + P('M122,108 Q200,122 278,108 L282,118 Q200,134 118,118 Z', '#111111', 3) + C(200, 97, 7, K.gelb, 3);

const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));
const figL = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : G(`translate(${2 * x} 0) scale(-1 1)`, fig(spec, t, x, s, pose, seed, dy));

function titel(txt, t, a, d = .5) {
  const size = Math.min(64, Math.floor(64 * 850 / tw(txt, 64, true)));
  return chalkText(txt, X0, TITLE_Y, {size, p: prog(t, a, d)});
}
function fitText(txt, x, y, size, maxW, o = {}) {
  const disp = o.disp !== false;
  const sz = Math.min(size, Math.floor(size * maxW / tw(txt, size, disp)));
  return chalkText(txt, x, y, {...o, size: sz});
}
const at = (x, y, s, inner, rot = 0) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`, inner, RIM);
const f1 = v => v.toFixed(1);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
const ausruf = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('!', 0, 0, {size: 110, anchor: 'middle'}));
function stern5(r = 22) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? ' L' : 'M') + f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)); }
  return P(d + ' Z', K.gelb, 4);
}
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, stern5(20), RIM);

// ---------- Der „Geist“: gestrichelte Kreide-Umrissfigur mit ? im Gesicht ----------
function geistInner() {
  const st = `fill="none" stroke="${K.weiss}" stroke-width="8" stroke-dasharray="22 16" stroke-linecap="round" stroke-linejoin="round"`;
  return `<g filter="url(#chalkL)">` +
    `<ellipse cx="200" cy="165" rx="95" ry="88" ${st}/>` +
    `<path d="M142,262 Q200,248 258,262 L272,486 Q200,500 128,486 Z" ${st}/>` +
    `<path d="M165,492 L165,548 M235,492 L235,548 M142,280 Q108,340 116,404 M258,280 Q292,340 284,404" ${st}/>` +
    `</g>` + chalkText('?', 200, 205, {size: 120, anchor: 'middle'});
}
const geist = (x, y, s, a = 1) => (s <= 0 || a <= 0) ? '' : `<g opacity="${clamp(a).toFixed(3)}" transform="translate(${f1(x - 200 * s)} ${f1(y - 560 * s)}) scale(${s.toFixed(3)})">${geistInner()}</g>`;

// ---------- Requisiten ----------
// liegendes Buch, Boden-Mitte 0,0
const buchFlach = (w, th, col) => R(-w / 2, -th, w, th, 5, col, 4.5) + R(w / 2 - 20, -th + 6, 12, th - 12, 3, '#ffffff', 3);
// stehendes Buch (Cover), Mitte 0,0
const buchCover = (col = K.rot) => R(-80, -110, 160, 220, 8, col) + R(-80, -110, 22, 220, 6, K.braun, 4.5) + R(-40, -70, 96, 46, 6, K.creme, 4) + LN('M-30,-54 L46,-54 M-30,-40 L30,-40', 3.5);
// aufgeschlagenes Lexikon, Mitte 0,0 (Breite 340); wp = Schreibfortschritt 0..1
function lexikon(wp = 0) {
  let s = P('M0,-6 Q-80,-34 -170,-14 L-170,106 Q-80,86 0,112 Z', K.pergament) + P('M0,-6 Q80,-34 170,-14 L170,106 Q80,86 0,112 Z', K.pergament);
  const ls = ['M-150,12 L-24,16', 'M-150,40 L-24,44', 'M-150,68 L-60,72', 'M24,16 L150,12', 'M24,44 L150,40', 'M24,72 L110,68'];
  ls.forEach((d, i) => s += chalkLine(d, clamp(wp * ls.length - i), 6, K.gd));
  return s;
}
// Café-Tisch (Platte bei 0,0, Fuss bei 182) und Tasse
const tisch = () => R(-14, 0, 28, 176, 6, K.braun) + E(0, 180, 70, 12, K.braun) + E(0, 0, 180, 24, K.holz);
const tasse = () => P('M26,-30 Q48,-26 26,-8', 'none', 6) + P('M-26,-40 L26,-40 L20,0 L-20,0 Z', K.weiss) + E(0, 2, 40, 8, K.weiss, 4);
const dampf = (x, y, t, p) => p <= 0 ? '' : chalkLine(`M${x},${y} q-12,-20 0,-40 q12,-20 0,-40`, p, 6, K.gh) + '';
// Briefumschlag und Brief, Mitte 0,0
const umschlag = () => R(-110, -70, 220, 140, 8, K.creme) + LN('M-110,-70 L0,12 L110,-70', 4.5);
const brief = () => R(-150, -190, 300, 380, 6, K.pergament) + LN('M-110,-140 L110,-140 M-110,-100 L90,-100 M-110,-60 L110,-60 M-110,-20 L60,-20 M-110,20 L100,20', 4);
// Tafel-Kritzelei (Tafelkoordinaten)
const kritzel = p => chalkLine('M-90,-44 q14,-16 28,0 t28,0 M-30,-40 L10,-40 M24,-48 L24,-32 M16,-40 L32,-40 M46,-46 q14,12 0,24 M64,-40 L92,-40', p, 4);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tb = Math.min(kw('hook', 'beruehmt'), b.end - 1.6), tn = Math.min(kw('hook', 'nicht'), b.end - .8);
    // Flackern, sobald klar ist: den gab es gar nicht
    const fl = t > tn ? .55 + .45 * Math.abs(Math.sin((t - tn) * 9)) : 1;
    s += geist(CX, FLOOR + idle(t, 2, 4), .78 * pop(t, .05, .45), fl);
    if (t > tb) s += stern(270, 760, pop(t, tb, .3)) + stern(730, 700, pop(t, tb + .12, .3)) + stern(780, 960, pop(t, tb + .24, .3)) + stern(220, 1020, pop(t, tb + .36, .3));
    if (t > tn) s += frage(160, 700 + idle(t, 2, 6), pop(t, tn, .3) * .7, -12) + frage(850, 820 + idle(t + 1, 2, 6), pop(t, tn + .15, .3) * .7, 12);
    return s;
  },
  cafe(t, b) {
    let s = titel(T('titel2'), t, b.start, .5);
    const tj = kw('cafe', 'junge'), tc = Math.min(kw('cafe', 'cafe'), b.end - 1.2);
    if (t > tc) s += chalkText(T('cafe'), CX, 520, {size: 56, disp: false, anchor: 'middle', p: prog(t, tc, .6)}) + chalkUnderline(CX - 190, CX + 190, 545, prog(t, tc + .5, .3));
    s += at(CX, 1080, pop(t, b.start + .05, .4), tisch());
    s += at(CX - 60, 1074, pop(t, b.start + .2, .35), tasse());
    s += at(CX + 64, 1074, pop(t, b.start + .3, .35), G('scale(-1 1)', tasse()));
    s += dampf(CX - 60, 1020, t, prog(t, b.start + .5, .8)) + dampf(CX + 64, 1020, t, prog(t, b.start + .7, .8));
    const ta = tj - .2;
    s += fig(WEIL, t, 200, .55 * pop(t, ta, .4), {...(t > tc ? POSE.zeigenSeite : POSE.stehen), expr: t > tc ? 'lachen' : 'freundlich'}, 1);
    s += figL(CARTAN, t, 790, .55 * pop(t, ta + .15, .4), {...POSE.stehen, expr: t > tc + .4 ? 'lachen' : 'freundlich'}, 2);
    return s;
  },
  plan(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const tl = kw('plan', 'lehrbuch'), tr = Math.min(kw('plan', 'riesen'), b.end - 2), tg = Math.min(kw('plan', 'ganze'), b.end - 1);
    // ein Lehrbuch …
    const sb = pop(t, tl - .15, .35) * (1 - prog(t, tr, .3));
    s += at(640, 880, sb, buchCover(K.rot), -6);
    if (sb > .5) s += chalkText(T('lehrbuch'), 640, 1060, {size: 44, disp: false, anchor: 'middle', p: prog(t, tl, .4)});
    // … wird ein Riesenwerk
    const cols = [K.rot, K.blau, K.gruen, K.senf, K.orange, K.wasser];
    const n = t > tr ? Math.floor(13 * easeOut(prog(t, tr, 1.1))) : 0;
    let st = '';
    for (let i = 0; i < n; i++) st += G(`translate(${f1(Math.sin(i * 2.1) * 14)} ${-i * 36})`, buchFlach(300 - (i % 3) * 16, 36, cols[i % cols.length]));
    if (n) s += `<g transform="translate(640 ${FLOOR})" ${RIM}>${st}</g>`;
    if (t > tg) s += fitText(T('ganze'), 640, 760, 56, 500, {anchor: 'middle', p: prog(t, tg, .5)});
    s += fig(WEIL, t, 230, .58 * pop(t, b.start + .05, .4), {...(t > tg ? POSE.staunen : POSE.zeigen), expr: t > tg ? 'staunen' : 'freundlich'}, 3);
    return s;
  },
  name(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const ti = kw('name', 'einzig'), tn = Math.min(kw('name', 'name'), b.end - 1.4);
    s += fig(WEIL, t, 170, .5 * pop(t, b.start + .05, .4), {...(t > ti ? POSE.zeigenSeite : POSE.stehen), expr: t > tn ? 'zwinkern' : 'freundlich'}, 4);
    s += figL(CARTAN, t, 815, .5 * pop(t, b.start + .15, .4), {...(t > ti ? POSE.zeigenSeite : POSE.stehen), expr: t > tn ? 'lachen' : 'freundlich'}, 5);
    s += geist(CX, FLOOR + idle(t, 2, 4), .62 * pop(t, ti, .45), t > tn ? 1 : .6);
    if (t > tn) s += chalkText(T('name'), CX, 600, {size: 88, anchor: 'middle', p: prog(t, tn, .7)}) + chalkUnderline(CX - 320, CX + 320, 630, prog(t, tn + .6, .3));
    if (t > tn + .7) s += stern(140, 520, pop(t, tn + .7, .3)) + stern(850, 500, pop(t, tn + .85, .3));
    return s;
  },
  general(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const tg = kw('general', 'general'), ts = Math.min(kw('general', 'student'), b.end - 3), tz = Math.min(kw('general', 'satz'), b.end - 1.2);
    s += fig(GENERAL, t, 210, .52 * pop(t, b.start + .05, .4), {...POSE.stehen, expr: t > tz ? 'verwirrt' : 'freundlich', above: KEPI}, 6);
    if (t > tg) s += chalkText(T('general'), X0, 470, {size: 44, disp: false, p: prog(t, tg, .5)}) + chalkText(T('krieg'), X0, 520, {size: 34, disp: false, color: K.gh, p: prog(t, tg + .4, .4)});
    if (t > ts - .1) {
      const inner = kritzel(prog(t, ts, .8) * (t > tz ? 0 : 1)) +
        (t > tz ? chalkText(T('satz1'), 0, -10, {size: 40, anchor: 'middle', p: prog(t, tz, .4)}) + chalkText(T('satz2'), 0, 38, {size: 40, anchor: 'middle', p: prog(t, tz + .3, .4)}) : '');
      s += at(560, 690, 1.15 * pop(t, ts - .1, .35), tafel(1, inner));
    }
    s += figL(STUDENT, t, 790, .52 * pop(t, ts, .4), {...POSE.zeigen, expr: t > tz ? 'zwinkern' : 'freundlich'}, 7);
    if (t > tz + .6) s += stern(790, 600, pop(t, tz + .6, .3)) + stern(330, 640, pop(t, tz + .75, .3));
    return s;
  },
  buecher(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const tb = kw('buecher', 'buecher'), ts = Math.min(kw('buecher', 'seiten'), b.end - 3), tf = Math.min(kw('buecher', 'fuenfzig'), b.end - 1.4);
    const cols = [K.blau, K.rot, K.gruen, K.senf, K.orange, K.wasser];
    const n = Math.floor(14 * easeOut(prog(t, tb - .3, 1.6)));
    let st = '';
    for (let i = 0; i < n; i++) st += G(`translate(${f1(Math.sin(i * 1.7) * 12)} ${-i * 36})`, buchFlach(280 - (i % 2) * 20, 36, cols[i % cols.length]));
    if (n) s += `<g transform="translate(300 ${FLOOR})" ${RIM}>${st}</g>`;
    if (t > ts) {
      const done = t > ts + 1.2;
      const v = Math.round(7000 * easeOut(prog(t, ts, 1.2)));
      s += chalkText(String(v) + (done ? '+' : ''), 690, 720, {size: 120, anchor: 'middle'});
      s += chalkText(T('seiten'), 690, 790, {size: 56, disp: false, anchor: 'middle', p: prog(t, ts + .2, .4)});
    }
    if (t > tf) s += fitText(T('regel'), 690, 950, 64, 430, {anchor: 'middle', p: prog(t, tf, .5)}) + chalkUnderline(500, 880, 975, prog(t, tf + .5, .3));
    const wPose = t > tf ? {...POSE.zeigen, lE: -38 + Math.sin(t * 9) * 16} : POSE.stehen;
    s += fig(WEIL, t, 730, .4 * pop(t, b.start + .05, .4), {...wPose, expr: t > tf ? 'lachen' : t > ts + 1.2 ? 'staunen' : 'freundlich'}, 8);
    return s;
  },
  boas(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const tl = kw('boas', 'lexikon'), tg = Math.min(kw('boas', 'gruppe'), b.end - 1.2);
    s += fig(BOAS, t, 200, .55 * pop(t, b.start + .05, .4), {...(t > tg ? POSE.zeigenSeite : POSE.denken), expr: t > tg ? 'zwinkern' : 'denken'}, 9);
    if (t > tl - .1) {
      s += at(630, 1080, 1.2 * pop(t, tl - .1, .35), lexikon(prog(t, tl + .2, tg - tl)));
      s += chalkText(T('lexikon'), 630, 1250, {size: 34, disp: false, anchor: 'middle', p: prog(t, tl, .4)});
    }
    if (t > tg) s += fitText(T('gruppe'), 610, 820, 64, 560, {anchor: 'middle', p: prog(t, tg, .5)}) + chalkUnderline(370, 850, 845, prog(t, tg + .5, .3));
    return s;
  },
  brief(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const tb = Math.min(kw('brief', 'brief'), b.end - 2.6), tu = Math.min(kw('brief', 'unter'), b.end - 1.6);
    const open = tb + .6;
    s += fig(BOAS, t, 200, .55 * pop(t, b.start + .05, .4), {...(t > open ? POSE.staunen : POSE.stehen), expr: t > open ? 'staunen' : 'freundlich', schweiss: t > tu + .8}, 10);
    if (t > tb - .3 && t < open) {
      const q = easeOut(prog(t, tb - .3, .6));
      s += at(lerp(1060, 640, q), 860 - Math.sin(q * Math.PI) * 120, 1, umschlag(), lerp(30, -4, q));
    }
    if (t > open) {
      s += at(640, 900, pop(t, open, .35), brief(), -3);
      if (t > tu) s += G('rotate(-3 640 900)', chalkText(T('sign'), 600, 1040, {size: 40, color: K.gd, anchor: 'middle', p: prog(t, tu, .6)}));
      if (t > tu + .7) s += at(752, 1068, pop(t, tu + .7, .3), C(0, 0, 26, K.rot, 5) + LN('M-10,-8 L10,8 M10,-8 L-10,8', 4));
      s += ausruf(860, 700 + idle(t, 3, 5), pop(t, open + .2, .3) * .8, 12) + ausruf(420, 650 + idle(t + 1, 3, 5), pop(t, open + .35, .3) * .7, -12);
    }
    return s;
  },
  geruecht(t, b) {
    let s = titel(T('titel9'), t, b.start, .4);
    const tg = kw('geruecht', 'geruecht'), tgi = Math.min(kw('geruecht', 'gibt'), b.end - 2.4), ta = Math.min(kw('geruecht', 'abk'), b.end - 1.2);
    // Bourbaki-Geist flüstert das Gerücht
    s += geist(770, FLOOR - 46 + idle(t, 2, 4), .42 * pop(t, b.start + .1, .4), .9);
    if (t > tg) s += chalkLine('M680,1010 q-30,-10 -60,0', prog(t, tg, .3), 7) + chalkLine('M684,1040 q-40,0 -76,14', prog(t, tg + .15, .3), 7);
    // Boas verblasst zum Geist
    const fade = prog(t, tgi, .8);
    if (fade < 1) s += `<g opacity="${(1 - fade * .85).toFixed(3)}">` + fig(BOAS, t, 240, .5 * pop(t, b.start + .05, .4), {...POSE.staunen, expr: t > tgi ? 'verwirrt' : 'staunen'}, 11, -46) + '</g>';
    if (t > tgi) s += geist(240, FLOOR - 46 + idle(t + 11, 2, 2), .5, fade);
    // B. O. A. S.
    if (t > ta) {
      const ch = T('akronym').match(/[A-Z]\.?/g) || [];
      ch.forEach((c, i) => s += at(380 + i * 135, 620, pop(t, ta + i * .15, .3), chalkText(c, 0, 40, {size: 120, anchor: 'middle'}), (i % 2 ? 5 : -5)));
    }
    return s;
  },
};

// Soundeffekte
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'beruehmt'), B.hook.end - 1.6), 'sparkle', .5); add(Math.min(kw('hook', 'nicht'), B.hook.end - .8), 'hmm', .45);
  add(B.cafe.start + .05, 'chalk', .5); add(B.cafe.start + .2, 'plop', .4); add(kw('cafe', 'junge') - .2, 'pop', .5);
  add(kw('plan', 'lehrbuch') - .15, 'pop', .5); add(Math.min(kw('plan', 'riesen'), B.plan.end - 2), 'thud', .45); add(Math.min(kw('plan', 'ganze'), B.plan.end - 1), 'chalk', .5);
  add(kw('name', 'einzig'), 'whoosh', .4); add(Math.min(kw('name', 'name'), B.name.end - 1.4), 'chalk', .6); add(Math.min(kw('name', 'name'), B.name.end - 1.4) + .7, 'sparkle', .5);
  add(kw('general', 'general'), 'chalk', .45); add(Math.min(kw('general', 'student'), B.general.end - 3) - .1, 'pop', .45); add(Math.min(kw('general', 'satz'), B.general.end - 1.2) + .6, 'ding', .55);
  add(kw('buecher', 'buecher') - .3, 'thud', .4); add(Math.min(kw('buecher', 'seiten'), B.buecher.end - 3), 'coin', .45); add(Math.min(kw('buecher', 'fuenfzig'), B.buecher.end - 1.4), 'boing', .45);
  add(B.boas.start + .05, 'pop', .5); add(kw('boas', 'lexikon') - .1, 'plop', .45); add(Math.min(kw('boas', 'gruppe'), B.boas.end - 1.2), 'chalk', .55);
  add(Math.min(kw('brief', 'brief'), B.brief.end - 2.6) - .3, 'whoosh', .5); add(Math.min(kw('brief', 'brief'), B.brief.end - 2.6) + .6, 'gasp', .45); add(Math.min(kw('brief', 'unter'), B.brief.end - 1.6) + .7, 'stamp', .55);
  add(kw('geruecht', 'geruecht'), 'hmm', .4); add(Math.min(kw('geruecht', 'gibt'), B.geruecht.end - 2.4), 'zip', .45); add(Math.min(kw('geruecht', 'abk'), B.geruecht.end - 1.2), 'pop', .55);
}
