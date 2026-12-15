// Folge: Hypatia von Alexandria.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (Spätantike, Alexandria)
const HYP = FIG.hypatia;
const THEON = {kleidung: 'toga', farbe: K.creme, schaerpe: K.braun, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'voll', bartFarbe: K.haarGrau};
const SYN = {kleidung: 'toga', farbe: K.creme, schaerpe: K.rot, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};
const ZUHOERER = {kleidung: 'toga', farbe: K.creme, schuerze: K.senf, haar: 'locken', haarFarbe: K.haarDunkel};

const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 150, anchor: 'middle'}));

// Leuchtturm von Alexandria (Pharos) als Kreideskizze, Fuss bei x,y
function pharos(x, y, p) {
  const d = `M${x - 110},${y} L${x - 90},${y - 200} L${x + 90},${y - 200} L${x + 110},${y} Z M${x - 70},${y - 200} L${x - 58},${y - 330} L${x + 58},${y - 330} L${x + 70},${y - 200} M${x - 40},${y - 330} L${x - 34},${y - 410} L${x + 34},${y - 410} L${x + 40},${y - 330} M${x - 34},${y - 410} Q${x},${y - 470} ${x + 34},${y - 410}`;
  let s = chalkLine(d, p, 6);
  s += chalkLine(`M${x - 14},${y - 80} L${x - 14},${y - 130} L${x + 14},${y - 130} L${x + 14},${y - 80}`, clamp(p * 2 - 1), 5);
  return s;
}
const wellen = (x1, x2, y, p) => { let d = `M${x1},${y}`; for (let x = x1; x < x2; x += 60) d += ` q15,-16 30,0 q15,16 30,0`; return chalkLine(d, p, 6); };
// Säulenhalle als Kreideskizze
function saeulen(x, y, n, p) {
  let d = `M${x - 20},${y - 260} L${x + n * 110 - 50},${y - 260} L${x + n * 55 - 35},${y - 330} Z`;
  for (let i = 0; i < n; i++) { const sx = x + i * 110; d += ` M${sx},${y} L${sx},${y - 250} M${sx + 40},${y} L${sx + 40},${y - 250}`; }
  return chalkLine(d, p, 5);
}
// Kegel mit Schnitt-Ellipse, Spitze bei x,y
function kegel(x, y, h, p, pe) {
  let s = chalkLine(`M${x},${y} L${x - h * .5},${y + h} M${x},${y} L${x + h * .5},${y + h}`, p, 7);
  s += chalkLine(`M${x - h * .5},${y + h} A${h * .5},${h * .14} 0 0 0 ${x + h * .5},${y + h}`, clamp(p * 2 - 1), 7);
  if (pe > 0) s += `<ellipse cx="${x}" cy="${y + h * .55}" rx="${h * .27}" ry="${h * .11}" transform="rotate(-18 ${x} ${y + h * .55})" fill="${K.gelb}" fill-opacity="${clamp(pe * 2).toFixed(2)}" stroke="${K.weiss}" stroke-width="7" stroke-dasharray="${(clamp(pe) * 400).toFixed(0)} 400" filter="url(#chalkL)"/>`;
  return s;
}
// Hydroskop: Glas mit Wasser, darin ein schwimmendes Röhrchen mit Kerben (Boden-Mitte x,y)
function hydroskop(x, y, s, t, pTube) {
  let r = R(-70, -220, 140, 220, 14, '#ffffff', 5, 'fill-opacity=".25"');
  r += P('M-64,-150 L64,-150 L64,-14 Q64,-6 56,-6 L-56,-6 Q-64,-6 -64,-14 Z', K.wasser, 0, 'fill-opacity=".8"');
  r += LN('M-64,-150 Q-32,-158 0,-150 Q32,-142 64,-150', 4);
  if (pTube > 0) {
    const bob = Math.sin(t * 3) * 6, dy = lerp(-160, 0, easeOut(pTube));
    let tube = R(-13, -230, 26, 190, 13, K.metall) + P('M-26,-40 L26,-40 L0,10 Z', K.metall);
    for (let i = 0; i < 6; i++) tube += LN(`M-13,${-210 + i * 26} L3,${-210 + i * 26}`, 3.5);
    r += G(`translate(0 ${(dy + bob).toFixed(1)})`, tube);
    r += P('M-64,-150 L64,-150 L64,-14 Q64,-6 56,-6 L-56,-6 Q-64,-6 -64,-14 Z', K.wasser, 0, 'fill-opacity=".35"');
  }
  return G(`translate(${x} ${y}) scale(${s})`, r, RIM);
}
// Öllampe mit Flamme (fl 0..1), Boden-Mitte x,y
function lampe(x, y, s, t, fl) {
  let r = P('M-70,-10 Q-80,-50 -20,-50 L60,-50 Q96,-48 100,-30 L70,-30 Q40,-4 -40,-4 Q-66,-4 -70,-10 Z', K.holz) + E(-10, -52, 34, 9, K.braun, 4);
  r += P('M-110,-36 Q-104,-58 -76,-44', 'none', 7);
  if (fl > 0) {
    const w = Math.sin(t * 7) * 3;
    r += G(`translate(84 -36) scale(${fl.toFixed(3)})`, P(`M0,0 Q-22,-26 ${w},-70 Q22,-26 0,0 Z`, K.orange, 4) + P(`M0,-4 Q-10,-18 ${w * .6},-40 Q10,-18 0,-4 Z`, K.gelb, 0));
  }
  return G(`translate(${x} ${y}) scale(${s})`, r, RIM);
}
// Mond mit Kratern, Mitte x,y
function mond(x, y, r) {
  let s = C(0, 0, r, K.silber, 6);
  [[-.35, -.3, .2], [.3, .2, .15], [-.1, .45, .11], [.45, -.35, .1], [-.5, .25, .08]].forEach(([a, b, c]) => s += C((a * r).toFixed(1), (b * r).toFixed(1), (c * r).toFixed(1), K.gh, 4));
  return G(`translate(${x} ${y})`, s, RIM);
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 80, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 88, {size: 80, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const te = kw('hook', 'erste'), tk = Math.min(kw('hook', 'kennen'), b.end - .6);
    s += place(CX, FLOOR + idle(t, 2, 2), .62 * pop(t, .05, .4), figure(HYP, {...(t > te ? POSE.zeigen : POSE.stehen), expr: t > tk ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 1)}));
    // Mathe-Zeichen erscheinen bei „erste Mathematikerin“
    if (t > te - .2) {
      s += G(`translate(220 ${(760 + idle(t, 2.2, 6)).toFixed(1)}) rotate(-12)`, chalkText('π', 0, 0, {size: 110, anchor: 'middle', p: prog(t, te - .2, .4)}));
      s += chalkLine('M760,720 L880,720 L760,620 Z', prog(t, te, .5), 7);
      s += chalkLine('M150,1000 A60,60 0 1 0 270,1000 A60,60 0 1 0 150,1000', prog(t, te + .2, .5), 7);
    }
    s += frage(800, 1010 + idle(t + 1, 3, 5), pop(t, tk - .1, .4), 10);
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('ort', 'hypatia'), ta = kw('ort', 'agypten');
    s += chalkText(T('wer'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, Math.max(b.start + .4, th), .7)});
    s += pharos(720, 1120, prog(t, b.start + .1, Math.max(.8, ta - b.start)));
    s += wellen(560, 900, 1170, prog(t, b.start + .3, .8));
    s += wellen(590, 880, 1225, prog(t, b.start + .5, .8));
    if (t > ta) s += stern(720, 610 + idle(t, 3, 4), pop(t, ta, .35));
    s += place(260, FLOOR + idle(t, 2, 2), .56 * pop(t, b.start + .05, .4), figure(HYP, {...POSE.staunen, expr: 'lachen', blink: blinkAt(t, 2)}));
    return s;
  },
  vater(t, b) {
    let s = chalkText(T('t3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tt = kw('vater', 'theon'), tm = kw('vater', 'mathe'), ts = kw('vater', 'sterne'), tb = kw('vater', 'bald'), tsc = Math.min(kw('vater', 'schule'), b.end - .9);
    const nachher = t > tb;
    // Tafel mit Mathe + Sternen
    let inner = chalkLine('M-90,40 L-30,40 L-90,-30 Z', prog(t, tm - .2, .4), 5) + chalkText('a²+b²', -10, 5, {size: 34, disp: false, p: prog(t, tm, .4)});
    if (t > ts - .2) [[60, -30], [90, 10], [30, 30], [75, 45]].forEach(([x, y], i) => inner += G(`translate(${x} ${y}) scale(${(.5 * pop(t, ts - .2 + i * .1, .3)).toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3)));
    s += G(`translate(500 ${nachher ? 780 : 760})`, tafel(1.25 * pop(t, b.start + .2, .4), inner), RIM);
    s += chalkText(T('mathe'), 400, 600, {size: 44, disp: false, anchor: 'middle', p: prog(t, tm - .1, .4)});
    s += chalkText(T('sterne'), 640, 600, {size: 44, disp: false, anchor: 'middle', p: prog(t, ts - .1, .4)});
    if (!nachher) {
      s += place(200, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .05, .4), figure(THEON, {...POSE.zeigen, expr: 'freundlich', blink: blinkAt(t, 3)}));
      s += chalkText(T('theon'), 200, 1000 - 270, {size: 44, disp: false, anchor: 'middle', p: prog(t, Math.min(tt, b.start + .5), .4)});
      s += place(780, FLOOR + idle(t + 1, 2, 2), .42 * pop(t, b.start + .3, .4), figure(HYP, {...POSE.denken, expr: 'denken', blink: blinkAt(t, 4)}));
    } else {
      const k = easeInOut(prog(t, tb, .7));
      s += place(lerp(780, 230, k), FLOOR + idle(t + 1, 2, 2), lerp(.42, .52, k), figure(HYP, {...(t > tsc ? POSE.zeigen : POSE.stehen), expr: t > tsc ? 'lachen' : 'freundlich', blink: blinkAt(t, 4)}));
      if (t > tsc - .3) {
        const sw = tw(T('schule'), 56, true);
        s += G(`translate(630 1100) scale(${pop(t, tsc - .3, .4).toFixed(3)})`, chalkText(T('schule'), 0, 0, {size: 56, anchor: 'middle'}));
        s += chalkUnderline(630 - sw / 2, 630 + sw / 2, 1125, prog(t, tsc + .1, .4));
        [[430, 1190, 0], [830, 1190, .15]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, tsc + d, .35)));
      }
    }
    return s;
  },
  mantel(t, b) {
    let s = chalkText(T('t4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tma = kw('mantel', 'mantel'), tst = kw('mantel', 'stadt'), tj = kw('mantel', 'jedem'), tp = kw('mantel', 'platon'), ta = Math.min(kw('mantel', 'aristo'), b.end - .7);
    s += saeulen(470, 1150, 4, prog(t, b.start + .1, Math.max(.8, tst - b.start)));
    s += chalkLine(`M${X0 + 20},${FLOOR - 4} L${X1 - 10},${FLOOR - 4}`, prog(t, b.start, .5), 6);
    // Hypatia geht nach rechts, bleibt beim Zuhörer stehen
    const walk = prog(t, b.start + .2, Math.max(1, tj - b.start - .2));
    const x = lerp(170, 420, easeInOut(walk)), hop = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * 10 : 0;
    s += place(x, FLOOR - hop, .5 * pop(t, b.start + .05, .4), figure(HYP, {...(t > tp - .3 ? POSE.zeigenSeite : POSE.stehen), expr: t > tp - .3 ? 'lachen' : 'freundlich', blink: blinkAt(t, 5)}));
    // Mantel hervorheben
    if (t > tma) {
      s += chalkText(T('mantelw'), X0, 860, {size: 44, disp: false, p: prog(t, tma - .1, .5)});
      s += chalkArrow(X0 + 60, 890, x - 30, 1100, prog(t, tma + .2, .4), 7);
    }
    s += place(790, FLOOR + idle(t, 2, 2), .46 * pop(t, Math.max(b.start + .4, tj - .5), .4), figure(ZUHOERER, {...(t > ta ? POSE.staunen : POSE.stehen), expr: t > ta ? 'staunen' : 'freundlich', blink: blinkAt(t, 6)}));
    // Sprechblase
    if (t > tp - .4) {
      const bp = pop(t, tp - .4, .4);
      s += G(`translate(500 620) scale(${bp.toFixed(3)})`, P('M-200,-70 Q-200,-110 -160,-110 L160,-110 Q200,-110 200,-70 L200,40 Q200,80 160,80 L-60,80 L-110,130 L-100,80 L-160,80 Q-200,80 -200,40 Z', '#ffffff', 5, 'fill-opacity=".12" stroke="#F4F4F0"'));
      s += chalkText(T('platon'), 500, 600, {size: 56, anchor: 'middle', p: prog(t, tp - .1, .4)});
      s += chalkText(T('aristo'), 500, 670, {size: 56, anchor: 'middle', p: prog(t, ta - .2, .5)});
    }
    return s;
  },
  werke(t, b) {
    let s = chalkText(T('t5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tko = kw('werke', 'komm'), td = kw('werke', 'dio'), tk = Math.min(kw('werke', 'kegel'), b.end - 1);
    s += chalkText(T('dio'), X0, 520, {size: 52, disp: false, p: prog(t, td - .3, .5)});
    s += chalkText(T('formel'), X0 + 40, 620, {size: 72, p: prog(t, td, .8)});
    if (t > td + .9) s += chalkUnderline(X0 + 30, X0 + 40 + tw(T('formel'), 72, true), 645, prog(t, td + .9, .3));
    s += chalkText(T('apo'), X1 - 10, 740, {size: 52, disp: false, anchor: 'end', p: prog(t, tk - .4, .5)});
    s += kegel(700, 790, 380, prog(t, tk - .3, .6), prog(t, tk + .3, .7));
    if (t > tk + .9) s += stern(860, 960 + idle(t, 3, 4), pop(t, tk + .9, .35));
    // Hypatia schreibt (Schriftrolle)
    s += place(230, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .05, .4), figure(HYP, {...POSE.geben, lProp: schriftrolle(.42), expr: t > tko ? 'denken' : 'freundlich', tilt: t > tk ? -6 : 0, blink: blinkAt(t, 7)}));
    return s;
  },
  brief(t, b) {
    let s = chalkText(T('t6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tsy = kw('brief', 'syn'), tsl = kw('brief', 'schlecht'), th = kw('brief', 'hydro'), tr = kw('brief', 'roehr'), tsw = Math.min(kw('brief', 'schwer'), b.end - .8);
    s += chalkText(T('zitat'), X0, 440, {size: 60, p: prog(t, th - .5, .8)});
    // Synesios mit Brief, leidend
    const krank = t > tsl - .2;
    s += place(230, FLOOR + idle(t, 2, 2), .54 * pop(t, b.start + .05, .4), figure(SYN, {...POSE.geben, lProp: schriftrolle(.42), expr: krank ? 'verwirrt' : 'freundlich', schweiss: krank, tilt: krank ? 8 : 0, blink: blinkAt(t, 8)}));
    s += chalkText(T('syn'), 230, 900, {size: 44, disp: false, anchor: 'middle', p: prog(t, Math.min(tsy, b.start + .5), .4)});
    // Hydroskop
    s += hydroskop(700, 1220, 1.2 * pop(t, Math.min(th - .1, tr - .6), .4), t, prog(t, tr - .2, .8));
    if (t > tsw - .3) s += chalkText(T('schwer'), 700, 680, {size: 52, disp: false, anchor: 'middle', p: prog(t, tsw - .3, .5)});
    if (t > tsw) s += chalkArrow(700, 700, 700, 860, prog(t, tsw, .4), 7);
    return s;
  },
  tod(t, b) {
    let s = chalkText(T('t7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tm = kw('tod', 'macht'), tmo = Math.min(kw('tod', 'mob'), b.end - 1.2);
    s += chalkText(T('macht'), X0, TITLE_Y + 80, {size: 52, disp: false, p: prog(t, tm - .2, .6)});
    // Gewitterwolke über der Stadt
    if (t > tm - .2) {
      const pc = prog(t, tm - .2, .6);
      s += chalkLine('M560,640 Q560,580 620,585 Q650,540 710,560 Q760,530 800,575 Q860,575 850,630 Q850,660 810,660 L600,660 Q560,660 560,640', pc, 7);
      s += chalkLine('M690,670 L660,740 L700,740 L670,810', prog(t, tm + .3, .3), 8);
    }
    // ruhige Szene: Hypatia mit Lampe; beim „Mob“ geht das Licht aus, sie verblasst
    const f = 1 - prog(t, tmo, 1.0);
    s += saeulen(470, 1000, 4, prog(t, b.start + .1, .8));
    s += place(300, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .05, .4), figure(HYP, {...POSE.stehen, expr: t > tm ? 'verwirrt' : 'freundlich', blink: blinkAt(t, 9)}), `opacity="${(.15 + .85 * f).toFixed(3)}"`);
    s += lampe(680, 1220, 1, t, f);
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tb = kw('pointe', 'bib'), tmy = kw('pointe', 'mythos'), ta = kw('pointe', 'aber'), tmo = Math.min(kw('pointe', 'mond'), b.end - 1.6);
    const nachher = t > ta - .2;
    if (!nachher) {
      s += chalkText(T('bib'), X0, 440, {size: 56, disp: false, p: prog(t, tb - .3, .6)});
      // Bücherregal mit Schriftrollen
      s += G(`translate(560 820) scale(${pop(t, tb - .2, .4).toFixed(3)})`, R(-170, -150, 340, 300, 10, K.holz) + R(-150, -130, 300, 120, 4, K.braun, 4) + R(-150, 10, 300, 120, 4, K.braun, 4) +
        [-110, -40, 30, 100].map(x => E(x, -70, 26, 26, K.pergament, 4) + E(x, 70, 26, 26, K.pergament, 4)).join(''), RIM);
      if (t > tmy - .2) {
        s += chalkCross(560, 820, 160, prog(t, tmy - .2, .4));
        s += G(`translate(560 1080) rotate(-6) scale(${pop(t, tmy, .4).toFixed(3)})`, chalkText(T('mythos'), 0, 0, {size: 110, anchor: 'middle'}));
      }
    } else {
      s += mond(640, 800, 200 * pop(t, ta - .2, .45));
      if (t > tmo - .2) {
        s += chalkArrow(360, 560, 535, 705, prog(t, tmo - .2, .4), 7);
        s += chalkText(T('krater'), X0, 530, {size: 56, p: prog(t, tmo - .3, .6)});
        s += C(570, 740, 46, 'none', 0) + `<circle cx="570" cy="740" r="50" fill="none" stroke="${K.gelb}" stroke-width="8" stroke-dasharray="${(prog(t, tmo, .5) * 320).toFixed(0)} 400"/>`;
        [[880, 640, 0], [900, 1000, .15], [420, 1060, .3]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, tmo + d, .35)));
      }
    }
    s += place(200, FLOOR - 75 + idle(t, 2, 2), .44 * pop(t, b.start + .1, .4), figure(HYP, {...(nachher ? POSE.zeigen : POSE.denken), expr: t > tmo ? 'lachen' : nachher ? 'staunen' : t > tmy ? 'zwinkern' : 'denken', blink: blinkAt(t, 10)}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'erste') - .2, 'sparkle', .5); add(Math.min(kw('hook', 'kennen'), B.hook.end - .6) - .1, 'hmm', .5);
  add(B.ort.start, 'chalk'); add(B.ort.start + .05, 'pop', .5); add(B.ort.start + .4, 'water', .3); add(kw('ort', 'agypten'), 'ding', .5);
  add(B.vater.start, 'chalk'); add(kw('vater', 'sterne') - .2, 'sparkle', .5); add(kw('vater', 'bald'), 'whoosh', .5); add(Math.min(kw('vater', 'schule'), B.vater.end - .9) - .3, 'stamp', .6);
  add(B.mantel.start, 'chalk'); add(B.mantel.start + .2, 'trickle', .3); add(kw('mantel', 'platon') - .4, 'pop', .6); add(Math.min(kw('mantel', 'aristo'), B.mantel.end - .7), 'gasp', .4);
  add(B.werke.start, 'chalk'); add(kw('werke', 'dio'), 'chalk', .8); add(Math.min(kw('werke', 'kegel'), B.werke.end - 1) + .3, 'chime', .5);
  add(B.brief.start, 'chalk'); add(kw('brief', 'schlecht') - .2, 'hmm', .6); add(kw('brief', 'roehr') - .2, 'plop', .6); add(kw('brief', 'roehr') + .4, 'water', .4);
  add(B.tod.start, 'chalk'); add(kw('tod', 'macht') + .3, 'thud', .5); add(Math.min(kw('tod', 'mob'), B.tod.end - 1.2), 'creak', .4);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'mythos'), 'buzz', .5); add(kw('pointe', 'aber') - .2, 'whoosh', .5); add(Math.min(kw('pointe', 'mond'), B.pointe.end - 1.6), 'sparkle', .6);
}
