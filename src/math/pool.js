/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// Unlabelled problems for the Watch and for loose pages. Every template is original.
// None of them names its method in the prompt.
import { rng, fr, co, sg, num, expr, ivals, set, pick, same } from './kit.js';
const { PI, sqrt, sin, cos, tan, exp, log } = Math;
const P = {};
const def = (id, main, opening, make) => { P[id] = seed => ({ id, main, opening, commits: 2, trace: [], ...make(rng(seed * 9176 + id.length * 131 + id.charCodeAt(0) * 7 + id.charCodeAt(id.length - 1))) }); };
const X = (a, b) => ({ x: [a, b] });

// ---------------- Foundations ----------------
def('arc-back', 'inv-trig', ['values'], r => {
  const [n, d, f] = r.of([[5, 4, 'sin'], [7, 6, 'sin'], [5, 3, 'sin'], [2, 3, 'sin'], [4, 3, 'cos'], [7, 4, 'cos'], [7, 6, 'cos'], [5, 6, 'tan'], [3, 4, 'tan']]);
  const th = n * PI / d, F = { sin, cos, tan }[f], G = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[f], a = G(F(th));
  const rg = { sin: '[-\\tfrac{\\pi}2,\\tfrac{\\pi}2]', cos: '[0,\\pi]', tan: '(-\\tfrac{\\pi}2,\\tfrac{\\pi}2)' }[f];
  return { prompt: `Find the exact value of $$\\arc${f}\\!\\left(\\${f}\\frac{${co(n)}\\pi}{${d}}\\right).$$`,
    asks: [num('a', 'Value', a, 'inv-trig', { diag: [[th, `The two do not simply cancel. What values can $\\arc${f}$ give back?`], [-a, 'Right size. Check which side of zero the inner value is on.'], [a * 180 / PI, 'Right angle, in degrees. Radians here.']] })],
    trace: [num('v', `$\\${f}$ of the inside angle`, F(th), 'unit-circle')],
    help: [`An inverse function gives back exactly one angle, from one fixed range. Is $${fr(n, d)}\\pi$ in it?`, `$\\arc${f}$ only returns angles in $${rg}$. Work out the inner value first, then find the angle <b>in that range</b> that has it.`],
    solution: `The angle $${fr(n, d)}\\pi$ is outside $${rg}$. Evaluate the inside first, then take the angle in that range with the same ${f === 'sin' ? 'sine' : f === 'cos' ? 'cosine' : 'tangent'}: $${fr(Math.round(a / PI * 12), 12)}\\pi$.`,
    rubric: ['Evaluated the inner value with its sign', `Gave an angle inside $${rg}$`] };
});
def('peel', 'compose', ['values'], r => {
  const a = r.int(2, 7), b = r.int(1, 6), k = r.int(2, 5), f = r.of(['sin', 'cos', 'ln']);
  const FF = { sin, cos, ln: log }[f];
  return { prompt: `Let $g(x)=x^2+${a}$. If $$(h\\circ g)(x)=\\sqrt{x^2+${a + b}}+${k}\\${f}(x^2+${a}),$$ find $h(x)$.`,
    asks: [expr('h', '$h(x)=$', p => sqrt(p.x + b) + k * FF(p.x), X(1, 9), 'compose', { diag: [[`sqrt(x+${a + b})+${k}${f}(x)`, `Under the root, $x^2+${a + b}$ is $g(x)$ plus how much?`], [`sqrt(x^2+${b})+${k}${f}(x)`, '$h$ is handed $g(x)$ whole. The square is already inside it.']] })],
    help: ['$h$ never sees $x$. It sees $g(x)$. Call that $u$.', `Set $u=x^2+${a}$ and rewrite each piece using only $u$. Then swap the letter back.`],
    solution: `With $u=x^2+${a}$, $x^2+${a + b}=u+${b}$. So $h(u)=\\sqrt{u+${b}}+${k}\\${f}(u)$, that is $h(x)=\\sqrt{x+${b}}+${k}\\${f}(x)$.`, rubric: ['Rewrote every $x$ in terms of $g(x)$', 'No leftover $x^2$'] };
});
def('logs', 'explog', ['values'], r => {
  const a = r.int(2, 4), b = r.int(2, 5), c = r.of([2, 3]);
  return { prompt: `Simplify, with no exponentials or logarithms left: $$e^{${a}\\ln x+\\ln(${b}y)-\\frac1${c}\\ln z}$$ for positive $x,y,z$.`,
    asks: [expr('s', 'Simplified', p => p.x ** a * b * p.y / p.z ** (1 / c), { x: [0.5, 3], y: [0.5, 3], z: [0.5, 3] }, 'explog', { diag: [[`x^${a}+${b}y-z^(1/${c})`, 'A sum in the exponent becomes a product, not a sum.'], [`${a}x*${b}y/z^(1/${c})`, `$${a}\\ln x$ is $\\ln$ of what?`]] })],
    help: ['Split the exponent first. $e^{A+B}$ is what, in terms of $e^A$ and $e^B$?', 'A number in front of a log can move inside it as a power. Then $e$ and $\\ln$ undo each other.'],
    solution: `$e^{\\ln x^${a}}\\cdot e^{\\ln(${b}y)}\\cdot e^{-\\ln z^{1/${c}}}=\\dfrac{${b}x^${a}y}{\\sqrt${c === 3 ? '[3]' : ''}{z}}$.`, rubric: ['Turned the sum into a product', 'Moved coefficients to powers', 'Handled the minus sign as division'] };
});
def('one-ratio', 'trig-id', ['values'], r => {
  const [o, a, h] = r.of([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), q = r.of([2, 3]);
  const s = q === 2 ? 1 : -1, c = -1;
  return { prompt: `Suppose $\\cos\\theta=-\\dfrac{${a}}{${h}}$ and $${q === 2 ? '\\dfrac{\\pi}{2}<\\theta<\\pi' : '\\pi<\\theta<\\dfrac{3\\pi}{2}'}$. Find $\\tan\\theta$ and $\\sin 2\\theta$.`,
    asks: [num('t', '$\\tan\\theta=$', s * o / (c * a), 'trig-id', { diag: [[-s * o / (c * a), 'Right size. What signs do sine and cosine have in that quadrant?'], [s * a / (c * o), 'Upside down.']] }), num('d', '$\\sin 2\\theta=$', 2 * s * o * c * a / h / h, 'trig-id', { diag: [[2 * s * o / h, 'Doubling the angle is not doubling the sine.'], [-2 * s * o * c * a / h / h, 'Right size. Check the signs.']] })],
    trace: [num('s', '$\\sin\\theta=$', s * o / h, 'trig-id', { diag: [[-s * o / h, 'Is the point above or below the axis?']] })],
    help: ['Sketch the point on a circle in that quadrant before you compute anything. Which coordinates are negative?', '$\\sin^2\\theta+\\cos^2\\theta=1$ gives the size of sine. The quadrant gives its sign. Then $\\sin2\\theta=2\\sin\\theta\\cos\\theta$.'],
    solution: `$\\sin\\theta=${fr(s * o, h)}$ in that quadrant. $\\tan\\theta=${fr(s * o, c * a)}$, $\\sin2\\theta=2\\cdot${fr(s * o, h)}\\cdot${fr(c * a, h).replace('-', '(-') + ')'}=${fr(2 * s * o * c * a, h * h)}$.`, rubric: ['Found the missing side', 'Chose the sign from the quadrant', 'Used the double-angle identity'] };
});

// ---------------- Limits ----------------
def('conj', 'lim-algebra', ['algebra', 'form'], r => {
  const k = r.int(2, 5), c = r.int(1, 5), a = k * k - c, m = r.of([1, 2, 3]);
  const den = m === 1 ? `x${sg(-c)}` : `${m}x${sg(-m * c)}`;
  return { prompt: `Evaluate $$\\lim_{x\\to ${c}}\\frac{\\sqrt{x${a ? sg(a) : ''}}-${k}}{${den}}.$$`,
    asks: [num('l', 'Limit', 1 / (2 * k * m), 'lim-algebra', { diag: [[1 / k / m, 'Two equal pieces add in the bottom after the conjugate.'], [0, 'Both top and bottom go to zero. That form does not decide anything yet.'], [2 * k * m, 'Upside down.']] })],
    help: ['Put the number in. What form do you get, and does that settle it?', `The top is a difference with a root. Multiply top and bottom by the matching <i>sum</i>, and something cancels.`],
    solution: `Form $0/0$. Multiply by the conjugate: the top becomes $x${sg(a - k * k)}=x-${c}$, which cancels. $\\dfrac{1}{${co(m)}${m === 1 ? '' : ''}(\\sqrt{x${a ? sg(a) : ''}}+${k})}\\to ${fr(1, 2 * k * m)}$.`, rubric: ['Identified $0/0$', 'Multiplied by the conjugate correctly', 'Cancelled before substituting', 'Kept $\\lim$ until substituting'] };
});
def('trig-lim', 'trig-limit', ['algebra', 'form'], r => {
  const a = r.int(2, 7), b = r.int(2, 5);
  return { prompt: `Evaluate, using $\\lim_{u\\to0}\\frac{\\sin u}{u}=1$: $$\\lim_{x\\to0}\\frac{1-\\cos(${b}x)}{x\\sin(${a}x)}.$$`,
    asks: [num('l', 'Limit', b * b / (2 * a), 'trig-limit', { diag: [[b / a, 'Cosine does not behave like sine near zero. $1-\\cos$ needs rewriting first.'], [b * b / a, 'After the conjugate, $1+\\cos$ is still down there. What does it go to?'], [2 * a / b / b, 'Upside down.']] })],
    help: ['$1-\\cos$ is awkward. What could you multiply it by to turn it into something made of sines?', `Multiply top and bottom by $1+\\cos(${b}x)$. Then pair every sine with its own angle.`],
    solution: `Multiply by $1+\\cos ${b}x$: $\\dfrac{\\sin^2(${b}x)}{x\\sin(${a}x)(1+\\cos ${b}x)}=\\left(\\dfrac{\\sin ${b}x}{${b}x}\\right)^2\\cdot\\dfrac{${a}x}{\\sin ${a}x}\\cdot\\dfrac{${b * b}}{${a}(1+\\cos ${b}x)}\\to${fr(b * b, 2 * a)}$.`, rubric: ['Used the conjugate or an identity', 'Matched each sine to its own angle', 'Balanced the constants', 'Evaluated what was left'] };
});
def('asym', 'lim-inf', ['algebra'], r => {
  const a = r.int(1, 5), b = r.int(1, 4), c = r.int(2, 5), k = r.int(1, 9), m = r.int(1, 9);
  return { prompt: `Find every horizontal asymptote of $$f(x)=\\frac{${co(a)}x+\\sqrt{${b === 1 ? '' : b * b}x^2+${k}}}{${c}x-${m}}.$$`,
    asks: [set('h', '$y=$', [(a + b) / c, (a - b) / c].filter((v, i, z) => z.findIndex(w => same(w, v)) === i), 'lim-inf', { hold: 'all of them, commas between', diag: [[v => v.length === 1 && same(v[0], (a + b) / c), 'That is one direction. Look the other way too.'], [v => v.length === 1, 'There are two directions to check.']] })],
    help: ['As $x$ runs off to one side and then the other, which terms still matter?', '$\\sqrt{x^2}$ is $|x|$. For negative $x$ that is $-x$.'],
    solution: `As $x\\to\\infty$, the root behaves like $${co(b)}x$: limit $${fr(a + b, c)}$. As $x\\to-\\infty$, it behaves like $-${co(b)}x$: limit $${fr(a - b, c)}$. So $y=${fr(a + b, c)}$ and $y=${fr(a - b, c)}$.`, rubric: ['Checked both directions', 'Used $\\sqrt{x^2}=|x|$', 'Answered with equations $y=\\dots$'] };
});
def('hole', 'inf-limit', ['algebra'], r => {
  const a = r.int(1, 4), b = -r.int(1, 5), k = r.int(2, 6);
  return { prompt: `Let $$f(x)=\\frac{${k}x${sg(-k * a)}}{(x${sg(-a)})(x${sg(-b)})}.$$ Give every vertical asymptote, and the limit from the right at it.`,
    asks: [set('v', '$x=$', [b], 'inf-limit', { diag: [[v => v.length === 2, 'The bottom is zero at both. But is the top?'], [v => v.length === 1 && same(v[0], a), 'The top vanishes there too. Cancel and look again.'], [v => v.length === 1 && same(v[0], -b), 'What value makes that factor zero?']] }), num('r', 'Limit from the right', Infinity, 'one-sided', { hold: 'inf, -inf, or a number', diag: [[v => v === -Infinity, 'Just to the right of it, what sign is the bottom?']] })],
    help: ['A zero on the bottom is a suspect, not a verdict. What does the top do at the same place?', 'Factor the top and cancel. What is left really does blow up at one place. Put in a number slightly to its right.'],
    solution: `$f(x)=\\dfrac{${k}}{x${sg(-b)}}$ for $x\\ne${a}$. So $x=${a}$ is a hole and $x=${b}$ is the only vertical asymptote. Just right of it the bottom is small and positive: $+\\infty$.`, rubric: ['Cancelled the common factor', 'Rejected the hole', 'Gave the sign from the right side', 'Wrote the asymptote as an equation'] };
});
def('patch', 'continuity', ['algebra', 'theorem'], r => {
  const c = r.int(1, 3), q = r.int(1, 4), m = r.int(2, 5);
  const L = c + q + 0, a = (L - m) / c; // (x^2+(q-c)x-qc)/(x-c) -> c+q
  return { prompt: `Find $a$ so that $f$ is continuous everywhere. $$f(x)=\\begin{cases}\\dfrac{x^2${q === c ? '' : sg(q - c, 'x')}${sg(-q * c)}}{x-${c}} & x<${c}\\\\[4pt] ax+${m} & x\\ge ${c}\\end{cases}$$`,
    asks: [num('a', '$a=$', a, 'continuity', { diag: [[-m / c, 'The top piece does not go to zero there. Both its top and bottom do.'], [L - m, `You have $a$ times something. What is $x$ at the seam?`]] })],
    trace: [num('l', `Limit of the first piece as $x\\to${c}^-$`, L, 'lim-algebra')],
    help: ['Only one place could possibly go wrong. What has to agree there?', `Factor the top of the first piece. Its limit at $x=${c}$ must equal what the second piece gives at $x=${c}$.`],
    solution: `The first piece factors to $x+${q}$, with limit $${L}$ at $x=${c}$. The second gives $${co(c)}a+${m}$. So $a=${fr(L - m, c)}$.`, rubric: ['Compared one-sided limits at the seam', 'Factored rather than substituting $0/0$', 'Solved for $a$'] };
});
def('ivt', 'ivt', ['theorem'], r => {
  const [a, b] = r.of([[4, 1], [5, 1], [5, 3], [6, 3], [7, 3]]);
  const f = x => x ** 3 - a * x + b, opts = [[0, 1], [1, 2], [2, 3]], good = opts.filter(([p, q]) => f(p) * f(q) < 0);
  return { prompt: `Which of $[0,1]$, $[1,2]$, $[2,3]$ does the Intermediate Value Theorem <b>guarantee</b> contain a solution of $x^3-${a}x+${b}=0$?`,
    asks: [ivals('i', 'Guaranteed in', good, 'ivt', { hold: '[0,1] U [1,2]', diag: [[v => v.length < good.length, 'At least one more changes sign.'], [v => v.length > good.length, 'One of those has the same sign at both ends. That is not a guarantee.']] })],
    help: ['You do not need to solve it. You need the sign of one function at four places.', 'Continuous, and positive at one end and negative at the other: it must cross. Same sign at both ends: no promise either way.'],
    solution: `$f(0)=${f(0)},\\ f(1)=${f(1)},\\ f(2)=${f(2)},\\ f(3)=${f(3)}$. $f$ is a polynomial, so continuous. Sign changes on $${good.map(([p, q]) => `[${p},${q}]`).join('$ and $')}$.`, rubric: ['Moved everything to one side', 'Evaluated all four ends', 'Said that $f$ is continuous', 'Compared signs, not sizes'] };
});
def('pinch', 'squeeze', ['theorem'], r => {
  const c = r.int(1, 4), k = r.int(2, 6), A = r.of([1, 2]);
  // k - A(x-c)^2 <= f <= k + (x-c)^4 style, expanded a little
  return { prompt: `For all $x$ near $${c}$, $$${k}-${co(A)}(x-${c})^2\\ \\le\\ f(x)\\ \\le\\ ${k}+|x-${c}|.$$ Find $\\displaystyle\\lim_{x\\to${c}}\\bigl(x\\,f(x)\\bigr)$.`,
    asks: [num('l', 'Limit', c * k, 'squeeze', { diag: [[k, 'That is the limit of $f$. There is an $x$ in front.']] })],
    help: ['You are never told what $f$ is. You are told where it is trapped.', 'Take the limit of both walls. If they agree, $f$ has no choice.'],
    solution: `Both bounds go to $${k}$ as $x\\to${c}$, so by the squeeze theorem $f(x)\\to${k}$. Then $x f(x)\\to ${c}\\cdot${k}=${c * k}$.`, rubric: ['Took both outer limits', 'Named the squeeze theorem', 'Finished with the product'] };
});

// ---------------- Differentiation ----------------
def('define', 'def-deriv', ['define'], r => {
  const kind = r.of(['root', 'recip']);
  if (kind === 'root') {
    const k = r.int(2, 4), a = r.int(1, 3), s = k * k - a; // f = sqrt(x+s) at a
    const S = sg(s);
    return { prompt: `Let $f(x)=\\sqrt{x${S}}$. Use the <b>limit definition</b> to find $f'(${a})$, then give the tangent line at $x=${a}$.`,
      asks: [num('m', `$f'(${a})=$`, 1 / (2 * k), 'def-deriv', { diag: [[1 / k, 'Two equal roots add in the bottom.']] }), expr('t', '$y=$', p => k + (p.x - a) / (2 * k), X(-3, 6), 'tangent', { diag: [[`(1/${2 * k})x+${k}`, 'The line has to pass through the point. Use $x-a$, not $x$.']] })],
      help: ['Write the difference quotient with this $f$ in it. Do not simplify yet.', 'The top is a difference of two roots. Multiply by the sum of the same two roots, and an $h$ will cancel.'],
      solution: `$\\displaystyle\\lim_{h\\to0}\\frac{\\sqrt{${k * k}+h}-${k}}{h}=\\lim_{h\\to0}\\frac{h}{h(\\sqrt{${k * k}+h}+${k})}=${fr(1, 2 * k)}$. Point $(${a},${k})$: $y=${k}+${fr(1, 2 * k)}(x-${a})$.`, rubric: ['Wrote the limit definition', 'Conjugate, then cancelled $h$', 'Kept $\\lim$ in every line until the end', 'Line through the right point'] };
  }
  const a = r.int(1, 3), k = r.int(1, 3), n = a + k;
  return { prompt: `Let $f(x)=\\dfrac{1}{x+${k}}$. Use the <b>limit definition</b> to find $f'(${a})$, then give the tangent line at $x=${a}$.`,
    asks: [num('m', `$f'(${a})=$`, -1 / n / n, 'def-deriv', { diag: [[1 / n / n, 'Watch the order of subtraction when you combine the fractions.']] }), expr('t', '$y=$', p => 1 / n - (p.x - a) / n / n, X(-3, 6), 'tangent', { diag: [[`-x/${n * n}+1/${n}`, 'The line has to pass through the point. Use $x-a$, not $x$.']] })],
    help: ['Write the difference quotient with this $f$ in it. Do not simplify yet.', 'Put the two small fractions over a common denominator. An $h$ appears on top and cancels.'],
    solution: `$\\displaystyle\\lim_{h\\to0}\\frac1h\\left(\\frac1{${n}+h}-\\frac1{${n}}\\right)=\\lim_{h\\to0}\\frac{-1}{${n}(${n}+h)}=-\\tfrac1{${n * n}}$. Line: $y=\\tfrac1{${n}}-\\tfrac1{${n * n}}(x-${a})$.`, rubric: ['Wrote the limit definition', 'Common denominator, then cancelled $h$', 'Kept $\\lim$ until the end', 'Line through the right point'] };
});
def('powers', 'power-rule', ['rules'], r => {
  const a = r.int(2, 6), b = r.int(2, 7), n = r.of([2, 3]), k = r.of([2, 3, 4]), c = r.int(2, 5);
  return { prompt: `Differentiate: $$y=${a}\\sqrt[3]{x}-\\frac{${b}}{x^${n}}+e^{${k}}+${c}e^x$$`,
    asks: [expr('d', "$y'=$", p => a / 3 * p.x ** (-2 / 3) + b * n * p.x ** (-n - 1) + c * exp(p.x), X(0.3, 3), 'power-rule', { diag: [
      [`(${a}/3)x^(-2/3)+${b * n}x^(-${n + 1})+${k}+${c}e^x`, `$e^{${k}}$ is a number, about ${Math.exp(k).toFixed(1)}. How fast does a number change?`],
      [`(${a}/3)x^(-2/3)+${b * n}x^(-${n + 1})+e^${k}+${c}e^x`, `$e^{${k}}$ has no $x$ in it.`],
      [`(${a}/3)x^(-2/3)+${b * n}x^(-${n + 1})+${c}x*e^x`, 'The power rule is for a variable <i>base</i>. In $e^x$ the variable is upstairs.'],
      [`(${a}/3)x^(-2/3)+${b}x^(-${n + 1})+${c}e^x`, `Bring the power down as well as lowering it.`],
      [`(${a}/3)x^(-2/3)-${b * n}x^(-${n + 1})+${c}e^x`, 'A minus, times a negative power.']] })],
    help: ['Rewrite the root and the fraction as powers of $x$ before you differentiate anything. Which term is just a number?', `$\\sqrt[3]x=x^{1/3}$ and $\\frac1{x^${n}}=x^{-${n}}$. $e^x$ is its own derivative. $e^{${k}}$ is a constant.`],
    solution: `$y=${a}x^{1/3}-${b}x^{-${n}}+e^{${k}}+${c}e^x$, so $y'=${fr(a, 3)}x^{-2/3}+${b * n}x^{-${n + 1}}+${c}e^x$.`, rubric: ['Rewrote as powers', 'Constant gives zero', '$e^x$ left alone'] };
});
def('nest', 'chain', ['rules'], r => {
  const a = r.int(2, 6), f = r.of(['sin', 'cos']);
  const q = p => exp(p.x) / (p.x + a), dq = p => exp(p.x) * (p.x + a - 1) / (p.x + a) ** 2;
  const g = `e^x/(x+${a})`, dg = `(e^x(x+${a})-e^x)/(x+${a})^2`, bad = `((x*e^x)(x+${a})-e^x)/(x+${a})^2`, D = f === 'sin' ? 'cos' : '-sin';
  return { prompt: `Differentiate: $$y=\\${f}\\!\\left(\\frac{e^x}{x+${a}}\\right)$$`,
    asks: [expr('d', "$y'=$", p => (f === 'sin' ? cos(q(p)) : -sin(q(p))) * dq(p), X(-1, 2), 'chain', { diag: [
      [`${D}(${g})*${bad}`, 'The outside is right. Look at the derivative of $e^x$ again: no $x$ comes down.'],
      [`${D}(${dg})`, 'The inside goes back <i>unchanged</i>. Its derivative multiplies from outside.'], [`${D}(${g})`, 'That is the outside only. The inside is changing too.'],
      [f === 'cos' ? `sin(${g})*${dg}` : `-cos(${g})*${dg}`, 'Check the sign.']] })],
    trace: [expr('i', 'Derivative of the inside', dq, X(-1, 2), 'product-quotient', { diag: [[bad, 'The derivative of $e^x$ is $e^x$. No $x$ comes down.'], [`(e^x-e^x(x+${a}))/(x+${a})^2`, 'The top of the quotient rule is in the wrong order.'], ['e^x', 'A quotient is not differentiated top over bottom.']] })],
    help: ['What is the <b>last</b> thing you would do if you were evaluating this with a number? That is the outside.', 'Differentiate the outside and leave the inside untouched. Then multiply by the derivative of the inside, which is a quotient.'],
    solution: `$y'=${f === 'sin' ? '\\cos' : '-\\sin'}\\!\\left(\\dfrac{e^x}{x+${a}}\\right)\\cdot\\dfrac{e^x(x+${a})-e^x}{(x+${a})^2}$.`, rubric: ['Outside derivative with the inside unchanged', 'Quotient rule in the right order', 'Multiplied the two'] };
});
def('arc-exp', 'invtrig-deriv', ['rules'], r => {
  const a = r.int(2, 6), f = r.of(['arctan', 'arcsin']);
  const u = `${a}^x`;
  return { prompt: `Differentiate: $$y=\\${f}(${a}^{${f === 'arcsin' ? '-x' : 'x'}})${f === 'arcsin' ? '\\qquad(x>0)' : ''}$$`,
    asks: [f === 'arctan'
      ? expr('d', "$y'=$", p => log(a) * a ** p.x / (1 + a ** (2 * p.x)), X(-1, 1.2), 'invtrig-deriv', { diag: [[`${u}/(1+(${u})^2)`, `The derivative of $${a}^x$ is not itself. Only base $e$ does that.`], [`ln(${a})${u}/(1+x^2)`, 'The inside has to go into the formula whole, squared.'], [`1/(1+(${u})^2)`, 'The inside is changing too.'], [`x*${a}^(x-1)/(1+(${u})^2)`, 'The variable is upstairs, so this is not the power rule.']] })
      : expr('d', "$y'=$", p => -log(a) * a ** -p.x / sqrt(1 - a ** (-2 * p.x)), X(0.3, 3), 'invtrig-deriv', { diag: [[`ln(${a})${a}^(-x)/sqrt(1-${a}^(-2x))`, 'One more link in the chain: the $-x$.'], [`-ln(${a})${a}^(-x)/(1+${a}^(-2x))`, 'That is the shape of arctangent\'s derivative.'], [`-${a}^(-x)/sqrt(1-${a}^(-2x))`, `Base $${a}$ brings out a factor.`]] })],
    help: ['Two functions, one inside the other. Name each, and write each one\'s derivative on its own first.', `$\\frac{d}{dx}${a}^x=\\ln(${a})\\,${a}^x$. And the inverse trig formula takes the whole inside, squared.`],
    solution: f === 'arctan' ? `$y'=\\dfrac{1}{1+(${a}^x)^2}\\cdot\\ln(${a})\\,${a}^x$.` : `$y'=\\dfrac{1}{\\sqrt{1-${a}^{-2x}}}\\cdot\\bigl(-\\ln(${a})\\,${a}^{-x}\\bigr)$.`, rubric: ['Correct inverse trig derivative', 'Whole inside squared', `Factor $\\ln ${a}$`] };
});
def('russian', 'chain', ['rules'], r => {
  const m = r.int(3, 6), n = r.int(2, 5);
  return { prompt: `Differentiate: $$y=\\tan^{${n}}\\!\\bigl(\\sin^{${m}}x\\bigr)$$`,
    asks: [expr('d', "$y'=$", p => { const u = sin(p.x) ** m; return n * tan(u) ** (n - 1) / cos(u) ** 2 * m * sin(p.x) ** (m - 1) * cos(p.x); }, X(0.3, 1.3), 'chain', { diag: [
      [`${n}tan^${n - 1}(sin^${m}(x))*sec^2(sin^${m}(x))*cos(x)`, `$\\sin^{${m}}x$ is itself a power. There is one more layer.`], [`${n}tan^${n - 1}(sin^${m}(x))*${m}sin^${m - 1}(x)*cos(x)`, 'The tangent itself was never differentiated.'],
      [`${n}tan^${n - 1}(sin^${m}(x))*sec^2(sin^${m}(x))`, 'Two of the four layers are done.']] })],
    help: [`Write it with brackets: $\\bigl(\\tan((\\sin x)^{${m}})\\bigr)^{${n}}$. How many layers?`, 'Four: a power, a tangent, a power, a sine. One factor for each, outside to inside.'],
    solution: `$y'=${n}\\tan^{${n - 1}}(\\sin^{${m}}x)\\cdot\\sec^2(\\sin^{${m}}x)\\cdot${m}\\sin^{${m - 1}}x\\cdot\\cos x$.`, rubric: ['Outer power', '$\\sec^2$ with the inside unchanged', 'Inner power', 'Innermost derivative'] };
});
def('curve', 'implicit', ['rules'], r => {
  const a = r.int(1, 3), b = r.int(1, 3), p = r.int(1, 3), q = r.of([1, 2, -1]); // x^2 + a x y + b y^2 = K at (p,q)
  const K = p * p + a * p * q + b * q * q, N = -(2 * p + a * q), D = a * p + 2 * b * q;
  if (D === 0 || N === 0) return P.curve.alt;
  return { prompt: `The curve $x^2+${co(a)}xy+${co(b)}y^2=${K}$ passes through $(${p},${q})$. Find the slope there, and the tangent line.`,
    asks: [num('m', 'Slope', N / D, 'implicit', { diag: [[-N / D, 'Check the sign when you moved terms across.'], [-2 * p / (2 * b * q), '$xy$ is a product of two changing things.'], [D / N, 'Upside down.']] }), expr('t', '$y=$', z => q + N / D * (z.x - p), X(-4, 4), 'tangent')],
    trace: [expr('d', "$\\dfrac{dy}{dx}$ in terms of $x$ and $y$", z => -(2 * z.x + a * z.y) / (a * z.x + 2 * b * z.y), { x: [1, 3], y: [0.5, 2] }, 'implicit')],
    help: ['$y$ is not a letter standing still. It moves when $x$ moves. Every time you differentiate a $y$, something has to come with it.', 'Differentiate both sides. $xy$ needs the product rule. Then gather everything with $y\'$ on one side.'],
    solution: `$2x+${co(a)}y+${co(a)}xy'+${2 * b}yy'=0$, so $y'=-\\dfrac{2x+${co(a)}y}{${co(a)}x+${2 * b}y}$. At $(${p},${q})$: $${fr(N, D)}$. Line: $y=${q}${N / D < 0 ? '' : '+'}${fr(N, D)}(x-${p})$.`, rubric: ["Product rule on $xy$, with $y'$", "Chain rule on $y^2$", "Solved for $y'$", 'Line through the given point'] };
});
def('mirror', 'inv-deriv', ['rules', 'tangent'], r => {
  const a = r.int(1, 4), fa = r.int(2, 6), m = r.of([-2, -3, 2, 4, 5]);
  const ga = a * fa + a, gm = fa + a * m + 1;
  if (Math.abs(gm) <= 1) return P.mirror.alt;
  return { prompt: `$f$ is invertible with $f(${a})=${fa}$ and $f'(${a})=${m}$. Let $g(x)=x f(x)+x$, also invertible. Find the tangent line to $y=g^{-1}(x)$ at $x=g(${a})$.`,
    asks: [expr('t', '$y=$', z => a + (z.x - ga) / gm, X(-5, 20), 'inv-deriv', { diag: [[`${ga}+(${gm})(x-${a})`, 'That is the tangent to $g$ itself. The inverse swaps the coordinates.'], [`${a}+(${gm})(x-${ga})`, 'Right point. When the axes swap, what happens to a slope?'], [`${a}-(x-${ga})/(${gm})`, 'A reciprocal, not a negative reciprocal.']] })],
    trace: [num('g', `$g(${a})=$`, ga, 'algebra'), num('m', `$g'(${a})=$`, gm, 'product-quotient', { diag: [[m + 1, '$xf(x)$ is a product.'], [a * m, 'The product rule has two terms, and there is a $+x$.']] })],
    help: ['Do $g$ first and forget the inverse exists. What point is on $g$, and what slope does it have there?', 'The inverse has the same picture with the axes swapped: the point $(a,b)$ becomes $(b,a)$ and the slope turns upside down.'],
    solution: `$g(${a})=${ga}$. $g'(x)=f(x)+xf'(x)+1$, so $g'(${a})=${gm}$. The inverse passes through $(${ga},${a})$ with slope $${fr(1, gm)}$: $y=${a}${gm < 0 ? '' : '+'}${fr(1, gm)}(x-${ga})$.`, rubric: ['Product rule for $g$', 'Swapped the point', 'Reciprocal slope'] };
});
def('both-moving', 'log-diff', ['rules'], r => {
  const a = r.int(1, 4), f = r.of(['x', 'sin']);
  const E = f === 'x' ? p => p.x : p => sin(p.x), dE = f === 'x' ? () => 1 : p => cos(p.x), eT = f === 'x' ? 'x' : '\\sin x', eS = f === 'x' ? 'x' : 'sin(x)', dT = f === 'x' ? '' : '\\cos x\\,';
  return { prompt: `Differentiate, for $x>0$: $$y=(x^2+${a})^{${eT}}$$`,
    asks: [expr('d', "$y'=$ (in terms of $x$)", p => (p.x ** 2 + a) ** E(p) * (dE(p) * log(p.x ** 2 + a) + E(p) * 2 * p.x / (p.x ** 2 + a)), X(0.3, 2.5), 'log-diff', { diag: [[`(${eS})(x^2+${a})^(${eS}-1)*2x`, 'The power rule needs a constant power. This one moves.'], [`(x^2+${a})^(${eS})*ln(x^2+${a})`, 'That treats the base as a constant. It moves too.'], [`${f === 'x' ? '' : 'cos(x)*'}ln(x^2+${a})+(${eS})*2x/(x^2+${a})`, "That is $y'/y$. One step left."]] })],
    help: ['Is this a power, or an exponential? Look at both the base and the exponent.', 'Neither rule fits when both move. Take $\\ln$ of both sides to bring the exponent down, then differentiate.'],
    solution: `$\\ln y=${eT}\\ln(x^2+${a})$. Differentiate: $\\dfrac{y'}{y}=${dT}\\ln(x^2+${a})+${eT}\\cdot\\dfrac{2x}{x^2+${a}}$. Multiply back by $y=(x^2+${a})^{${eT}}$.`, rubric: ['Took logs of both sides', 'Product rule on the right', "$y'/y$ on the left", 'Multiplied back by $y$, in terms of $x$'] };
});
def('shadow', 'related-rates', ['rate'], r => {
  const [p, d, H, v] = r.of([[6, 10, 16, 3], [5, 12, 11, 2], [6, 9, 15, 4], [4, 10, 12, 2], [5, 6, 14, 3]]);
  // lamp height H lowering at v; person height p stands d away; shadow s = p d/(H-p)
  const a = p * d * v / (H - p) ** 2;
  return { prompt: `A lamp hangs on a line above the ground. A post $${p}$ ft tall stands $${d}$ ft from the spot directly below it. The lamp is being lowered at $${v}$ ft/s. How fast is the post's shadow growing when the lamp is $${H}$ ft up?`,
    asks: [num('s', 'Shadow grows at', a, 'related-rates', { unit: 'ft/s', diag: [[-a, 'Right size. Lower lamp, longer shadow. Which sign is that?'], [p * d / (H - p), 'That is the length of the shadow at that moment.'], [v, 'The lamp and the shadow do not move at the same speed.']] })],
    trace: [expr('s', 'Shadow length when the lamp is $h$ feet up', z => p * d / (z.h - p), { h: [p + 1, 30] }, 'algebra', { diag: [[`${p}*${d}/h`, 'Similar triangles: the big one reaches all the way to the tip of the shadow.']] })],
    help: ['What is moving? What stays put? Draw the light grazing the top of the post and reaching the ground.', 'Two similar triangles share the tip of the shadow. Write the shadow\'s length using $h$ alone, then differentiate in time.'],
    solution: `$\\dfrac{s}{${p}}=\\dfrac{s+${d}}{h}$ gives $s=\\dfrac{${p * d}}{h-${p}}$. $\\dfrac{ds}{dt}=\\dfrac{-${p * d}}{(h-${p})^2}\\cdot\\dfrac{dh}{dt}=\\dfrac{-${p * d}}{${(H - p) ** 2}}(-${v})=${fr(p * d * v, (H - p) ** 2)}$ ft/s.`, rubric: ['Similar triangles with the full base', 'One equation before any substitution', 'Sign of $dh/dt$', 'Units'] };
});
def('drain', 'related-rates', ['rate'], r => {
  const [R, H, h, q] = r.of([[2, 6, 3, 2], [3, 9, 6, 4], [4, 8, 2, 3], [3, 6, 4, 5], [5, 10, 4, 6]]);
  const k = R / H, a = q / (PI * (k * h) ** 2);
  return { prompt: `Water drains from a cone-shaped tank, point down, at $${q}$ cubic feet per minute. The tank is $${H}$ ft tall and $${R}$ ft in radius at the top. How fast is the depth falling when it is $${h}$ ft? $\\left(V=\\tfrac13\\pi r^2h\\right)$`,
    asks: [num('s', 'Depth is falling at', a, 'related-rates', { unit: 'ft/min', diag: [[-a, 'Right size. It already says falling, so give the size.'], [q / (PI * R * R), "That uses the tank's radius. How wide is the water?"], [q / (PI * h * h), 'The radius is not the depth. How are they tied together?']] })],
    trace: [expr('V', 'Volume in terms of depth $h$ only', z => PI * k * k * z.h ** 3 / 3, { h: [0.5, H] }, 'algebra', { diag: [[`pi*${R * R}*h/3`, "The water's radius shrinks with the depth."]] })],
    help: ['Three things are linked: volume, depth, radius. You only care about two. Can one be written with another?', `The water is a smaller copy of the tank, so $\\dfrac rh=\\dfrac{${R}}{${H}}$. Remove $r$ before differentiating.`],
    solution: `$r=${fr(R, H)}h$, so $V=${fr(R * R, 3 * H * H)}\\pi h^3$ and $\\dfrac{dV}{dt}=${fr(R * R, H * H)}\\pi h^2\\dfrac{dh}{dt}$. With $\\dfrac{dV}{dt}=-${q}$, $h=${h}$: falling at $\\dfrac{${fr(q * H * H, R * R * h * h)}}{\\pi}$ ft/min.`, rubric: ['Similar triangles to remove $r$', 'Differentiated $V$ in time', 'Substituted after differentiating', 'Direction and units'] };
});
def('near', 'linearize', ['tangent'], r => {
  const kind = r.of(['cbrt', 'root', 'tan', 'exp']);
  const dx = r.of([0.3, -0.3, 0.6, 0.2]), n = r.of([2, 3]);
  const K = {
    cbrt: () => { const A = n ** 3, d = n * n * 3 / 10 * (dx > 0 ? 1 : -1); return [`\\sqrt[3]{${+(A + d).toFixed(2)}}`, A, n + d / (3 * n * n), `\\sqrt[3]{x}`, `\\tfrac{1}{${3 * n * n}}`, n]; },
    root: () => { const m = r.int(3, 6), A = m * m, d = 2 * m / 10 * (dx > 0 ? 1 : -1); return [`\\sqrt{${+(A + d).toFixed(2)}}`, A, m + d / (2 * m), `\\sqrt x`, `\\tfrac1{${2 * m}}`, m]; },
    tan: () => [`\\tan\\!\\left(\\tfrac{\\pi}{4}-0.03\\right)`, PI / 4, 1 - 0.06, `\\tan x`, '2', 1],
    exp: () => [`e^{${dx / 10}}`, 0, 1 + dx / 10, `e^x`, '1', 1],
  }[kind]();
  const [T, A, L, fT, m, y0] = K;
  return { prompt: `Use linear approximation to estimate $${T}$. State the centre you used and give a decimal.`,
    asks: [num('a', 'Centre $a=$', A, 'linearize', { diag: [[v => kind !== 'exp' && Math.abs(v - A) < 0.35 * Math.max(1, Math.abs(A) * .2) && v !== A, 'That is the awkward number itself. Stand somewhere you can evaluate exactly.']] }), num('e', 'Estimate', L, 'linearize', { exactDecimal: true, diag: [[2 * y0 - L, 'Which side of the centre are you on?']] })],
    help: ['You cannot evaluate that. What is the closest place you <b>can</b> evaluate, exactly, without a calculator?', 'Name the function. Name the easy point. Find the height and slope <b>there</b>, then walk along the tangent for the small remaining step.'],
    solution: `$f(x)=${fT}$, centre $${kind === 'tan' ? '\\tfrac{\\pi}4' : A}$: height $${y0}$, slope $${m}$. Estimate $${+L.toFixed(6)}$.`, rubric: ['Named the function', 'Chose a centre that can be evaluated exactly', 'Height and slope both at the centre', 'Step is (point − centre), with its sign'] };
});

// ---------------- Applications ----------------
def('ends', 'abs-extrema', ['candidates'], r => {
  const [a, b, lo, hi] = r.of([[6, 9, 0, 5], [9, 24, 1, 6], [3, 0, -1, 4], [12, 36, 1, 7], [6, 9, -1, 4]]);
  const f = x => x ** 3 - a * x * x + b * x, D = sqrt(a * a - 3 * b), cr = [(a - D) / 3, (a + D) / 3].filter(x => x > lo && x < hi);
  const cd = [lo, ...cr, hi], vs = cd.map(f), M = Math.max(...vs), m = Math.min(...vs);
  return { prompt: `Find the largest and smallest values of $$f(x)=x^3-${a}x^2${b ? `+${b}x` : ''}$$ on $[${lo},${hi}]$.`,
    asks: [num('M', 'Largest', M, 'abs-extrema'), num('m', 'Smallest', m, 'abs-extrema')],
    trace: [set('c', "Every $x$ with $f'(x)=0$ in the interval", cr, 'critical'), set('v', 'Values at every candidate', vs, 'abs-extrema', { diag: [[(v, s) => s.missing > 0 && !s.extra, 'Right so far. Is every candidate in there, ends included?']] })],
    help: ['On a closed interval there are only a few places an extreme can hide. List them before judging.', "Zeros of $f'$ inside the interval, and both ends. Put each into $f$."],
    solution: `Candidates: $${cd.map(x => fr(Math.round(x * 3), 3)).join(',\\ ')}$. Values: $${vs.map(x => +x.toFixed(3)).join(',\\ ')}$. Largest $${+M.toFixed(4)}$, smallest $${+m.toFixed(4)}$.`, rubric: ['Correct derivative and zeros', 'Dropped anything outside the interval', 'Included both ends', "Evaluated $f$, not $f'$"] };
});
def('bend', 'concavity', ['shape'], r => {
  const k = r.of([2, 3, 4, 5]), s = r.of([1, -1]);
  // f'' = s * 2x (x^2 - 3k^2)/(x^2+k^2)^3
  const q = sqrt(3) * k, up = s > 0 ? [[-q, 0], [q, Infinity]] : [[-Infinity, -q], [0, q]];
  const near = `\\frac{${s < 0 ? '-' : ''}2x(x^2-${3 * k * k})}{(x^2+${k * k})^3}`;
  return { prompt: `$f$ is defined for all $x$, with $$f'(x)=\\frac{${s < 0 ? 'x^2-' + k * k : k * k + '-x^2'}}{(x^2+${k * k})^2},\\qquad f''(x)=${near}.$$ Where is $f$ concave up? Where is it decreasing? Exact endpoints.`,
    asks: [ivals('u', 'Concave up on', up, 'concavity', { hold: '(a, b) U (c, inf)', diag: [
      [v => same(v.flat().reduce((z, w) => z + (Number.isFinite(w) ? Math.abs(w) : 0), 0), 2 * q) && v.length === 2, "Those are where it is concave <i>down</i>. Test one number between the zeros."],
      [v => v.length === 1 && up.some(i => same(i[0], v[0][0]) && same(i[1], v[0][1])), "That is one of them. $f''$ has three zeros, so test all four pieces."]] }),
    ivals('d', 'Decreasing on', s < 0 ? [[-k, k]] : [[-Infinity, -k], [k, Infinity]], 'first-test', { hold: '(a, b)' })],
    trace: [set('z', "Zeros of $f''$", [-q, 0, q], 'algebra', { diag: [[v => v.length === 2, 'There is a factor of $x$ out front.'], [v => v.length === 3, `Simplify $\\sqrt{${3 * k * k}}$ again.`]] })],
    help: ["Two different questions, two different functions. Which one is about slope and which about bending?", "Mark the zeros of $f''$ on a line. They cut it into pieces. Try one easy number in <b>each</b> piece and write the sign."],
    solution: `$f''=0$ at $x=0,\\pm${co(k)}\\sqrt3$. ${s > 0 ? 'Testing each piece gives $-,+,-,+$' : 'Testing each piece gives $+,-,+,-$'}. Concave up on $${up.map(([a, b]) => `(${a === -Infinity ? '-\\infty' : same(a, 0) ? 0 : a < 0 ? `-${co(k)}\\sqrt3` : `${co(k)}\\sqrt3`},${b === Infinity ? '\\infty' : same(b, 0) ? 0 : b < 0 ? `-${co(k)}\\sqrt3` : `${co(k)}\\sqrt3`})`).join('\\cup')}$. Decreasing where $f'<0$: $${s < 0 ? `(-${k},${k})` : `(-\\infty,-${k})\\cup(${k},\\infty)`}$.`, rubric: ["Found all three zeros of $f''$", 'Simplified the root correctly', 'Tested every piece', "Used $f'$ for decreasing and $f''$ for bending"] };
});
def('twice', 'lhopital', ['form'], r => {
  const a = r.int(2, 6), b = r.int(1, 4), kind = r.of(['exp', 'ln', 'cos']);
  const K = {
    exp: [`e^{${a}x}-1-${a}x`, a * a / 2, `${a}e^{${a}x}-${a}`],
    ln: [`\\ln(1+${a}x)-${a}x`, -a * a / 2, `\\frac{${a}}{1+${a}x}-${a}`],
    cos: [`\\cos(${a}x)-1`, -a * a / 2, `-${a}\\sin(${a}x)`],
  }[kind];
  const den = b === 1 ? '\\sin(x^2)' : `${b}x^2`, L = K[1] / b;
  return { prompt: `Evaluate $$\\lim_{x\\to0}\\frac{${K[0]}}{${den}}.$$`,
    asks: [num('l', 'Limit', L, 'lhopital', { hold: 'number, inf, or DNE', diag: [
      [v => v === 'DNE', 'After one round it may look like zero over something. Put the <b>same</b> value of $x$ in the top and the bottom, and look at the form again.'],
      [2 * L, 'The bottom needed differentiating twice as well.'], [-L, 'Right size. Follow the sign.'], [0, 'Zero over what? Check the bottom at the same moment.']] })],
    trace: [pick('f', 'After one round of differentiating top and bottom, the form at $x=0$ is', ['$0/0$ again', 'zero over a non-zero number', 'a non-zero number over zero'], 0, 'lhopital', { why: [null, 'Evaluate the bottom at $x=0$ too, not just the top.', 'Evaluate the top at $x=0$ again.'] })],
    help: ['What do the top and the bottom each go to? Write that form down beside the limit.', 'After differentiating, stop and check the form <b>again</b>. If it still says $0/0$, it is allowed to happen again. If it does not, stop.'],
    solution: `Form $0/0$. Differentiate: top $${K[2]}$, bottom $${b === 1 ? '2x\\cos(x^2)' : 2 * b + 'x'}$. At $x=0$ that is $0/0$ again. Differentiate again and evaluate: $${fr(kind === 'exp' ? a * a : -a * a, 2 * b)}$.`, rubric: ['Stated $0/0$ before the first use', 'Correct derivatives', 'Stated $0/0$ before the second use', 'Kept $\\lim$ until substituting'] };
});
def('one-power', 'lhopital-power', ['form'], r => {
  const a = r.of([2, 3, 4, -2, -3]), b = r.int(2, 5), kind = r.of(['zero', 'inf']);
  return { prompt: kind === 'zero' ? `Evaluate $$\\lim_{x\\to0}\\,(1${sg(a, 'x')})^{${b}/x}.$$` : `Evaluate $$\\lim_{x\\to\\infty}\\left(1${a < 0 ? '-' : '+'}\\frac{${Math.abs(a)}}{x}\\right)^{${b}x}.$$`,
    asks: [num('l', 'Limit', exp(a * b), 'lhopital-power', { diag: [[1, 'The base goes to 1, but the power runs away. Neither wins on its own.'], [a * b, 'That is the limit of the logarithm. Undo it.'], [exp(a), `The $${b}$ in the power matters.`]] })],
    trace: [num('k', 'Limit of $\\ln y$', a * b, 'lhopital-power')],
    help: ['The exponent is the trouble. What brings an exponent down to ground level?', 'Call the whole thing $y$. Find the limit of $\\ln y$ as a quotient, then remember you took a log.'],
    solution: `$\\ln y$ has the form $\\infty\\cdot0$. Written as a quotient it is $0/0$, and its limit is $${a * b}$. So $y\\to e^{${a * b}}$.`, rubric: ['Took $\\ln$', 'Rewrote as $0/0$ and said so', 'Differentiated correctly', 'Exponentiated at the end'] };
});
def('box', 'opt-setup', ['model'], r => {
  const s = r.of([2, 3, 4, 5]), kind = r.of(['open', 'can4']);
  if (kind === 'open') { // open-top square base, volume 4s^3 -> x=2s, h=s
    const V = 4 * s ** 3, S = 12 * s * s;
    return { prompt: `An open-topped box with a square base must hold $${V}$ cubic inches. What dimensions use the least material?`, long: true,
      asks: [expr('A', 'Material as a function of the base side $x$', p => p.x ** 2 + 4 * V / p.x, X(1, 20), 'opt-setup', { diag: [[`2x^2+${4 * V}/x`, 'It has no top.'], [`x^2+${V}/x`, 'Count the sides.'], [`x^2+${2 * V}/x`, 'Count the sides.']] }), num('x', 'Base side', 2 * s, 'opt-solve', { unit: 'in' }), num('h', 'Height', s, 'opt-solve', { unit: 'in' }),
        pick('j', 'Why is it the least of all $x>0$?', ["$A'<0$ to the left of it and $A'>0$ to the right, everywhere", "$A'=0$ there", 'A box cannot be larger than that'], 0, 'opt-justify', { why: [null, 'Flat is not the same as lowest.', 'There is no such limit here.'] })],
      trace: [expr('h', 'Height in terms of $x$', p => V / p.x ** 2, X(1, 20), 'opt-setup')],
      help: ['What can you choose? What is fixed? What do you want small?', 'Unfold the box and lay the pieces flat: one square and four rectangles. Use the volume to get rid of the height.'],
      solution: `$h=\\dfrac{${V}}{x^2}$, $A(x)=x^2+\\dfrac{${4 * V}}{x}$ for $x>0$. $A'=2x-\\dfrac{${4 * V}}{x^2}=0$ at $x=${2 * s}$, $h=${s}$. $A'$ is negative before and positive after, so it is the global minimum: $${S}$ in².`, rubric: ['Correct surfaces, none extra', 'One variable, using the constraint', 'Domain $x>0$', 'Critical point', 'Global argument', 'Answered with both dimensions'] };
  }
  const m = r.of([4, 6, 8, 10]); // poster-like: rectangle under y = m^2*3 - x^2 -> x=m
  const H = 3 * m * m;
  return { prompt: `A rectangle sits on the $x$-axis with its two upper corners on $y=${H}-x^2$. What is the largest area it can have?`, long: true,
    asks: [expr('A', 'Area as a function of the right-hand corner $x$', p => 2 * p.x * (H - p.x ** 2), X(0.5, sqrt(H) - .3), 'opt-setup', { diag: [[`x(${H}-x^2)`, 'It reaches both sides of the axis.']] }), ivals('d', 'with $x$ in', [[0, sqrt(H)]], 'opt-setup', { diag: [[v => v[0][1] === H, 'Where does the curve meet the axis?'], [v => v[0][1] === Infinity, 'How far right before there is no height left?']] }), num('M', 'Largest area', 4 * m ** 3, 'opt-solve', { diag: [[m, 'That is where. The question asks how large.'], [2 * m ** 3, 'Half of it.']] })],
    help: ['Pick one corner and call its position $x$. Everything else about the rectangle follows from that one number.', 'Width is twice $x$. Height is the curve at $x$. Where must $x$ stop?'],
    solution: `$A(x)=2x(${H}-x^2)$ on $[0,${co(m)}\\sqrt3]$. $A'=${2 * H}-6x^2=0$ at $x=${m}$. $A$ is $0$ at both ends, so the maximum is $A(${m})=${4 * m ** 3}$.`, rubric: ['Width from both sides', 'Function of one variable', 'Domain', 'Critical point', 'Compared with ends', 'Answered with the area'] };
});
def('closest', 'opt-setup', ['model'], r => {
  const c = r.of([2, 3, 4, 5, 6]), x = c - 0.5;
  return { prompt: `Which point on the curve $y=\\sqrt{x}$ is closest to $(${c},0)$, and how far away is it?`, long: true,
    asks: [num('x', '$x=$', x, 'opt-solve', { diag: [[c, 'Directly above is not the shortest way when the curve slopes.']] }), num('d', 'Distance', sqrt(c - 0.25), 'opt-solve', { diag: [[c - 0.25, 'That is the distance squared.']] })],
    trace: [expr('D', 'Distance squared, in terms of $x$', p => (p.x - c) ** 2 + p.x, X(0, 9), 'opt-setup', { diag: [[`(x-${c})^2+x^2`, 'The height is $\\sqrt x$, not $x$.']] })],
    help: ['What do you want small? Write it for an arbitrary point on the curve.', 'The distance has a root over everything. Whatever makes the <b>squared</b> distance smallest makes the distance smallest too.'],
    solution: `$D^2=(x-${c})^2+x$ for $x\\ge0$. Derivative $2(x-${c})+1=0$ at $x=${fr(2 * c - 1, 2)}$. It is an upward parabola, so that is the least. Distance $\\sqrt{\\tfrac14+${fr(2 * c - 1, 2)}}=\\tfrac{\\sqrt{${4 * c - 1}}}{2}$.`, rubric: ['Objective in one variable', 'Minimised the square, and said why that is allowed', 'Reason it is the least of all', 'Took the root at the end'] };
});
def('bounds', 'mvt', ['theorem'], r => {
  const a = r.int(1, 3), fa = r.int(2, 9), lo = -r.int(1, 4), hi = r.int(1, 5), up = r.int(2, 4), dn = r.int(2, 4);
  return { prompt: `$g$ is differentiable everywhere, $g(${a})=${fa}$, and $${lo}\\le g'(x)\\le ${hi}$. What is the largest that $g(${a + up})$ could be? The largest that $g(${a - dn})$ could be?`,
    asks: [num('p', `$g(${a + up})\\le$`, fa + hi * up, 'mvt'), num('q', `$g(${a - dn})\\le$`, fa - lo * dn, 'mvt', { diag: [[fa + hi * dn, 'You are walking backwards. Which slope lifts you when you go left?'], [fa - hi * dn, 'That is the smallest it could be.']] })],
    help: ['How far can you climb if you know the steepest slope allowed?', 'To the left, everything reverses. A downhill slope, walked backwards, takes you up.'],
    solution: `By the Mean Value Theorem the change equals some slope times the step. Right: at most $${fa}+${hi}\\cdot${up}=${fa + hi * up}$. Left: $g(${a - dn})=${fa}-g'(c)\\cdot${dn}\\le ${fa}-(${lo})${dn}=${fa - lo * dn}$.`, rubric: ['Named the theorem', 'Used the right bound going right', 'Reversed correctly going left'] };
});
def('second', 'second-test', ['shape'], r => {
  const a = r.int(1, 4), s = r.of([1, -1]);
  return { prompt: `$f''$ is continuous, $f'(${a})=0$, $f'(0)=0$, and $$f''(x)=${s < 0 ? '-' : ''}x^2(x${sg(-(a + 1))})e^{x}.$$ What does the second derivative test say at each critical point?`,
    asks: [pick('p', `At $x=${a}$`, ['local maximum', 'local minimum', 'no conclusion'], s > 0 ? 0 : 1, 'second-test', { why: ['Check the sign of each factor there.', 'Check the sign of each factor there.', "$f''$ is not zero there."] }), pick('q', 'At $x=0$', ['local maximum', 'local minimum', 'no conclusion'], 2, 'second-test', { why: ["What is $f''(0)$?", "What is $f''(0)$?", null] })],
    help: ["You only need the sign of $f''$ at two places.", "Positive: cupped upward, so a flat spot is a bottom. Negative: a top. Zero: the test is silent. That is not the same as “neither”."],
    solution: `$f''(${a})$ has the sign of $${s < 0 ? '-' : ''}(${a}-${a + 1})$: ${s > 0 ? 'negative, a local maximum' : 'positive, a local minimum'}. $f''(0)=0$, so the test says nothing there.`, rubric: ['Evaluated the sign factor by factor', 'Correct classification', 'Said “inconclusive”, not “neither”'] };
});
def('back-up', 'ivp', ['undo'], r => {
  const a = r.int(2, 6), k = r.of([2, 3]), v0 = r.of([-3, -2, -1, 1, 2, 3, 4]), s0 = r.int(-3, 5);
  return { prompt: `An object has acceleration $a(t)=${a}t+${k * k}\\cos(${k}t)$, with $v(0)=${v0}$ and $s(0)=${s0}$. Find its position $s(t)$.`,
    asks: [expr('s', '$s(t)=$', p => a * p.t ** 3 / 6 - cos(k * p.t) + v0 * p.t + s0 + 1, { t: [0, 4] }, 'ivp', { diag: [
      [`${a}t^3/6-cos(${k}t)+(${v0})t+(${s0})`, `Put $t=0$ in. Does it give $${s0}$? Cosine is not zero there.`], [`${a}t^3/6-cos(${k}t)+(${s0 + 1})`, 'The first constant becomes a term of its own the second time.'], [`${a}t^3/6+cos(${k}t)+(${v0})t+(${s0 - 1})`, 'Differentiate that cosine back. Does the sign return?']] })],
    trace: [expr('v', '$v(t)=$', p => a * p.t ** 2 / 2 + k * sin(k * p.t) + v0, { t: [0, 4] }, 'antideriv', { diag: [[`${a}t^2/2+${k * k}sin(${k}t)+(${v0})`, 'Differentiate that back. How many factors come out?'], [`${a}t^2/2+${k ** 3}sin(${k}t)+(${v0})`, `Undoing the chain rule <i>divides</i> by $${k}$.`]] })],
    help: ['You were handed the end of the process. Which direction do you need to go, and how many times?', 'Each step back brings a constant. Pin it down <b>before</b> taking the next step.'],
    solution: `$v=${fr(a, 2)}t^2+${k}\\sin(${k}t)${v0 ? sg(v0) : ''}$. Then $s=${fr(a, 6)}t^3-\\cos(${k}t)${v0 ? sg(v0, 't') : ''}+C$, and $s(0)=-1+C=${s0}$ gives $C=${s0 + 1}$.`, rubric: ['Antiderivative with the inner constant divided out', 'First constant from $v(0)$', 'Second constant from $s(0)$, remembering $\\cos0=1$', 'Checked by differentiating'] };
});

// ---------------- Integration ----------------
def('split', 'ftc2', ['undo'], r => {
  const a = r.int(1, 4), b = r.int(1, 3), n = r.of([4, 9]);
  const s = sqrt(n), A = -2 * a / s + 2 * a + b * log(n);
  return { prompt: `Evaluate $$\\int_1^{${n}}\\frac{${co(a)}\\sqrt{x}+${co(b)}x}{x^2}\\,dx.$$`,
    asks: [num('I', 'Value', A, 'ftc2', { diag: [[-A, 'Top end minus bottom end.'], [A - b * log(n), 'What happened to $\\frac1x$?']] })],
    trace: [expr('s', 'The integrand, simplified to a sum of powers', p => a * p.x ** -1.5 + b / p.x, X(1, 9), 'algebra'), expr('F', 'An antiderivative', p => -2 * a / sqrt(p.x) + b * log(p.x), X(1, 9), 'antideriv', { upToConst: true, okNoC: true, diag: [[`(${a}*x^(3/2)/(3/2)+${b}x^2/2)/(x^3/3)`, 'A quotient cannot be undone top over bottom. Split it first.'], [`2*${a}/sqrt(x)+${b}ln(x)`, 'Differentiate $x^{-1/2}$ back. What sign comes out?']] })],
    help: ['There is no quotient rule for going backwards. Can the fraction become something simpler before you start?', 'Divide each term on top by $x^2$. You get two powers of $x$, and one of them is the special one.'],
    solution: `$\\dfrac{${co(a)}\\sqrt x+${co(b)}x}{x^2}=${co(a)}x^{-3/2}+${b === 1 ? '\\frac1x' : `\\frac{${b}}{x}`}$. Antiderivative $-\\dfrac{${2 * a}}{\\sqrt x}+${co(b)}\\ln|x|$. From 1 to ${n}: $${fr(2 * a * s - 2 * a, s)}+${co(b)}\\ln ${n}$.`, rubric: ['Split into powers first', '$x^{-1}$ gives $\\ln$', 'Correct power antiderivative', 'Top end minus bottom end'] };
});
def('plain', 'antideriv', ['undo'], r => {
  const k = r.int(2, 5), c = r.int(2, 6), m = r.of([2, 3, 4]);
  return { prompt: `Evaluate $$\\int\\left(e^{${k}x}+\\sin(${m}x)-${c}\\right)dx.$$`,
    asks: [expr('F', 'Result', p => exp(k * p.x) / k - cos(m * p.x) / m - c * p.x, X(-1, 1), 'antideriv', { upToConst: true, diag: [[`e^(${k}x)-cos(${m}x)/${m}-${c}x`, `Differentiate $e^{${k}x}$. What extra factor turns up?`], [`e^(${k}x)-cos(${m}x)-${c}x`, 'Differentiate each term back. Extra factors turn up.'], [`${k}e^(${k}x)-${m}cos(${m}x)-${c}x`, 'That multiplies. Going backwards, you divide.'], [`e^(${k}x)/${k}+cos(${m}x)/${m}-${c}x`, 'Differentiate that cosine back. Does the sign return?']] })],
    help: ['Guess, then differentiate your guess. What is it off by?', `$\\frac{d}{dx}e^{${k}x}=${k}e^{${k}x}$, so you need to <b>divide</b> by $${k}$ to go back.`],
    solution: `$\\tfrac1{${k}}e^{${k}x}-\\tfrac1{${m}}\\cos(${m}x)-${c}x+C$.`, rubric: ['Divided by each inner constant', 'Sign of cosine', '$+C$'] };
});
def('sum-int', 'sum-to-int', ['match'], r => {
  const a = r.int(1, 4), w = r.int(2, 6), kind = r.of(['ln', 'sqrt', 'sq']);
  const sam = `${a}+\\frac{${w}k}{N}`;
  const G = { ln: [`\\left(${sam}\\right)\\ln\\!\\left(${sam}\\right)`, p => p.x * log(p.x), 'x*ln(x)'], sqrt: [`\\sqrt{${a + 3}+\\frac{${w}k}{N}}`, p => sqrt(p.x + 3), 'sqrt(x+3)'], sq: [`\\left[${2 * a}+\\frac{${2 * w}k}{N}+\\left(${sam}\\right)^2\\right]`, p => 2 * p.x + p.x ** 2, '2x+x^2'] }[kind];
  return { prompt: `Find $b$ and $f(x)$ so that $$\\int_{${a}}^{b}f(x)\\,dx=\\lim_{N\\to\\infty}\\sum_{k=1}^{N}${G[0]}\\cdot\\frac{${w}}{N}.$$`,
    asks: [num('b', '$b=$', a + w, 'sum-to-int', { diag: [[w, 'That is the width of the whole interval. Where does it start?']] }), expr('f', '$f(x)=$', G[1], X(a, a + w), 'sum-to-int', { diag: [['sqrt(x)', `$x$ is $${sam}$, starting at $${a}$. The root holds more than that.`], [`sqrt(x+${a + 3})`, `The lower end is already $${a}$, so $x$ starts there.`]] })],
    trace: [num('w', '$\\Delta x\\cdot N$, the total width', w, 'sum-to-int')],
    help: ['One factor in that sum has nothing to do with $f$. It is the width of a strip. Find it first.', `Width $\\frac{${w}}{N}$, starting at $${a}$, so the $k$th sample sits at $x_k=${sam}$. Find that inside the sum and call it $x$.`],
    solution: `$\\Delta x=\\frac{${w}}{N}$, so the interval has length $${w}$ and $b=${a + w}$. With $x_k=${sam}$, the rest of the sum is $f(x)=${{ ln: 'x\\ln x', sqrt: '\\sqrt{x+3}', sq: '2x+x^2' }[kind]}$.`, rubric: ['Read off the width', 'Upper end is start plus width', 'Wrote the sample point', 'Rewrote <b>everything</b> in terms of it'] };
});
def('swap', 'u-bounds', ['rename'], r => {
  const n = r.of([2, 3]), kind = r.of(['sin', 'ln', 'tan']), a = r.int(1, 3);
  const K = { sin: [`\\int_0^{\\pi/2}(${a}+\\sin x)^{${n}}\\cos x\\,dx`, a, a + 1, `${a}+\\sin x`], ln: [`\\int_1^{e}\\frac{(${a}+\\ln x)^{${n}}}{x}\\,dx`, a, a + 1, `${a}+\\ln x`], tan: [`\\int_0^{\\pi/4}(${a}+\\tan x)^{${n}}\\sec^2x\\,dx`, a, a + 1, `${a}+\\tan x`] }[kind];
  const I = (K[2] ** (n + 1) - K[1] ** (n + 1)) / (n + 1);
  return { prompt: `Evaluate $$${K[0]}.$$`,
    asks: [num('I', 'Value', I, 'u-bounds', { diag: [[1 / (n + 1), `When $x$ is at the lower end, the renamed variable is not zero.`], [K[2] ** (n + 1) - K[1] ** (n + 1), `Going up a power divides.`]] })],
    trace: [set('b', 'The two ends, after renaming', [K[1], K[2]], 'u-bounds', { hold: 'lower, upper' })],
    help: ['Look for a piece whose <b>derivative</b> is also sitting there, waiting.', `Let $u=${K[3]}$. Then $du$ is the derivative of $u$ times $dx$. Convert the ends as well: put each $x$ into $u$.`],
    solution: `$u=${K[3]}$ runs from $${K[1]}$ to $${K[2]}$. $\\displaystyle\\int_{${K[1]}}^{${K[2]}}u^${n}\\,du=\\frac{${K[2] ** (n + 1)}-${K[1] ** (n + 1)}}{${n + 1}}=${fr(K[2] ** (n + 1) - K[1] ** (n + 1), n + 1)}$.`, rubric: ['Chose $u$ with its derivative present', '$du$ by <b>differentiating</b>', 'Converted both ends', 'Never mixed $x$ and $u$'] };
});
def('leftover', 'u-sub', ['rename'], r => {
  const a = r.int(1, 7);
  return { prompt: `Evaluate $$\\int x\\sqrt{x+${a}}\\,dx.$$`,
    asks: [expr('F', 'Result', p => 2 / 5 * (p.x + a) ** 2.5 - 2 * a / 3 * (p.x + a) ** 1.5, X(0, 8), 'u-sub', { upToConst: true, diag: [[`(x^2/2)(2/3)(x+${a})^(3/2)`, 'A product cannot be undone piece by piece.'], [`x(2/3)(x+${a})^(3/2)`, 'That $x$ is not a constant. It has to become part of $u$.']] })],
    trace: [pick('u', `With $u=x+${a}$, $du$ is`, ['$dx$', `$\\left(\\tfrac{x^2}{2}+${a}x\\right)dx$`, '$x\\,dx$'], 0, 'u-sub', { why: [null, 'That is the antiderivative of $u$. $du$ comes from the derivative.', 'Differentiate $x+' + a + '$.'] }), expr('g', 'The integrand, all in $u$', p => (p.u - a) * sqrt(p.u), { u: [a, a + 8] }, 'u-sub', { diag: [[`(u+${a})sqrt(u)`, `If $u=x+${a}$, what is $x$?`]] })],
    help: ['After you rename the inside, one $x$ is left standing. Can it be written with the new letter too?', `$u=x+${a}$ means $x=u-${a}$, and $du=dx$. Now multiply out before undoing anything.`],
    solution: `$u=x+${a}$, $du=dx$, $x=u-${a}$: $\\displaystyle\\int(u-${a})u^{1/2}du=\\int(u^{3/2}-${co(a)}u^{1/2})du=\\tfrac25(x+${a})^{5/2}-${fr(2 * a, 3)}(x+${a})^{3/2}+C$.`, rubric: ['$du$ by differentiating', 'Converted the leftover $x$', 'Expanded, then integrated', 'Returned to $x$, with $+C$'] };
});
def('moving-end', 'ftc1', ['rules'], r => {
  const f = r.of(['cos', 'sin']), n = r.int(2, 4), up = r() < .5;
  const F = { cos, sin }[f], dF = f === 'cos' ? p => -sin(p.x) : p => cos(p.x), sgn = up ? 1 : -1, dS = f === 'cos' ? '-sin(x)' : 'cos(x)';
  return { prompt: `Find $$\\frac{d}{dx}\\int_{${up ? '1' : `\\${f} x`}}^{${up ? `\\${f} x` : '1'}}\\sqrt{${n}+t^2}\\,dt.$$`,
    asks: [expr('d', 'Derivative', p => sgn * sqrt(n + F(p.x) ** 2) * dF(p), X(0.2, 1.4), 'ftc1', { diag: [[`${sgn < 0 ? '-' : ''}sqrt(${n}+${f}(x)^2)`, 'The end is itself moving, at its own rate.'], [`${sgn > 0 ? '-' : ''}sqrt(${n}+${f}(x)^2)*(${dS})`, up ? 'Check the sign.' : 'The moving end is at the bottom. What does flipping an integral do?'], [`${sgn < 0 ? '-' : ''}sqrt(${n}+x^2)`, 'The moving end goes in for $t$, not $x$ alone.']] })],
    help: ['You do not need to work out the integral. Think of it as an area with one moving edge.', 'Height at the moving edge, times how fast that edge moves. If the moving edge is at the bottom, flip and change sign.'],
    solution: `${up ? '' : 'Flip the ends, which changes the sign. '}The integrand at $t=\\${f} x$, times its derivative: $${sgn < 0 ? '-' : ''}\\sqrt{${n}+\\${f}^2x}\\cdot(${f === 'cos' ? '-\\sin x' : '\\cos x'})$.`, rubric: ['Substituted the moving end', 'Multiplied by its derivative', 'Sign from the order of the ends'] };
});
def('pieces', 'signed-area', ['graph', 'values'], r => {
  const A = r.int(2, 7), B = -r.int(1, 6), c = r.int(1, 3), k = r.int(2, 4);
  // int_1^5 f = A, int_3^5 f = B ; want int_1^3 (k f - c) dx, and int_5^3 f
  return { prompt: `Suppose $\\displaystyle\\int_1^5 f(x)\\,dx=${A}$ and $\\displaystyle\\int_3^5 f(x)\\,dx=${B}$. Find $$\\int_1^3\\bigl(${k}f(x)-${c}\\bigr)dx\\qquad\\text{and}\\qquad\\int_5^3 f(x)\\,dx.$$`,
    asks: [num('p', 'First', k * (A - B) - 2 * c, 'signed-area', { diag: [[k * (A - B) - c, `The integral of a constant is a rectangle. How wide?`], [k * (A + B) - 2 * c, 'Whole minus part. The part is negative.']] }), num('q', 'Second', -B, 'signed-area', { diag: [[B, 'The ends are reversed.']] })],
    help: ['Draw a line from 1 to 5 and mark 3. Which stretches do you know, and which do you want?', 'Whole = left part + right part. A constant contributes height times width.'],
    solution: `$\\int_1^3 f=${A}-(${B})=${A - B}$. Then $${k}\\cdot${A - B}-${c}\\cdot2=${k * (A - B) - 2 * c}$. Reversing the ends flips the sign: $${-B}$.`, rubric: ['Split the interval', 'Constant times width', 'Reversed ends change sign'] };
});
def('between', 'area-between', ['match', 'undo'], r => {
  const m = r.int(1, 3), c = r.of([0, 1, 2]), q = r.of([1, 2, 3]); // y=x^2 - q^2... : region between y = x^2 + c and y = m x + c + (m+q)*q? choose roots -q, m+q
  const a = -q, b = m + q, k = c + q * b; // line mx + k ; x^2+c = mx+k => (x+q)(x-b)=0
  const A = (b - a) ** 3 / 6;
  return { prompt: `Find the area of the region enclosed by $y=x^2${c ? '+' + c : ''}$ and $y=${co(m)}x+${k}$.`,
    asks: [num('A', 'Area', A, 'area-between', { diag: [[-A, 'Which curve is on top? Area is positive.']] })],
    trace: [set('x', 'Where they meet, $x=$', [a, b], 'algebra'), expr('h', 'Height of a vertical strip at $x$', p => m * p.x + k - p.x ** 2 - c, X(a, b), 'area-between', { diag: [[`x^2+${c}-${m}x-${k}`, 'Top minus bottom.']] })],
    help: ['Sketch both. Where does the region start and end? Which one is on top in between?', 'Slice it into vertical strips. Each is as tall as top minus bottom.'],
    solution: `They meet at $x=${a}$ and $x=${b}$. $\\displaystyle\\int_{${a}}^{${b}}\\bigl(${co(m)}x+${k - c}-x^2\\bigr)dx=${fr((b - a) ** 3, 6)}$.`, rubric: ['Found both crossings', 'Top minus bottom', 'Correct antiderivative and evaluation'] };
});
def('strips', 'riemann', ['match', 'graph'], r => {
  const c = r.of([12, 24, 60]), n = 4, h = 0.5, side = r.of(['left', 'right']);
  const f = x => c / (x + 1), xs = [0, 1, 2, 3].map(i => (side === 'left' ? i : i + 1) * h), S = xs.reduce((s, x) => s + f(x) * h, 0);
  return { prompt: `Estimate $\\displaystyle\\int_0^2\\frac{${c}}{x+1}\\,dx$ with $4$ rectangles of equal width, using <b>${side}</b> endpoints. Give an exact fraction or decimal. Is it too big or too small?`,
    asks: [num('S', 'Sum', S, 'riemann', { diag: [[S / h, 'Those are the heights. Each rectangle has a width too.']] }), pick('o', 'Compared with the true area it is', ['too big', 'too small'], side === 'left' ? 0 : 1, 'riemann', { why: ['The curve is falling. Draw one rectangle.', 'The curve is falling. Draw one rectangle.'] })],
    help: ['How wide is each rectangle? Mark the edges first, then decide which edge sets the height.', `Edges at $0,\\ 0.5,\\ 1,\\ 1.5,\\ 2$. Use the ${side} edge of each strip.`],
    solution: `Width $\\tfrac12$, heights at $${xs.join(',')}$. Sum $=${+S.toFixed(4)}$. The curve falls, so ${side} endpoints give ${side === 'left' ? 'too much' : 'too little'}.`, rubric: ['Width', 'Correct sample points', 'Multiplied by width', 'Reasoned from decreasing'] };
});

// two templates can hit a degenerate draw; they redraw deterministically
const redraw = (id) => { const g = P[id]; P[id] = seed => { for (let i = 0; i < 20; i++) { P[id].alt = null; const q = g(seed + i * 1000); if (q.asks) return q; } throw new Error('no draw ' + id); }; };
redraw('curve'); redraw('mirror');

// ---------------- Short ones, aimed at lines that cost points on paper ----------------
def('four-terms', 'explog-deriv', ['rules'], r => {
  const a = r.int(2, 5), b = r.int(2, 6), m = r.of([2, 3, 5, 7]), c = r.int(2, 7); const rest = `${m}^x*ln(${m})-${c}/x`;
  return { prompt: `Differentiate $$y=e^{${a}}+e^{${b}x}+${m}^{x}-${c}\\ln x.$$`,
    asks: [expr('d', "$y'=$", p => b * exp(b * p.x) + m ** p.x * log(m) - c / p.x, X(.4, 1.6), 'explog-deriv', { diag: [[`${a}+${b}e^(${b}x)+${rest}`, `$e^{${a}}$ has no $x$ in it. It is a number, about ${exp(a).toFixed(0)}.`], [`e^${a}+${b}e^(${b}x)+${rest}`, `$e^{${a}}$ has no $x$ in it. How fast does a number change?`], [`${b}x*e^(${b}x-1)+${rest}`, 'The power rule is for $x$ to a fixed power. Here the $x$ is upstairs.'], [`e^(${b}x)+${rest}`, `The inside of $e^{${b}x}$ has a derivative too.`], [`${b}e^(${b}x)+${m}^x-${c}/x`, `Only $e^x$ is its own derivative. What extra factor does $${m}^x$ pick up?`], [`${b}e^(${b}x)+x*${m}^(x-1)-${c}/x`, 'The power rule is for $x$ to a fixed power. Here the $x$ is upstairs.']] })],
    help: ['Four terms, four different rules. Point at the $x$ in each one. Is there one in all four?', `For a fixed base $b$, $\\frac{d}{dx}b^{x}=b^{x}\\ln b$. When the base is $e$, that factor is 1. Do not forget what is inside each exponent.`],
    solution: `$e^{${a}}$ is constant, so it gives 0. $e^{${b}x}$ gives $${b}e^{${b}x}$. $${m}^x$ gives $${m}^x\\ln ${m}$. So $y'=${b}e^{${b}x}+${m}^{x}\\ln ${m}-\\dfrac{${c}}{x}$.`, rubric: ['The constant went to zero', 'Chain rule on the exponential', `The factor $\\ln ${m}$`, 'Derivative of $\\ln x$'] };
});
def('table', 'product-quotient', ['rules'], r => {
  const a = r.int(1, 4), f = r.of([2, 3, 4, 5]), g = r.of([2, 3, 4]), df = r.of([-3, -2, 1, 2, 3]), dg = r.of([-2, -1, 2, 4]), P1 = df * g + f * dg, Q1 = (df * g - f * dg) / g / g;
  return { prompt: `You know only this about two differentiable functions: $$f(${a})=${f},\\quad f'(${a})=${df},\\quad g(${a})=${g},\\quad g'(${a})=${dg}.$$ Let $p=f\\cdot g$ and $q=f/g$. Find $p'(${a})$ and $q'(${a})$.`,
    asks: [num('p', `$p'(${a})=$`, P1, 'product-quotient', { diag: [[df * dg, 'The slope of a product is not the product of the slopes. Each factor takes a turn.']] }), num('q', `$q'(${a})=$`, Q1, 'product-quotient', { diag: [[df / dg, 'The slope of a quotient is not the quotient of the slopes.'], [-Q1, 'Right size. Which one is differentiated first on top?'], [Q1 * g * g, 'The top is right. What is it all over?'], [Q1 * g, 'The top is right. The bottom is squared.']] })],
    help: ['Write both rules with letters only, before any numbers go in.', "$(fg)'=f'g+fg'$ and $\\left(\\dfrac fg\\right)'=\\dfrac{f'g-fg'}{g^2}$. Now each letter is one entry in the list."],
    solution: `$p'=(${df})(${g})+(${f})(${dg})=${P1}$. $q'=\\dfrac{(${df})(${g})-(${f})(${dg})}{${g}^2}=${fr(df * g - f * dg, g * g)}$.`, rubric: ['Wrote the rules before substituting', 'Kept the order in the quotient', 'Squared the denominator'] };
});
def('around', 'trig-eq', ['values'], r => {
  const [t, ans, w] = r.of([['2\\cos x=1', [PI / 3, 5 * PI / 3], '$\\cos x=\\tfrac12$: how far across is one half'], ['2\\sin x=-\\sqrt3', [4 * PI / 3, 5 * PI / 3], '$\\sin x=-\\tfrac{\\sqrt3}2$: how far up is negative'], ['\\tan x=-1', [3 * PI / 4, 7 * PI / 4], '$\\tan x=-1$: up and across have equal size and opposite signs'], ['2\\cos x=-\\sqrt2', [3 * PI / 4, 5 * PI / 4], '$\\cos x=-\\tfrac{\\sqrt2}2$: how far across is negative'], ['2\\sin x\\cos x=\\cos x', [PI / 6, PI / 2, 5 * PI / 6, 3 * PI / 2], 'either $\\cos x=0$ or $\\sin x=\\tfrac12$'], ['2\\sin^2x=1', [PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4], '$\\sin x=\\pm\\tfrac{\\sqrt2}2$: both signs']]);
  const near = (u, v) => Math.abs(u - v) < 1e-6, inn = u => ans.some(z => near(z, u)), sh = x => { const [n, d] = [1, 2, 3, 4, 6].map(q => [x / PI * q, q]).find(([q]) => near(q, Math.round(q))); return `${Math.round(n) === 1 ? '' : Math.round(n)}\\pi${d > 1 ? '/' + d : ''}`; };
  return { prompt: `Find every $x$ in $[0,2\\pi)$ with $$${t}.$$`,
    asks: [set('x', 'Every $x$', ans, 'trig-eq', { hold: 'a, b, ...', diag: [[v => v.some(u => ans.some(z => near(z * 180 / PI, u)) && u > 7), 'Right directions, in degrees. Radians here.'], [(v, q) => q.missing > 0 && !q.extra, ans.length === 4 ? 'Those work. There are more: was something divided away, or a sign dropped?' : 'That one works. The circle passes that value once more.'], [v => v.some(u => !inn(u) && inn(PI / 2 - u)), 'Across and up have traded places. Cosine is across, sine is up.'], [v => v.some(u => !inn(u) && (inn(u + PI) || inn(u - PI) || inn(2 * PI - u) || inn(PI - u))), 'The reference angle is right. Check which quadrants have that sign.']] })],
    help: ['Draw the circle. Zero is at the right, and $\\pi/2$ is at the <b>top</b>. Mark every point that fits before you name any angle.', ans.length === 4 ? 'Do not divide by something that could be zero, and do not lose a sign with a square root. Split it into separate, simpler equations.' : 'Find the reference angle from the size, then use the sign to choose the quadrants. A full turn passes most values twice.', { picture: 'circle', full: true, text: `Go all the way round once and stop at every point that fits. Here, ${w}.` }],
    solution: `Here ${w}. On one full turn: $x=${ans.map(sh).join(',\\ ')}$.`, rubric: ['Found the reference angle', 'Used the sign to pick the quadrants', 'Found <b>every</b> solution in the interval'] };
});
def('three-turns', 'trig-deriv', ['rules'], r => {
  const a = r.int(2, 6), b = r.int(2, 6), c = r.int(2, 5), sec = x => 1 / cos(x);
  return { prompt: `Differentiate $$y=${a}\\tan x+${b}\\cos x-${c}\\sec x.$$`,
    asks: [expr('d', "$y'=$", p => a * sec(p.x) ** 2 - b * sin(p.x) - c * sec(p.x) * tan(p.x), X(.2, 1.2), 'trig-deriv', { diag: [[`${a}sec(x)^2+${b}sin(x)-${c}sec(x)tan(x)`, 'One of these picks up a minus sign on the way.'], [`${a}sec(x)-${b}sin(x)-${c}sec(x)tan(x)`, 'Write tangent as sine over cosine and use the quotient rule. What is left on the bottom?'], [`${a}sec(x)^2-${b}sin(x)-${c}tan(x)^2`, 'Write secant as $1/\\cos x$ and try that one again.'], [`${a}sec(x)^2-${b}sin(x)+${c}sec(x)tan(x)`, 'Check the sign of the secant term.']] })],
    help: ['If you cannot recall one of these, rebuild it: everything here is made of sine and cosine.', '$\\left(\\dfrac{\\sin x}{\\cos x}\\right)^{\\prime}=\\dfrac{\\cos^2x+\\sin^2x}{\\cos^2x}$, and $\\left((\\cos x)^{-1}\\right)^{\\prime}=(\\cos x)^{-2}\\sin x$.'],
    solution: `$y'=${a}\\sec^2x-${b}\\sin x-${c}\\sec x\\tan x$.`, rubric: ['Tangent', 'The minus sign on cosine', 'Secant'] };
});
def('corner', 'critical', ['candidates'], r => {
  const a = r.of([5, 10, 15, 20, -5, -10]), z = 2 * a / 5;
  return { prompt: `List every critical number of $$f(x)=x^{2/3}(x${sg(-a)}).$$`,
    asks: [set('c', 'Critical numbers', [0, z].sort((p, q) => p - q), 'critical', { hold: 'a, b, ...', diag: [[v => v.length === 1 && Math.abs(v[0] - z) < 1e-9, "That is where $f'$ is zero. There is a second way to be critical."], [v => v.length === 1 && Math.abs(v[0]) < 1e-9, "That is where $f'$ is missing. Is it ever zero?"], [v => v.some(u => Math.abs(u - a) < 1e-9), `At $x=${a}$ the function is zero. The question is about its derivative.`]] })],
    trace: [expr('d', "$f'(x)=$", p => (5 * p.x - 2 * a) / 3 / Math.cbrt(p.x), X(.5, 4), 'power-rule', {})],
    help: ["A critical number is a place in the domain where $f'$ is zero <b>or does not exist</b>. You need the derivative as one fraction to see both.", `Expand first: $x^{5/3}${sg(-a)}x^{2/3}$. Differentiate, then put everything over $3x^{1/3}$. Look at the top, then look at the bottom.`],
    solution: `$f'(x)=\\tfrac53x^{2/3}${sg(-2 * a / 5 * 5).replace(/(\d+)/, '\\tfrac{$1}{3}')}x^{-1/3}=\\dfrac{5x${sg(-2 * a)}}{3x^{1/3}}$. Zero at $x=${z}$. Missing at $x=0$, which is in the domain of $f$.`, rubric: ['Correct derivative', 'Written as a single fraction', "Found where $f'=0$", "Found where $f'$ does not exist, and checked it is in the domain"] };
});
def('backwards', 'inverse-fn', ['algebra'], r => {
  const a = r.int(1, 6), b = r.int(2, 5), c = r.int(1, 7);
  return { prompt: `Let $$f(x)=${a}+\\ln(${b}x-${c}).$$ Find the domain of $f$, and find $f^{-1}(x)$.`,
    asks: [ivals('D', 'Domain of $f$', [[c / b, Infinity]], 'domain', { diag: [[v => v.length === 1 && Math.abs(v[0][0] - c) < 1e-9, `The inside has to be positive, not $x$ itself. Solve $${b}x-${c}>0$.`]] }), expr('g', '$f^{-1}(x)=$', p => (exp(p.x - a) + c) / b, X(4, 6), 'inverse-fn', { diag: [[`1/(${a}+ln(${b}x-${c}))`, 'That is one over $f$. The inverse undoes $f$.'], [`(e^x-${a}+${c})/${b}`, `The ${a} has to go before the log can be undone, so it ends up in the exponent.`], [`e^(x-${a})+${c}/${b}`, 'Everything on that side is divided, not only the last term.']] })],
    help: ['For the domain, ask what a logarithm refuses to be given. For the inverse, list what $f$ does to $x$, in order.', `Swap the letters: $x=${a}+\\ln(${b}y-${c})$. Undo the last thing first.`],
    solution: `$${b}x-${c}>0$ gives $x>${fr(c, b)}$. From $x=${a}+\\ln(${b}y-${c})$: $e^{x-${a}}=${b}y-${c}$, so $f^{-1}(x)=\\dfrac{e^{x-${a}}+${c}}{${b}}$.`, rubric: ['Inside of the log positive', 'Swapped and solved in the right order', 'Exponentiated the whole side'] };
});

export const POOL = P;
