/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// The five stopped things on the Quay. seed 0 is always the first, hand-picked version.
// `p` holds the numbers the 3D scene needs in order to act out an answer.
import { rng, fr, num, expr, ivals, set, pick, same } from './kit.js';

const { PI, sqrt, sin, cos } = Math;

export function crane(seed) {
  const r = rng(seed * 7919 + 11);
  let d = [2, 2, 2, 2, 2, 2], up = 3, dn = 4;
  if (seed) {
    do { d = [r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3)]; up = r.int(2, 5); dn = r.int(2, 5); }
    while (up === dn || same(up * (d[0] / 2 + d[1] + d[2] / 2), dn * (d[3] / 2 + d[4] + d[5] / 2)) || d[1] === d[4] && up > dn);
  }
  const t = [0]; d.forEach(x => t.push(t[t.length - 1] + x));
  const v = [0, up, up, 0, -dn, -dn, 0];
  const A = up * (d[0] / 2 + d[1] + d[2] / 2), B = dn * (d[3] / 2 + d[4] + d[5] / 2);
  const fast = dn > up ? [t[4], t[5]] : [t[1], t[2]], slow = dn > up ? [t[1], t[2]] : [t[4], t[5]];
  return {
    id: 'crane', p: { t, v, A, B }, opening: ['graph'], main: 'motion-graph', commits: 1,
    prompt: `The drum on the crane recorded the hook's <b>velocity</b> $v(t)$, in metres per second, for ${t[6]} seconds. Up is positive.`,
    figure: 'trace',
    asks: [
      num('top', 'The hook is highest at $t=$', t[3], 'motion-graph', { unit: 's', diag: [
        [t[2], 'That is where it stops <i>gaining</i> speed upward. It is still going up after that.'],
        [t[1], 'That is where the upward speed first peaks. Is the hook still rising a second later?'],
        [t[6], 'By then it has been falling for a while.']] }),
      ivals('fast', 'It moves fastest for $t$ in', [fast], 'motion-graph', { hold: '[a, b]', diag: [
        [v => v.length === 1 && same(v[0][0], slow[0]) && same(v[0][1], slow[1]), 'That stretch has the larger <i>velocity</i>. Speed ignores the direction.']] }),
      num('net', 'When the trace ends, its height compared with where it began is', A - B, 'signed-area', { unit: 'm', diag: [
        [A + B, 'That is how far it travelled in total. Some of that was undoing the rest.'],
        [B - A, 'The size is right. Check which way it ended up.'],
        [0, 'The hook has stopped moving. That does not put it back where it began.']] }),
    ],
    trace: [
      num('up', 'Distance it rises', A, 'signed-area', { diag: [[up * (d[0] + d[1] + d[2]), 'The trace is a trapezoid, not a full rectangle.']] }),
      num('down', 'Distance it then drops', B, 'signed-area', { diag: [[-B, 'As a distance, that is positive.']] }),
    ],
    help: [
      'Cover everything but one second of the trace. Is the hook going up or down in that second? Slide along until the answer changes.',
      'Three different things are on this page. The <b>height</b> of the trace is velocity. Its distance from the axis, either side, is speed. The <b>area</b> between it and the axis is how far the hook has moved, and area below the axis counts downward.',
    ],
    solution: `The hook rises while $v>0$ and falls while $v<0$, so it is highest where $v$ crosses from positive to negative: $t=${t[3]}$.
      Speed is $|v|$, which is largest at ${Math.max(up, dn)} on $[${fast}]$.
      Net change is signed area: $${fr(A * 2, 2)}-${fr(B * 2, 2)}=${fr((A - B) * 2, 2)}$ m.`,
    rubric: ['Used the sign of $v$, not its height, to find the highest point', 'Read speed as distance from the axis', 'Split the area above and below the axis', 'Gave the net change a sign'],
  };
}

