// Named programmes — complete, opinionated commissions ready to spread into
// composeDocument. Each returns { grid, styles, ...taste }: a legal grid, a
// registered type system, and the setting options a book of that kind wants,
// so the shortest path to a good page is one line:
//
//   composeDocument({ ...programmes.book(), story, seed: 'first' })
//
// Everything a programme decides can be overridden by spreading your own keys
// after it, or steered through its options. These are starting points with
// page numbers, never requirements: the library underneath accepts any legal
// commission you write by hand.

import { grid } from './grid.js';
import { style, typeSystem } from './type.js';

const A4 = { w: 595.28, h: 841.89 };
const A5 = { w: 419.53, h: 595.28 };

export const programmes = {
  // The book's own page: MB p.87 — A4, four grid columns, eight field rows,
  // grotesque 9/12, TWO text columns, justified, indents for the seams.
  // The page this library's manual is set on.
  book({ font = 'helvetica', accent = '#c8102e', page = A4, module = 12 } = {}) {
    const T = typeSystem({ module, roles: {
      body: style(9, 3, { font }),
      chapter: style(16, 8, { font, weight: 'bold' }),
      head: style(9, 3, { font, weight: 'bold' }),
      caption: style(7, 5, { font }),
      display: style(16, 8, { font, weight: 'bold' }),
      numeral: style(28, 8, { font, weight: 'bold', color: accent }),
    } });
    return {
      grid: ({ side }) => grid({
        page, margins: { inner: 42, head: 46, outer: 50, tail: 80 },
        columns: 4, columnGutter: 12, line: T.roles.body.lineHeight, rows: 8, rowGutterLines: 1, side,
      }),
      styles: T.roles,
      textSpan: 2, bodyAlign: 'justify', paragraphDevice: 'indent',
    };
  },

  // A single generous measure on A4: the essay, the report, the paper.
  // One text column two grid columns wide, a caption column's worth of air.
  essay({ font = 'helvetica', page = A4, module = 14 } = {}) {
    const T = typeSystem({ module, roles: {
      body: style(10.5, 3.5, { font }),
      chapter: style(21, 7, { font, weight: 'bold' }),
      head: style(10.5, 3.5, { font, weight: 'bold' }),
      caption: style(8, 6, { font }),
      display: style(21, 7, { font, weight: 'bold' }),
    } });
    return {
      grid: ({ side }) => grid({
        page, margins: { inner: 64, head: 58, outer: 236, tail: 96 },
        columns: 2, columnGutter: 14, line: T.roles.body.lineHeight, rows: 6, rowGutterLines: 1, side,
      }),
      styles: T.roles,
      textSpan: 2, bodyAlign: 'left', paragraphDevice: 'line',
    };
  },

  // A5, two narrow columns, small face: the exhibition booklet, the programme
  // note, the zine. The page the library's Arabic essay is set on (in Latin
  // dress here; pass direction: 'rtl' and a shaped face for Arabic).
  booklet({ font = 'helvetica', accent = '#c8102e', page = A5, module = 7 } = {}) {
    const T = typeSystem({ module, roles: {
      body: style(8, 6, { font }),
      chapter: style(16, 12, { font, weight: 'bold', color: accent }),
      head: style(8, 6, { font, weight: 'bold' }),
      caption: style(6, 8, { font }),
      numeral: style(22, 6, { font, weight: 'bold', color: accent }),
    } });
    return {
      grid: ({ side }) => grid({
        page, margins: { inner: 40, head: 44, outer: 50, tail: 60 },
        columns: 2, columnGutter: 14, line: T.roles.body.lineHeight, rows: 6, rowGutterLines: 1, side,
      }),
      styles: T.roles,
      textSpan: 1, bodyAlign: 'justify', paragraphDevice: 'indent',
    };
  },
};
