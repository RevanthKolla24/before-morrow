/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
// The whole course, from the first day. `sec` is the textbook section; `x` is which exam range it
// falls in by default (1, 2, 3 or F for final-only). Ranges are data, not law: see config.js.
// Whether the game can practise a skill is NOT recorded here. It is derived from the problems that
// exist, so this list can never claim more than the game contains.

export const AREAS = [
  { id: 'F', name: 'Foundations' }, { id: 'L', name: 'Limits' }, { id: 'D', name: 'Differentiation' },
  { id: 'A', name: 'Applications' }, { id: 'I', name: 'Integration' },
];

const S = (id, area, sec, x, name) => ({ id, area, sec, x, name });
export const SKILLS = [
  S('algebra', 'F', '1.2–1.6', 1, 'Fractions, factoring, powers and radicals'),
  S('domain', 'F', '1.2–1.6', 1, 'Functions and domains'),
  S('compose', 'F', '1.2–1.6', 1, 'Building and splitting compositions'),
  S('inverse-fn', 'F', '1.2–1.6', 1, 'Inverse functions, domain and range'),
  S('explog', 'F', '1.2–1.6', 1, 'Exponent and logarithm laws'),
  S('lines', 'F', '1.2–1.6', 1, 'Lines and coordinate geometry'),
  S('unit-circle', 'F', '1.2–1.6', 1, 'Unit circle values, angles in radians'),
  S('trig-id', 'F', '1.2–1.6', 1, 'Identities and trig values from one ratio'),
  S('trig-eq', 'F', '1.2–1.6', 1, 'Solving trig equations on an interval'),
  S('inv-trig', 'F', '1.2–1.6', 1, 'Inverse trig and its ranges'),

  S('avg-rate', 'L', '2.1', 1, 'Average rate, and what an instant means'),
  S('lim-laws', 'L', '2.2', 1, 'Limit laws and reading limits from a graph'),
  S('lim-algebra', 'L', '2.2', 1, '0/0 by factoring, conjugates, clearing fractions'),
  S('squeeze', 'L', '2.2', 1, 'Squeeze theorem'),
  S('one-sided', 'L', '2.4', 1, 'One-sided limits and absolute value'),
  S('trig-limit', 'L', '2.4', 1, 'Special trig limits'),
  S('continuity', 'L', '2.5', 1, 'Continuity and piecewise constants'),
  S('ivt', 'L', '2.5', 1, 'Intermediate Value Theorem'),
  S('inf-limit', 'L', '2.6', 1, 'Infinite limits and vertical asymptotes'),
  S('lim-inf', 'L', '2.6', 1, 'Limits at infinity and horizontal asymptotes'),

  S('def-deriv', 'D', '3.1–3.2', 1, 'Derivative from the definition'),
  S('tangent', 'D', '3.1–3.2', 1, 'Tangent and normal lines'),
  S('differentiable', 'D', '3.1–3.2', 1, 'Where a derivative exists'),
  S('graph-deriv', 'D', '3.1–3.2', 1, 'Matching a graph to its derivative'),
  S('power-rule', 'D', '3.3', 2, 'Powers, constants and eˣ'),
  S('product-quotient', 'D', '3.3', 2, 'Product and quotient rules'),
  S('motion-graph', 'D', '3.4', 2, 'Velocity, speed and acceleration'),
  S('trig-deriv', 'D', '3.5', 2, 'Trig derivatives'),
  S('chain', 'D', '3.6', 2, 'Chain rule'),
  S('implicit', 'D', '3.7', 2, 'Implicit differentiation'),
  S('higher', 'D', '3.3–3.7', 2, 'Second and higher derivatives'),
  S('inv-deriv', 'D', '3.8', 2, 'Derivative of an inverse function'),
  S('explog-deriv', 'D', '3.8', 2, 'Derivatives of logs and aˣ'),
  S('log-diff', 'D', '3.8', 2, 'Logarithmic differentiation'),
  S('invtrig-deriv', 'D', '3.9', 2, 'Inverse trig derivatives'),
  S('related-rates', 'D', '3.10', 2, 'Related rates'),
  S('linearize', 'D', '3.11', 3, 'Linear approximation and choosing a centre'),
  S('differentials', 'D', '3.11', 3, 'Differentials and error'),

  S('critical', 'A', '4.1', 3, 'Critical numbers'),
  S('abs-extrema', 'A', '4.1', 3, 'Absolute extrema on a closed interval'),
  S('mvt', 'A', '4.2', 3, 'Mean Value Theorem and derivative bounds'),
  S('first-test', 'A', '4.3', 3, 'Increase, decrease, first derivative test'),
  S('concavity', 'A', '4.4', 3, 'Concavity and inflection'),
  S('second-test', 'A', '4.4', 3, 'Second derivative test'),
  S('sketch', 'A', '4.4', 3, 'Curve sketching and labelling'),
  S('lhopital', 'A', '4.5', 3, "L'Hôpital: quotients, checking the form each time"),
  S('lhopital-power', 'A', '4.5', 3, "L'Hôpital: powers and products"),
  S('opt-setup', 'A', '4.6', 3, 'Optimization: objective, constraint, domain'),
  S('opt-solve', 'A', '4.6', 3, 'Optimization: solving it'),
  S('opt-justify', 'A', '4.6', 3, 'Optimization: proving it is the best'),
  S('antideriv', 'A', '4.8', 3, 'Antiderivatives'),
  S('ivp', 'A', '4.8', 3, 'Recovering a function from a rate and a value'),

  S('riemann', 'I', '5.1–5.2', 'F', 'Estimating area with rectangles'),
  S('sigma', 'I', '5.1–5.2', 'F', 'Sigma notation'),
  S('sum-to-int', 'I', '5.3', 'F', 'Turning a limit of sums into an integral'),
  S('signed-area', 'I', '5.3', 'F', 'Signed area and integral properties'),
  S('ftc1', 'I', '5.4', 'F', 'Differentiating an integral'),
  S('ftc2', 'I', '5.4', 'F', 'Evaluating with an antiderivative'),
  S('net-change', 'I', '5.4', 'F', 'Net change against total amount'),
  S('u-sub', 'I', '5.5', 'F', 'Substitution'),
  S('u-bounds', 'I', '5.5–5.6', 'F', 'Substitution with bounds'),
  S('area-between', 'I', '5.6', 'F', 'Area between curves'),
];
export const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));

// One fixed list of opening moves. Always the same, always all of them, always in this order,
// so the list itself says nothing about the problem in front of you.
export const MOVES = [
  ['graph', 'Read it off the graph: a height, a slope or an area'],
  ['values', 'Rewrite it with an identity, a triangle or the laws of logs'],
  ['algebra', 'Rewrite the expression, then take the limit'],
  ['form', 'Check the form, then differentiate top and bottom'],
  ['define', 'Go back to the difference quotient'],
  ['rules', 'Name the outermost operation and differentiate inward'],
  ['tangent', 'Stand at one easy point and use its tangent line'],
  ['rate', 'Write one equation linking the moving quantities, then differentiate in time'],
  ['candidates', 'Find where the derivative is zero or missing, then compare'],
  ['model', 'Write the thing I want as a function of one variable, with its limits'],
  ['shape', 'Follow the sign of the second derivative'],
  ['theorem', 'Use a guarantee: a value or a slope that has to occur'],
  ['undo', 'Undo a derivative, then use what is known'],
  ['rename', 'Rename the inside, and convert everything with it'],
  ['match', 'Match a sum to an area: width first, then where it samples'],
];
export const MOVE = Object.fromEntries(MOVES);