export function wheel(seed) {
  const r = rng(seed * 104729 + 3);
  const kinds = [[1, '1', '', 6, '\\tfrac12'], [sqrt(2), '\\sqrt2', '\\sqrt2\\,', 4, '\\tfrac{\\sqrt2}{2}'], [sqrt(3), '\\sqrt3', '\\sqrt3\\,', 3, '\\tfrac{\\sqrt3}{2}']];
  let k = kinds[0], fam = 'cos';
  if (seed) { fam = r.of(['cos', 'cos', 'sin']); k = fam === 'sin' ? r.of(kinds.slice(1)) : r.of(kinds); }
  const [c, cT, cx, den, ratio] = k, cE = c === 1 ? '1' : `sqrt(${Math.round(c * c)})`;
  const h = fam === 'cos' ? x => c * x + 2 * cos(x) : x => 2 * sin(x) - c * x;
  const a = PI / den;
  const crit = fam === 'cos' ? [a, PI - a] : [{ 4: PI / 4, 3: PI / 6 }[den]];
  const cand = [0, ...crit, PI], vals = cand.map(h);
  const hi = cand[vals.indexOf(Math.max(...vals))], lo = cand[vals.indexOf(Math.min(...vals))];
  const T = x => x === 0 ? '0' : same(x, PI) ? '\\pi' : { [PI / 6]: '\\tfrac{\\pi}{6}', [PI / 4]: '\\tfrac{\\pi}{4}', [PI / 3]: '\\tfrac{\\pi}{3}' }[x] || (den === 6 ? '\\tfrac{5\\pi}{6}' : den === 4 ? '\\tfrac{3\\pi}{4}' : '\\tfrac{2\\pi}{3}');
  const F = fam === 'cos' ? `${cx}x+2\\cos x` : `2\\sin x-${cx}x`;
  const dF = fam === 'cos' ? `${cT}-2\\sin x` : `2\\cos x-${cT}`;
  const eq = fam === 'cos' ? `\\sin x=${ratio}` : `\\cos x=${ratio}`;
  const cv = crit.map(x => (fam === 'cos' ? cos(x) : sin(x)));
  const deg = crit.map(x => x * 180 / PI);
  return {
    id: 'wheel', p: { fam, c, crit, hi, lo, H: h }, opening: ['candidates'], main: 'abs-extrema', commits: 2,
    prompt: `The lantern hangs from a pin on the wheel's rim, and its rope winds round the axle as the wheel turns. When the wheel has turned through $x$ radians, the lantern's height in metres is $$h(x)=${F},\\qquad 0\\le x\\le\\pi.$$ Find its greatest and least height over the half turn, and where each happens. Exact values.`,
    asks: [
      num('hv', 'Greatest height', h(hi), 'abs-extrema', { row: 'hi' }), num('hx', 'at $x=$', hi, 'unit-circle', { row: 'hi', diag: [[hi * 180 / PI, 'Right place, in degrees. The height formula needs radians.'], [v => same(v, 0) || same(v, PI), "That is one end of the turn. Were all the places with $h'(x)=0$ on your list as well?"], [v => crit.some(q => same(q, v)), 'That place matters, but put it back into $h$ and compare again.']] }),
      num('lv', 'Least height', h(lo), 'abs-extrema', { row: 'lo' }), num('lx', 'at $x=$', lo, 'unit-circle', { row: 'lo', diag: [[lo * 180 / PI, 'Right place, in degrees. The height formula needs radians.'], [v => same(v, 0) || same(v, PI), "That is one end of the turn. Were all the places with $h'(x)=0$ on your list as well?"], [v => crit.some(q => same(q, v)), 'That place matters, but put it back into $h$ and compare again.']] }),
    ],
    trace: [
      expr('d', "$h'(x)=$", fam === 'cos' ? p => c - 2 * sin(p.x) : p => 2 * cos(p.x) - c, { x: [0, 3] }, 'trig-deriv', { diag: [
        [fam === 'cos' ? `${cE}x-2sin(x)` : `2cos(x)-${cE}x`, `The derivative of $${cx}x$ is a constant.`],
        [fam === 'cos' ? `${cE}+2sin(x)` : `-2cos(x)-${cE}`, 'Check the sign that comes out of the trig derivative.']] }),
      set('c', `Every $x$ in $[0,\\pi]$ where $h'(x)=0$`, crit, 'trig-eq', { hold: 'a, b, ...', diag: [
        [v => v.length === 1 && crit.length === 2 && crit.some(q => same(q, v[0])), 'One of them. The wheel passes that height twice in a half turn.'],
        [v => v.length && v.every(q => deg.some(z => same(z, q))), 'Right angles, in degrees. This height formula only understands radians.'],
        [v => v.some(q => crit.some(z => same(z, PI / 2 - q) && !same(z, q))), 'Sine and cosine have traded places. On the wheel, cosine is how far across, sine is how far up.'],
        [v => v.some(q => q < 0 || q > PI + 1e-9), 'One of those is outside the half turn.']] }),
      set('v', 'The height at every candidate, ends included', vals, 'abs-extrema', { hold: 'a, b, ...', diag: [
        [(v, s) => s.missing > 0 && !s.extra, `Those are right, but there are ${cand.length} places to compare. Did you use both ends?`],
        [v => v.some(q => same(q, 0)) && !vals.some(q => same(q, 0)), "A zero in there suggests you put a candidate into $h'$ instead of $h$."]] }),
    ],
    help: [
      `You need the places where $${fam === 'cos' ? '\\sin x' : '\\cos x'}$ hits one particular value. Think of a unit circle rather than a formula: cosine is how far across the point is, sine is how far up. How many times in a half turn does it get there?`,
      `Two pieces of information decide this kind of question: where the derivative is zero, and what happens at the <b>ends</b>. The biggest height is just the biggest number on that short list. Put every candidate back into $h$, not into $h'$.`,
      { picture: 'circle', fam, mark: crit, text: `$${eq}$. Drag the point until it matches, then read the angle in radians. Count every match between $0$ and $\\pi$.` },
    ],
    solution: `$h'(x)=${dF}$, which is zero when $${eq}$, so $x=${crit.map(T).join(',\\ ')}$ on $[0,\\pi]$.
      <br>Compare all ${cand.length}: ${cand.map((x, i) => `$h(${T(x)})\\approx${vals[i].toFixed(3)}$`).join(', ')}.
      <br>Greatest at $x=${T(hi)}$, least at $x=${T(lo)}$.`,
    rubric: ['Correct derivative', `Solved $${eq}$ for <b>all</b> solutions in the interval, in radians`, `Evaluated $h$ (not $h'$) at the critical points <b>and both ends</b>`, 'Stated both values and both locations'],
    cv,
  };
}

