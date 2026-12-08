// Folge: Buffons Nadel – Pi mit Stöckchen auf dem Boden. Eine Funktion pro Beat-ID aus episode.json.
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (18. Jh. mit gepuderter Perücke, 1901 mit Bart und Brille)
const BUFFON = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarGrau};
const LAPLACE = {kleidung: 'anzug', farbe: K.rot, hose: K.gd, krawatte: K.creme, haar: 'kurz', haarFarbe: K.haarGrau};
const LAZZARINI = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel, brille: true};

const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// Pfad in absolute Koordinaten umrechnen (Kreide-Filter braucht absolute Koordinaten)
const tf = (d, x, y, s) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, a, b) => `${(x + a * s).toFixed(1)},${(y + b * s).toFixed(1)}`);
// Pi als Kreidezeichnung (Mitte x,y)
function piSym(x, y, s, p) {
  return chalkLine(tf('M-62,-48 Q-10,-62 64,-52', x, y, s), prog(p, 0, .4), 11 * Math.max(.6, s)) +
    chalkLine(tf('M-26,-54 Q-28,4 -44,52', x, y, s), prog(p, .35, .3), 11 * Math.max(.6, s)) +
    chalkLine(tf('M26,-54 Q20,12 30,46 Q38,58 50,46', x, y, s), prog(p, .6, .4), 11 * Math.max(.6, s));
}
// Stöckchen (Holz) und Nadel (Metall), Mitte 0,0, waagrecht
const stick = L => R(-L / 2, -8, L, 16, 8, K.holz, 4) + LN(`M${-L / 2 + 14},-1 L${-L / 2 + 40},-1`, 3);
const needle = L => P(`M${-L / 2},0 L${-L / 2 + 22},-7 L${L / 2 - 6},-7 Q${L / 2 + 4},0 ${L / 2 - 6},7 L${-L / 2 + 22},7 Z`, K.metall, 4) + E(L / 2 - 16, 0, 6, 3, '#ffffff', 2.5);
// Münze, Mitte 0,0, flip = horizontale Stauchung (-1..1)
const coin = (r, flip = 1) => G(`scale(${Math.max(.08, Math.abs(flip)).toFixed(3)} 1)`, C(0, 0, r, K.gelb, 5) + C(0, 0, r * .68, K.senf, 3.5) + LN(`M-${r * .22},-${r * .25} L${r * .22},-${r * .25} M0,-${r * .25} L0,${r * .3}`, 4));
// Etwas von oben herabfallen lassen: Endposition (x,y), Startzeit a, Dauer d
function fall(t, a, d, x, y, ang, inner, spin = 220) {
  if (t < a) return '';
  const k = easeOut(prog(t, a, d)), bounce = t > a + d ? Math.max(0, Math.sin((t - a - d) * 18) * 10 * Math.exp(-(t - a - d) * 7)) : 0;
  const yy = lerp(y - 200, y, k) - bounce, rr = ang + (1 - k) * spin;
  return G(`translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${rr.toFixed(1)})`, inner, RIM);
}
// Schnittpunkt Nadel (Mitte cx,cy, Winkel a°, Länge L) mit waagrechten Linien → Liste der x/y
function crossings(cx, cy, a, L, lines) {
  const r = a * Math.PI / 180, dy = Math.sin(r) * L / 2, out = [];
  lines.forEach(ly => { if (Math.abs(ly - cy) <= Math.abs(dy) && Math.abs(Math.sin(r)) > 1e-6) out.push([cx + (ly - cy) / Math.tan(r), ly]); });
  return out;
}
// Akademie-Gebäude (Kreide), Boden-Mitte x,y
function akademie(x, y, p) {
  return chalkLine(`M${x - 170},${y} L${x - 170},${y - 170} L${x + 170},${y - 170} L${x + 170},${y}`, prog(p, 0, .3), 8) +
    chalkLine(`M${x - 190},${y - 170} L${x},${y - 270} L${x + 190},${y - 170}`, prog(p, .25, .25), 8) +
    chalkLine(`M${x - 120},${y - 30} L${x - 120},${y - 140} M${x - 60},${y - 30} L${x - 60},${y - 140} M${x + 60},${y - 30} L${x + 60},${y - 140} M${x + 120},${y - 30} L${x + 120},${y - 140}`, prog(p, .5, .25), 6) +
    chalkLine(`M${x - 25},${y} L${x - 25},${y - 80} Q${x},${y - 104} ${x + 25},${y - 80} L${x + 25},${y}`, prog(p, .75, .25), 7);
}
// Zufall (deterministisch) für die Laplace-Simulation
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const SIM = (() => {
  const r = rng(54), out = []; let h = 0;
  for (let i = 0; i < 600; i++) {
    const x = r(), y = r(), a = r() * 180;
    const cy = 600 + y * 240, near = Math.min(Math.abs(cy - 600), Math.abs(cy - 720), Math.abs(cy - 840));
    const hit = near <= 60 * Math.abs(Math.sin(a * Math.PI / 180)); if (hit) h++;
    out.push({cx: 170 + x * 660, cy, a, hit, h});
  }
  return out;
})();
const fmt = (v, d) => v.toFixed(d).replace('.', T('sep'));

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .35, .45)}));
    const tp = kw('hook', 'pi'), ts = kw('hook', 'stoeck'), tb = kw('hook', 'boden');
    // Bodenlinien
    const LY = [860, 1020, 1180];
    LY.forEach((y, i) => s += chalkLine(`M100,${y} L880,${y}`, prog(t, .1 + i * .15, .5), 7));
    // Stöckchen fallen
    const ST = [[230, 930, 30], [470, 1000, -70], [700, 900, 10], [360, 1150, 55], [610, 1120, -25], [800, 1080, 80], [180, 1200, -10]];
    ST.forEach((q, i) => s += fall(t, Math.min(ts, tb - .4) - .1 + i * .22, .4, q[0], q[1], q[2], stick(150)));
    // Pi als Ziel
    if (t > tp - .2) s += G(`translate(0 ${idle(t, 2.4, 6).toFixed(1)})`, piSym(790, 700, 1, prog(t, tp - .2, .6)));
    if (t > tb + .3) s += G(`translate(160 ${720 + idle(t, 2.6, 8)}) scale(${pop(t, tb + .3, .45)}) rotate(${Math.sin(t * 2) * 6})`, chalkText('?', 0, 0, {size: 140, anchor: 'middle'}));
    return s;
  },
  buffon(t, b) {
    let s = chalkText(T('ort1'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('buffon', 'name'), ta = kw('buffon', 'akad'), tg = kw('buffon', 'spiel');
    s += chalkText(T('name_b'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tn - .1, .6)});
    s += akademie(680, 1220, prog(t, b.start + .1, Math.max(1, ta - b.start)));
    s += chalkText(T('akad'), 680, 930, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta - .1, .4)});
    if (t > tg - .2) {
      const k = pop(t, tg - .2, .45);
      s += G(`translate(680 ${690 + idle(t, 2.2, 8)}) scale(${(k * 1.4).toFixed(3)})`, coin(46, Math.cos(t * 7)), RIM);
      s += chalkText(T('spiel'), 680, 820, {size: 56, anchor: 'middle', p: prog(t, tg, .5)});
      s += stern(540, 640, pop(t, tg + .1, .35)) + stern(830, 700, pop(t, tg + .25, .35));
    }
    s += place(220, FLOOR + idle(t, 2, 2), .66 * pop(t, b.start, .45), figure(BUFFON, {...(t > tg ? POSE.zeigen : t > ta ? POSE.zeigenSeite : POSE.stehen), expr: t > tg ? 'lachen' : 'freundlich', blink: blinkAt(t, 1)}));
    return s;
  },
  muenze(t, b) {
    let s = chalkText(T('muenze_t'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tm = kw('muenze', 'muenze'), tq = kw('muenze', 'frage'), tf2 = kw('muenze', 'fuge');
    // Fliesenraster 3 × 3 (Kachel 180)
    const gx = 340, gy = 690, g = 180;
    for (let i = 0; i <= 3; i++) {
      s += chalkLine(`M${gx},${gy + i * g} L${gx + 3 * g},${gy + i * g}`, prog(t, b.start + i * .08, .4), 7);
      s += chalkLine(`M${gx + i * g},${gy} L${gx + i * g},${gy + 3 * g}`, prog(t, b.start + .2 + i * .08, .4), 7);
    }
    // Münze 1 mitten in einer Fliese, Münze 2 auf einer Fuge
    s += fall(t, tm - .2, .45, gx + g * 1.5, gy + g * .5, 0, coin(48, Math.cos((1 - prog(t, tm - .2, .45)) * Math.PI * 3)), 0);
    if (t > tm + .3) s += chalkCheck(gx + g * 1.5 + 50, gy + g * .5 + 20, prog(t, tm + .3, .3), .8);
    if (t > tf2 - .3) {
      s += fall(t, tf2 - .3, .45, gx + g * 2, gy + g * 2.1, 0, coin(48, Math.cos((1 - prog(t, tf2 - .3, .45)) * Math.PI * 3)), 0);
      s += chalkText(T('fuge_t'), gx + g * 2.5, gy + g * 2.7, {size: 44, disp: false, anchor: 'middle', p: prog(t, tf2, .4)});
    }
    if (t > tq - .1) s += G(`translate(${gx + g * .5} ${gy + g * 1.75 + idle(t, 2.6, 6)}) scale(${pop(t, tq - .1, .4)}) rotate(${Math.sin(t * 2) * 8})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
    s += place(170, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start, .4), figure(BUFFON, {...(t > tq ? POSE.denken : POSE.zeigenSeite), expr: t > tq ? 'denken' : 'freundlich', blink: blinkAt(t, 2)}));
    return s;
  },
  nadel(t, b) {
    let s = chalkText(T('nadel_t'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('nadel', 'nadel'), tl = kw('nadel', 'linien'), tk = kw('nadel', 'kreuzt');
    const LY = [660, 840, 1020, 1200], L = 170;
    LY.forEach((y, i) => s += chalkLine(`M350,${y} L890,${y}`, prog(t, tl - .4 + i * .12, .4), 7));
    // Eine grosse Nadel zuerst, dann viele Würfe
    if (t < tl) s += G(`translate(620 ${900 + idle(t, 2.4, 6)}) rotate(-20) scale(${(1.6 * pop(t, Math.min(tn - .2, b.start + .3), .45)).toFixed(3)})`, needle(L), RIM);
    const N = [[470, 800, 50], [720, 880, 75], [560, 1090, -40], [800, 700, -8], [430, 960, 62], [760, 1170, 40], [620, 800, 110]];
    let thr = 0, hits = 0;
    N.forEach((q, i) => {
      const a = tl + .1 + i * Math.max(.18, (tk - tl) / N.length);
      if (t < a) return;
      thr++;
      s += fall(t, a, .35, q[0], q[1], q[2], needle(L));
      const cr = crossings(q[0], q[1], q[2], L, LY);
      if (cr.length) hits++;
      if (t > tk - .1) cr.forEach(c => s += G(`translate(${c[0].toFixed(1)} ${c[1]}) scale(${pop(t, tk - .1 + i * .08, .3)})`, C(0, 0, 13, K.gelb, 4), RIM));
    });
    if (thr > 0) s += chalkText(`${T('wuerfe_l')}: ${thr}` + (t > tk - .1 ? `   ${T('treffer_l')}: ${hits}` : ''), X0, TITLE_Y + 80, {size: 44, disp: false});
    s += place(180, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(BUFFON, {...(t > tk ? POSE.zeigenSeite : POSE.geben), lProp: t > tk ? '' : needle(70), expr: t > tk ? 'staunen' : 'freundlich', blink: blinkAt(t, 3)}));
    return s;
  },
  antwort(t, b) {
    let s = chalkText(T('antwort_t'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tl = kw('antwort', 'lang'), ta = kw('antwort', 'abstand'), tz = kw('antwort', 'zwei'), t6 = kw('antwort', 'anteil');
    // Skizze: Nadel = Abstand
    s += chalkLine('M90,620 L390,620', prog(t, b.start + .05, .4), 7) + chalkLine('M90,800 L390,800', prog(t, b.start + .2, .4), 7);
    if (t > tl - .2) s += G(`translate(170 710) rotate(90) scale(${pop(t, tl - .2, .4)})`, needle(180), RIM);
    if (t > ta - .2) s += chalkLine('M300,628 L300,792', prog(t, ta - .2, .4), 6) + chalkLine('M286,640 L300,624 L314,640 M286,780 L300,796 L314,780', prog(t, ta, .3), 6);
    s += chalkText(T('bed'), 240, 870, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta, .5)});
    // Bruch 2 / Pi
    s += chalkText('2', 690, 690, {size: 120, anchor: 'middle', p: prog(t, tz - .3, .3)});
    s += chalkLine('M590,730 L790,730', prog(t, tz - .1, .3), 10);
    if (t > tz) s += piSym(690, 820, 1, prog(t, tz, .6));
    if (t > tz + .7) s += stern(840, 660, pop(t, tz + .7, .35)) + stern(560, 870, pop(t, tz + .85, .35));
    // 64 von 100: Balken
    if (t > t6 - .3) {
      s += chalkText(T('anteil'), CX, 1020, {size: 64, anchor: 'middle', p: prog(t, t6 - .3, .5)});
      const x0 = 140, x1 = 840, k = easeInOut(prog(t, t6, 1.2));
      s += R(x0, 1080, x1 - x0, 60, 14, K.tafelgruen, 5);
      if (k > 0) s += R(x0, 1080, (x1 - x0) * .6366 * k, 60, 14, K.gelb, 5);
      s += chalkLine(`M${x0 + (x1 - x0) * .6366},1066 L${x0 + (x1 - x0) * .6366},1154`, prog(t, t6 + 1.1, .3), 6);
    }
    return s;
  },
  laplace(t, b) {
    let s = chalkText(T('ort2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('laplace', 'lname'), to = kw('laplace', 'oft'), th = kw('laplace', 'treffer'), tp = kw('laplace', 'pi2'), tz = kw('laplace', 'zufall');
    s += chalkText(T('name_l'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tn - .1, .5)});
    [600, 720, 840].forEach((y, i) => s += chalkLine(`M110,${y} L880,${y}`, prog(t, b.start + .1 + i * .1, .4), 6));
    // Wurf-Simulation: bis zu 600 Würfe, gezeigt werden die letzten 24 Nadeln
    const k = prog(t, to - .2, Math.max(.8, tp - to + .2));
    const n = Math.max(0, Math.round(Math.pow(k, 1.6) * 600));
    for (let i = Math.max(0, n - 24); i < n; i++) {
      const q = SIM[i];
      s += G(`translate(${q.cx.toFixed(1)} ${q.cy.toFixed(1)}) rotate(${q.a.toFixed(1)}) scale(.62)`, needle(194), RIM);
    }
    if (n > 0) {
      const h = SIM[n - 1].h;
      s += chalkText(`${T('wuerfe_l')}: ${n}   ${T('treffer_l')}: ${h}`, 640, 960, {size: 44, disp: false, anchor: 'middle'});
      if (t > th - .1 && h > 0) {
        s += piSym(480, 1090, .75, prog(t, th - .1, .4));
        s += chalkText('≈ ' + fmt(2 * n / h, 2), 540, 1120, {size: 88});
        if (t > tp) s += chalkUnderline(530, 820, 1150, prog(t, tp, .4));
      }
    }
    if (t > tz - .1) {
      s += G(`translate(790 ${1225 + idle(t, 3, 3)}) scale(${pop(t, tz - .1, .4)}) rotate(-4)`, chalkText(T('zufall'), 0, 0, {size: 56, anchor: 'middle'}));
      s += stern(560, 1210, pop(t, tz, .35)) + stern(870, 1040, pop(t, tz + .15, .35));
    }
    s += place(190, FLOOR + idle(t, 2, 2), .58 * pop(t, b.start, .45), figure(LAPLACE, {...(t > tp ? POSE.staunen : t > to ? POSE.zeigen : POSE.denken), expr: t > tz ? 'lachen' : t > tp ? 'staunen' : 'denken', blink: blinkAt(t, 4)}));
    return s;
  },
  lazzarini(t, b) {
    let s = chalkText(T('ort3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('lazzarini', 'lname2'), tw2 = kw('lazzarini', 'wuerfe'), tg = kw('lazzarini', 'genau');
    s += chalkText(T('name_z'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tn - .1, .5)});
    // Zähler bis 3408
    const k = easeOut(prog(t, b.start + .3, Math.max(.8, tw2 + .3 - b.start)));
    const n = Math.round(3408 * k), nTxt = LANG === 'en' && n >= 1000 ? `${Math.floor(n / 1000)},${String(n % 1000).padStart(3, '0')}` : String(n);
    s += chalkText(nTxt, 640, 720, {size: 120, anchor: 'middle', p: prog(t, b.start + .2, .3)});
    s += chalkText(T('wuerfe_l'), 640, 800, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .3, .3)});
    // fliegende Nadeln
    if (t < tg) for (let i = 0; i < 3; i++) {
      const ph = ((t - b.start) * 1.6 + i / 3) % 1;
      if (t - b.start < i * .2) continue;
      s += G(`translate(${lerp(330, 880, ph).toFixed(1)} ${(560 + 160 * Math.pow(ph * 2 - 1, 2) - 80).toFixed(1)}) rotate(${(ph * 540).toFixed(1)}) scale(.5)`, needle(170), RIM);
    }
    if (t > tg - .3) {
      s += piSym(410, 960, .62, prog(t, tg - .3, .4));
      s += chalkText('≈ ' + T('wert'), 470, 990, {size: 72, p: prog(t, tg - .1, .5)});
      const w0 = tw('≈ ', 72, true), w6 = tw(T('wert').slice(0, 8), 72, true);
      s += chalkUnderline(470 + w0 - 4, 470 + w0 + w6 + 4, 1016, prog(t, tg + .4, .4));
      s += piSym(500, 1098, .38, prog(t, tg + .6, .3));
      s += chalkText(T('echt'), 540, 1112, {size: 44, disp: false, color: K.gh, p: prog(t, tg + .6, .4)});
      s += stern(860, 900, pop(t, tg + .3, .35)) + stern(870, 1080, pop(t, tg + .45, .35));
    }
    s += place(190, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .45), figure(LAZZARINI, {...(t > tg ? POSE.staunen : POSE.zeigen), expr: t > tg ? 'lachen' : 'freundlich', blink: blinkAt(t, 5)}));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tg = kw('pointe', 'zugenau'), tm = kw('pointe', 'mehr'), ts = kw('pointe', 'schlechter'), tc = kw('pointe', 'schummel');
    // Zeile 1: 1808 Treffer → richtig
    s += chalkText(T('row1'), X0, 620, {size: 56, disp: false, p: prog(t, b.start + .1, .5)});
    s += chalkText(T('wert'), 470, 620, {size: 56, disp: false, p: prog(t, b.start + .4, .5)});
    if (t > tg - .1) s += chalkCheck(800, 590, prog(t, tg - .1, .35), .9);
    // Zeile 2: 1809 Treffer → daneben
    if (t > tm - .2) {
      s += chalkText(T('row2'), X0, 740, {size: 56, disp: false, p: prog(t, tm - .2, .5)});
      s += chalkText(T('wert2'), 470, 740, {size: 56, disp: false, p: prog(t, tm + .2, .4)});
    }
    if (t > ts - .1) s += chalkCross(700, 722, 28, prog(t, ts - .1, .4));
    // Stempel „Geschummelt?“
    if (t > tc - .2) {
      const k = pop(t, tc - .2, .35);
      const w = tw(T('schummel'), 88, true) + 60;
      s += G(`translate(620 ${960}) rotate(-8) scale(${k.toFixed(3)})`, chalkText(T('schummel'), 0, 0, {size: 88, anchor: 'middle'}));
      s += chalkUnderline(620 - w / 2 + 30, 620 + w / 2 - 30, 1010 + 0, prog(t, tc, .4));
    }
    s += place(200, FLOOR - 50 + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(LAZZARINI, {...(t > tc ? POSE.halten : t > tm ? POSE.denken : POSE.stehen), expr: t > tc ? 'zwinkern' : t > ts ? 'verwirrt' : 'freundlich', schweiss: t > ts && t < tc, blink: blinkAt(t, 6)}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  const ts = Math.min(kw('hook', 'stoeck'), kw('hook', 'boden') - .4) - .1;
  add(0.0, 'pop', .7); add(0.05, 'chalk'); for (let i = 0; i < 7; i += 2) add(ts + i * .22 + .4, 'thud', .45); add(kw('hook', 'boden') + .3, 'hmm', .6);
  add(B.buffon.start, 'chalk'); add(kw('buffon', 'akad') - .1, 'chalk', .6); add(kw('buffon', 'spiel') - .2, 'coin', .8);
  add(B.muenze.start, 'chalk'); add(kw('muenze', 'muenze') + .25, 'coin', .7); add(kw('muenze', 'fuge') + .15, 'coin', .7);
  add(B.nadel.start, 'chalk'); add(kw('nadel', 'linien') + .4, 'plop', .5); add(kw('nadel', 'kreuzt') - .1, 'ding', .6);
  add(B.antwort.start, 'chalk'); add(kw('antwort', 'zwei'), 'chalk', .7); add(kw('antwort', 'zwei') + .7, 'chime', .7); add(kw('antwort', 'anteil'), 'zip', .5);
  add(B.laplace.start, 'chalk'); add(kw('laplace', 'oft'), 'trickle', .5); add(kw('laplace', 'pi2'), 'ding', .7); add(kw('laplace', 'zufall') - .1, 'sparkle', .7);
  add(B.lazzarini.start, 'chalk'); add(B.lazzarini.start + .3, 'whoosh', .5); add(kw('lazzarini', 'genau') - .2, 'sparkle', .8);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'zugenau') - .1, 'ding', .5); add(kw('pointe', 'schlechter') - .1, 'buzz', .5); add(kw('pointe', 'schummel') - .2, 'stamp', .8);
}
