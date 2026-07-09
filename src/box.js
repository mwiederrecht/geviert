// The morphological box (KG pp.58-60, after Fritz Zwicky): an enumerable
// parameter space. Parameters on the left, components on the right; a design
// is a chain of selections — "a kind of designing automatic." The box is the
// styling counterpart to the placement programme: one machine chooses WHERE,
// this one chooses HOW.

import { Rand } from './random.js';

// morphologicalBox({ groupName: { paramName: [components] } })  (groups optional:
// a flat { paramName: [components] } works too).
export function morphologicalBox(spec) {
  const params = [];
  for (const [k, v] of Object.entries(spec)) {
    if (Array.isArray(v)) params.push({ key: k, components: v });
    else for (const [p, comps] of Object.entries(v)) params.push({ key: `${k}.${p}`, components: comps });
  }
  if (!params.length) throw new Error('morphologicalBox needs at least one parameter');
  for (const p of params) if (!p.components.length) throw new Error(`Parameter ${p.key} has no components`);

  const count = params.reduce((n, p) => n * p.components.length, 1);

  return {
    params, count,

    // The i-th chain in mixed-radix order (deterministic).
    at(i) {
      if (i < 0 || i >= count) throw new Error(`Chain index ${i} outside 0..${count - 1}`);
      const sel = {};
      let rest = i;
      for (let k = params.length - 1; k >= 0; k--) {
        const p = params[k];
        sel[p.key] = p.components[rest % p.components.length];
        rest = Math.floor(rest / p.components.length);
      }
      return sel;
    },

    // Seed → chain. Same seed, same selection, forever.
    pick(seed) {
      const r = new Rand('box:' + seed);
      const sel = {};
      for (const p of params) sel[p.key] = p.components[r.int(0, p.components.length - 1)];
      return sel;
    },

    // Enumerate chains (capped — boxes hold "thousands of solutions").
    enumerate(limit = 1000) {
      const out = [];
      for (let i = 0; i < Math.min(count, limit); i++) out.push(this.at(i));
      return out;
    },

    // Validate a hand-built chain against the box.
    chain(selection) {
      for (const p of params) {
        if (!(p.key in selection)) throw new Error(`Chain missing parameter ${p.key}`);
        if (!p.components.includes(selection[p.key])) {
          throw new Error(`Chain has '${selection[p.key]}' for ${p.key}; box offers: ${p.components.join(', ')}`);
        }
      }
      return { ...selection };
    },
  };
}

// Gerstner's own box of the typogram, verbatim from the plate at KG p.59.
export const GERSTNER_TYPOGRAM = {
  basis: {
    components: ['word', 'abbreviation', 'word group', 'combined'],
    typeface: ['sans-serif', 'roman', 'german', 'some other', 'combined'],
    technique: ['written', 'drawn', 'composed', 'some other', 'combined'],
  },
  colour: {
    shade: ['light', 'medium', 'dark', 'combined'],
    value: ['chromatic', 'achromatic', 'mixed', 'combined'],
  },
  appearance: {
    size: ['small', 'medium', 'large', 'combined'],
    proportion: ['narrow', 'usual', 'broad', 'combined'],
    boldness: ['lean', 'normal', 'fat', 'combined'],
    inclination: ['upright', 'oblique', 'combined'],
  },
  expression: {
    readingDirection: ['from left to right', 'from top to bottom', 'from bottom to top', 'otherwise', 'combined'],
    spacing: ['narrow', 'normal', 'wide', 'combined'],
    form: ['unmodified', 'mutilated', 'projected', 'something else', 'combined'],
    design: ['unmodified', 'something omitted', 'something replaced', 'something added', 'combined'],
  },
};