export function line(seed) {
  const r = rng(seed * 6151 + 5);
  const T = [[5, 12, 13], [8, 15, 17], [3, 4, 5], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]];
  let [H, D, Z] = T[0], rn = 6, rd = 5;
  if (seed) { [H, D, Z] = r.of(T); [rn, rd] = r.of([[1, 2], [3, 5], [4, 5], [6, 5], [3, 4], [2, 3]]); }
  const v = rn / rd, ans = v * Z / D;
  const dec = [2, 5].includes(rd) ? String(v) : fr(rn, rd);
  return {
    id: 'line', p: { H, D, Z, v, ans }, opening: ['rate'], main: 'related-rates', commits: 2,
    prompt: `A rope runs from the bow of the boat to a ring on the quay, $${H}$ m above the bow. Ines hauls the rope in at a steady $${dec}$ metres per second. How fast is the boat moving across the water when it is $${D}$ m from the quay wall?`,
    asks: [
      num('s', 'The boat is moving at', ans, 'related-rates', { unit: 'm/s', diag: [
        [v, "That is the rope's speed. The boat and the rope are not going the same way."],
        [-ans, 'The size is right. It asks how fast, so give the speed as positive.'],
        [v * D / Z, 'That takes a share of the rope\'s speed along the water. But the rope also <i>swings</i> as it shortens. Tie the lengths together first, then differentiate.'],
        [0, 'If everything was turned into a number first, there was nothing left to change. Differentiate, then substitute.']] }),
      pick('q', 'She keeps hauling at the same speed. As the boat gets nearer, it goes', ['slower', 'at the same speed', 'faster'], 2, 'related-rates', { why: ['Look at the fraction you multiplied by. What happens to it as the boat comes in?', 'Only the rope is steady. Look at what the rope\'s speed gets multiplied by.', null] }),
    ],
    trace: [
      expr('L', 'Rope length, when the boat is $x$ metres out: $L=$', p => sqrt(p.x * p.x + H * H), { x: [1, 30] }, 'algebra', { diag: [
        [`x+${H}`, 'Those two lengths meet at a right angle.'], [`x^2+${H * H}`, 'That is $L^2$.']] }),
      expr('dL', "Differentiate in time. In terms of $x$ and the boat's speed $v$, the rope's speed is", p => p.x * p.v / sqrt(p.x * p.x + H * H), { x: [1, 30], v: [0.5, 3] }, 'chain', { diag: [
        [`x/sqrt(x^2+${H * H})`, '$x$ is changing in time too. Its own rate has to appear.'],
        [`v/(2sqrt(x^2+${H * H}))`, 'The inside of the root needs its own derivative.']] }),
    ],
    help: [
      `Two lengths are changing and one is not. Which is which? Draw the triangle and write a letter on anything that moves. Only $${H}$ gets to be a number for now.`,
      'One equation has to be true at <b>every</b> moment, not just this one. Differentiate that, with respect to time. Freeze the numbers in only afterwards.',
      { picture: 'triangle', H, text: `Slide the boat. When the rope shortens by a little, does the boat move by the same amount, less, or more?` },
    ],
    solution: `Let $x$ be the distance to the wall and $L$ the rope. Always, $L^2=x^2+${H * H}$. Differentiate in time: $2L\\,\\dfrac{dL}{dt}=2x\\,\\dfrac{dx}{dt}$, so $\\dfrac{dx}{dt}=\\dfrac{L}{x}\\cdot\\dfrac{dL}{dt}$.
      <br>Now freeze it: $x=${D}$, $L=${Z}$, $\\dfrac{dL}{dt}=-${dec}$. The speed is $\\dfrac{${Z}}{${D}}\\cdot ${dec}=${fr(rn * Z, rd * D, true)}$ m/s.
      <br>$L/x$ grows as $x$ shrinks, so the boat speeds up.`,
    rubric: ['Named the changing quantities before using numbers', 'One equation true at every moment', 'Differentiated in time, with a rate on each changing quantity', 'Substituted only after differentiating', 'Speed with units'],
  };
}

