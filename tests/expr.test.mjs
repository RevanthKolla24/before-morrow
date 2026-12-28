/*
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
PolyForm Noncommercial 1.0.0 with an AI and Data Mining Condition: see LICENSE.
No AI training, fine-tuning, evaluation, or text and data mining.
*/
import test from 'node:test'; import assert from 'node:assert/strict';
import { parse, evaluate, checkNumber, checkExpr, checkIntervals, checkSet, preview } from '../src/math/expr.js';
const ev = (s, e) => evaluate(parse(s), e), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
test('handwriting habits', () => {
  const x = 0.7;
  near(ev('2sin x', { x }), 2 * Math.sin(x)); near(ev('5pi/6 - sqrt3'), 5 * Math.PI / 6 - Math.sqrt(3)); near(ev('sin^2(x)', { x }), Math.sin(x) ** 2);
  near(ev('sin^-1(1/2)'), Math.PI / 6); near(ev('e^(3x)', { x }), Math.exp(2.1)); near(ev('|x-3|', { x }), 2.3); near(ev('-x^2', { x }), -0.49); near(ev('2^-1'), .5);
  near(ev('sin3x', { x }), Math.sin(2.1)); near(ev('xcos(x)', { x }), x * Math.cos(x)); near(ev('x²+1', { x }), 1.49); near(ev('π/6+√3'), Math.PI / 6 + Math.sqrt(3));
  near(ev('(-8)^(1/3)'), -2); near(ev('sin x cos x', { x }), Math.sin(x) * Math.cos(x)); near(ev('ln(3)/2'), Math.log(3) / 2); near(ev('2(x+1)(x-1)', { x }), 2 * 1.7 * -.3); near(ev('3 4/2'), 6);
  near(ev('tan^2(sin^3(x))', { x }), Math.tan(Math.sin(x) ** 3) ** 2); near(ev('|x||x-1|', { x }), .7 * .3); near(ev('e^x/(x+3)', { x }), Math.exp(x) / 3.7);
});
test('bad input is unreadable, never wrong', () => { for (const s of ['2+', '((3', '3)', '@', 'x', '..', 'sqrt', '', '*3']) assert.equal(checkNumber(s, 3).r, 'unreadable', s); });
test('exactness', () => {
  const a = Math.PI / 6 + Math.sqrt(3);
  assert.equal(checkNumber('pi/6+sqrt(3)', a).r, 'ok'); assert.equal(checkNumber('2.256', a).r, 'near'); assert.equal(checkNumber('2.5', a).r, 'wrong'); assert.equal(checkNumber('-3/8', -.375).r, 'ok'); assert.equal(checkNumber('-0.375', -.375).r, 'ok');
  assert.equal(checkNumber('inf', Infinity).r, 'ok'); assert.equal(checkNumber('-inf', Infinity).r, 'wrong'); assert.equal(checkNumber('DNE', 2).r, 'wrong');
});
test('equivalence', () => {
  const d = { x: [.3, 2] };
  assert.equal(checkExpr("y' = 2x cos(x^2)", p => Math.cos(p.x ** 2) * 2 * p.x, d).r, 'ok'); assert.equal(checkExpr('2sin(x)cos(x)', 'sin(2x)', d).r, 'ok'); assert.equal(checkExpr('x^2+0.001', 'x^2', d).r, 'wrong');
  assert.equal(checkExpr('x^3/3 + 7 + C', 'x^3/3', d, { upToConst: true }).r, 'ok'); assert.equal(checkExpr('x^3/3', 'x^3/3', d, { upToConst: true }).r, 'noC'); assert.equal(checkExpr('t^2', 'x^2', d).r, 'unreadable');
});
test('intervals and sets', () => {
  assert.equal(checkIntervals('(-inf,-2) U (0, 2sqrt3)', [[-Infinity, -2], [0, 2 * Math.sqrt(3)]]).r, 'ok'); assert.equal(checkIntervals('(0,2sqrt(3)) ∪ (-∞,-2)', [[-Infinity, -2], [0, 2 * Math.sqrt(3)]]).r, 'ok');
  assert.equal(checkIntervals('[8,10]', [[8, 10]]).r, 'ok'); assert.equal(checkIntervals('8 to 10', [[8, 10]]).r, 'unreadable'); assert.equal(checkSet('5pi/6, pi/6', [Math.PI / 6, 5 * Math.PI / 6]).r, 'ok'); assert.equal(checkSet('pi/6', [Math.PI / 6, 5 * Math.PI / 6]).r, 'wrong');
});
test('preview is null while unfinished', () => { assert.equal(preview('2+'), null); assert.match(preview('pi/6'), /frac/); });
