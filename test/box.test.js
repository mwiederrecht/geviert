import test from 'node:test';
import assert from 'node:assert/strict';
import { morphologicalBox, GERSTNER_TYPOGRAM } from '../src/box.js';
import { renderPage, presets, style } from '../src/index.js';

test('Gerstner’s typogram box: 13 parameters, thousands of chains (KG p.59)', () => {
  const box = morphologicalBox(GERSTNER_TYPOGRAM);
  assert.equal(box.params.length, 13);
  // "it contains thousands of solutions" — 4·5·5 · 4·4 · 4·4·4·3 · 5·4·5·5
  const expected = 4 * 5 * 5 * 4 * 4 * 4 * 4 * 4 * 3 * 5 * 4 * 5 * 5;
  assert.equal(box.count, expected);
  assert.ok(box.count > 1000);
});

test('box: deterministic pick, valid chains, mixed-radix enumeration', () => {
  const box = morphologicalBox({ a: [1, 2], b: ['x', 'y', 'z'] });
  assert.equal(box.count, 6);
  assert.deepEqual(box.at(0), { a: 1, b: 'x' });
  assert.deepEqual(box.at(5), { a: 2, b: 'z' });
  assert.deepEqual(box.enumerate().length, 6);
  assert.deepEqual(box.pick('s1'), box.pick('s1'));
  assert.throws(() => box.chain({ a: 1 }), /missing/);
  assert.throws(() => box.chain({ a: 1, b: 'q' }), /offers/);
  // the intermöbel decode (KG p.60) validates against the real box
  const g = morphologicalBox(GERSTNER_TYPOGRAM);
  g.chain({
    'basis.components': 'word', 'basis.typeface': 'sans-serif', 'basis.technique': 'composed',
    'colour.shade': 'combined', 'colour.value': 'achromatic',
    'appearance.size': 'medium', 'appearance.proportion': 'usual', 'appearance.boldness': 'fat', 'appearance.inclination': 'upright',
    'expression.readingDirection': 'from left to right', 'expression.spacing': 'normal', 'expression.form': 'unmodified', 'expression.design': 'something replaced',
  });
});

test('tint rule: inset indents the text, bleed extends the tint (MB pp.101-103)', () => {
  const g = presets.mb8();
  const st = style(10, 2);
  const rect = g.field(0, 1, 2, 1);
  const inset = renderPage({ grid: g, items: [{ rect, kind: 'text', text: 'Emphasis', style: st, color: 'white', tint: { fill: '#c8102e', mode: 'inset', pad: 6 } }] });
  const bleed = renderPage({ grid: g, items: [{ rect, kind: 'text', text: 'Emphasis', style: st, color: 'white', tint: { fill: '#c8102e', mode: 'bleed', pad: 6 } }] });
  const tintW = (svg) => +svg.match(/<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="[\d.]+" fill="#c8102e"/)[1];
  const textX = (svg) => +svg.match(/<text x="([\d.]+)"/)[1];
  assert.ok(Math.abs(tintW(inset) - rect.w) < 0.01, 'inset: tint sits on the field');
  assert.ok(textX(inset) > rect.x + 5, 'inset: text indented');
  assert.ok(Math.abs(tintW(bleed) - (rect.w + 12)) < 0.01, 'bleed: tint extends past the field');
  assert.ok(Math.abs(textX(bleed) - rect.x) < 0.01, 'bleed: text stays on the field');
});