export function wave(seed) {
  const r = rng(seed * 3571 + 17);
  let k = 2, A = 48;
  if (seed) { k = r.of([1, 2, 3]); A = { 1: r.of([4, 8, 6]), 2: r.of([16, 32, 40]), 3: r.of([54, 72, 108]) }[k]; }
  const b = 3 * k * k, sl = -2 * A * k / (16 * k ** 4);
  return {
    id: 'wave', p: { k, A, b, sl }, opening: ['shape', 'candidates'], main: 'concavity', commits: 2,
    prompt: `Cut through the wave and its face is the curve $$y=\\frac{${A}}{x^2+${b}}$$ with $x$ and $y$ in metres. It is about to break, and a wave breaks where its face is <b>steepest</b>. Look at the right-hand side, $x>0$. Where is that, and what is the slope there?`,
    asks: [
      num('x', 'Steepest at $x=$', k, 'concavity', { unit: 'm', diag: [
        [0, 'That is the crest. For an instant it is level there: the slope is zero.'],
        [-k, 'That is on the left-hand face. The question is about $x>0$.'],
        [sqrt(b), `Check the zero of $y''$ again. The $x^2$ has a coefficient.`]] }),
      num('m', 'Slope there', sl, 'chain', { diag: [
        [-sl, 'The size is right. Walk to the right along that face. Up or down?'],
        [A / (k * k + b), 'That is the height of the wave there, not its slope.']] }),
    ],
    trace: [
      expr('d1', "$y'=$", p => -2 * A * p.x / (p.x * p.x + b) ** 2, { x: [0.2, 5] }, 'product-quotient', { diag: [
        [`-${A}/(x^2+${b})^2`, 'The inside, $x^2+' + b + '$, has a derivative of its own.'],
        [`${2 * A}x/(x^2+${b})^2`, 'Check the sign. To the right of the crest the wave is going down.']] }),
      expr('d2', "$y''=$", p => 2 * A * (3 * p.x * p.x - b) / (p.x * p.x + b) ** 3, { x: [0.2, 5] }, 'higher'),
      set('z', "Every $x$ where $y''=0$", [-k, k], 'concavity', { diag: [[v => v.length === 1 && same(Math.abs(v[0]), k), 'One of them. The wave has two faces.']] }),
    ],
    help: [
      'Not the highest point, and not where the slope is zero. You want the slope to be as large as it gets. So which function are you really looking for the extreme of?',
      { picture: 'plank', k, A, b, text: "Slide the plank down the face. It tips further and further, and then, at one place, it starts to level out again. The face is bending one way before that place and the other way after it." },
      `Steepness is $y'$. Its extremes are where <i>its</i> derivative is zero, and the derivative of $y'$ is $y''$.`,
    ],
    solution: `$y'=\\dfrac{-${2 * A}x}{(x^2+${b})^2}$. The slope is most extreme where $y''=\\dfrac{${2 * A}(3x^2-${b})}{(x^2+${b})^3}=0$, so $x^2=${k * k}$ and $x=${k}$ on the right.
      <br>$y''$ changes from negative to positive there, so $y'$ stops falling and starts to rise: that is its least value. $y'(${k})=${fr(-2 * A * k, 16 * k ** 4, true)}$.`,
    rubric: ['Recognised that “steepest” is about an extreme of $y\'$', "Correct $y'$", "Correct $y''$ and its zeros", "Checked that $y''$ changes sign", 'Gave the slope its sign'],
  };
}

export function runner(seed) {
  const r = rng(seed * 2221 + 23);
  // run speed, wade speed, sqrt(a^2-b^2), offshore, length, as exact tenths
  let c = { a: 6.5, b: 2.5, s: 6, d: 36, L: 80 };
  if (seed) c = r.of([{ a: 5, b: 3, s: 4, d: 24, L: r.of([50, 60, 70]) }, { a: 5, b: 4, s: 3, d: 30, L: r.of([55, 70, 90]) }, { a: 8.5, b: 4, s: 7.5, d: 30, L: r.of([50, 76]) }, { a: 6.5, b: 2.5, s: 6, d: 24, L: r.of([49, 62]) },
    { a: 5, b: 3, s: 4, d: 40, L: 20 }, { a: 5, b: 4, s: 3, d: 30, L: 30 }]);
  const off = c.d * c.b / c.s, ends = off >= c.L, x = ends ? 0 : c.L - off;
  const T = q => q / c.a + sqrt((c.L - q) ** 2 + c.d ** 2) / c.b;
  const inner = `(${c.L}-x)^2+${c.d ** 2}`;
  const order = [0, 1, 2, 3];
  const opts = ['$T$ is continuous on a closed interval, and I compared $T$ at every critical point and at both ends', "$T'$ is zero there", 'It lies between running the whole way and going straight in', "$T''$ is positive at that one point"];
  const why = [null, 'Flat is not the same as lowest. Peaks are flat too.', 'Plenty of places lie between those two. Why this one?', 'That makes it lowest nearby. It says nothing about the far ends.'];
  if (seed) order.sort(() => r() - 0.5); else order.splice(0, 4, 1, 2, 0, 3);
  return {
    id: 'runner', p: { ...c, off, x, T }, opening: ['model'], main: 'opt-setup', commits: 2, long: true,
    prompt: `The light is ${c.d} m straight out from a point ${c.L} m along the seawall. The runner covers $${c.a}$ metres a second on the wall and $${c.b}$ metres a second through the water, in a straight line either way. They may leave the wall anywhere. What is the least time in which they can reach the light?
      <br>Let $x$ be how far they run before leaving the wall.`,
    asks: [
      expr('T', 'Total time, $T(x)=$', p => T(p.x), { x: [0, c.L] }, 'opt-setup', { diag: [
        [`${c.a}x+${c.b}sqrt(${inner})`, 'Those are speeds multiplied by distances. How do you get a time?'],
        [`x/${c.a}+sqrt(x^2+${c.d ** 2})/${c.b}`, 'That is a different $x$. Here $x$ is what they have already run. How far along is left?'],
        [`x/${c.b}+sqrt(${inner})/${c.a}`, 'The two speeds are on the wrong legs.'],
        [`x/${c.a}+(${c.L}-x+${c.d})/${c.b}`, 'In the water they cut the corner.'],
        [`x/${c.a}+(${inner})/${c.b}`, 'That second length is still squared.']] }),
      ivals('dom', '$x$ can be anything in', [[0, c.L]], 'opt-setup', { hold: '[a, b]', diag: [
        [v => v[0][1] === Infinity, 'Running past the light and coming back is never quicker. Where does it stop making sense?'],
        [v => v[0][0] < 0, 'Would they ever start by running the wrong way?']] }),
      num('x', 'They should leave the wall at $x=$', x, 'opt-solve', { unit: 'm', diag: [
        [off, 'That is how far <i>short</i> of the light they leave the wall. What is $x$ measured from?'],
        [c.L - off, 'Solve it again and look at the sign. That point is behind them. Where does that leave the ends?'],
        [c.L, 'That is one end. It is a candidate, not yet an answer.']] }),
      num('t', 'and the least time is', T(x), 'opt-solve', { unit: 's' }),
      pick('why', 'That is the least time of <b>all</b>, because', order.map(i => opts[i]), order.indexOf(0), 'opt-justify', { why: order.map(i => why[i]) }),
    ],
    trace: [
      expr('leg', 'Distance through the water', p => sqrt((c.L - p.x) ** 2 + c.d ** 2), { x: [0, c.L] }, 'algebra', { diag: [[`sqrt(x^2+${c.d ** 2})`, 'Which side of the triangle is $x$?'], [inner, 'Still squared.']] }),
      expr('dT', "$T'(x)=$", p => 1 / c.a - (c.L - p.x) / (c.b * sqrt((c.L - p.x) ** 2 + c.d ** 2)), { x: [0, c.L] }, 'chain', { diag: [
        [`1/${c.a}+(${c.L}-x)/(${c.b}sqrt(${inner}))`, `The inside of $(${c.L}-x)^2$ has a derivative of $-1$.`]] }),
    ],
    help: [
      `Before any calculus: what can the runner choose? What are they trying to make small? What can they not change? Say the smallest and largest $x$ could possibly be.`,
      'Time is distance over speed, once for each surface. One leg is $x$ long. The other is the long side of a right triangle.',
      { picture: 'route', ...c, text: 'Move the point where they leave the wall. The clock only shows whole seconds. Is the quickest route the shortest one?' },
    ],
    solution: `$T(x)=\\dfrac{x}{${c.a}}+\\dfrac{\\sqrt{${inner}}}{${c.b}}$ on $[0,${c.L}]$.
      <br>$T'(x)=\\dfrac1{${c.a}}-\\dfrac{${c.L}-x}{${c.b}\\sqrt{${inner}}}=0$ gives $${c.L}-x=${+off.toFixed(4)}$${ends ? `, which would need $x<0$. No critical point lies in the interval, so only the ends are left` : `, so $x=${+x.toFixed(4)}$`}.
      <br>Compare: $T(0)\\approx${T(0).toFixed(2)}$${ends ? '' : `, $T(${+x.toFixed(4)})=${+T(x).toFixed(4)}$`}, $T(${c.L})\\approx${T(c.L).toFixed(2)}$. The least is at $x=${+x.toFixed(4)}$.`,
    rubric: ['Said what varies and what is being minimised', 'A correct function of one variable', 'Stated the possible values of $x$', 'Correct derivative and critical point', 'Compared with <b>both ends</b>, or gave another complete argument', 'Answered the question asked, with units'],
  };
}

export const STILLS = { crane, wheel, line, wave, runner };
