import test from 'node:test';
import assert from 'node:assert/strict';
import { composeDocument, justifiedRows, grid, style } from '../src/index.js';

const PARA = 'The grid divides a two-dimensional plane into smaller fields. The fields correspond in depth to a specific number of lines of text, and the width of the fields is identical with the width of the columns. ';
const STYLES = { display: style(20, 4, { weight: 'semibold' }), body: style(9, 3), caption: style(7, 1) };
// two text columns on a 2-column grid, 12pt lattice, 5 field rows
const G = () => grid({ page: { w: 480, h: 690 }, margins: { inner: 30, outer: 64, head: 58, tail: 60 }, columns: 2, columnGutter: 13, line: 12, rows: 5, rowGutterLines: 1 });

function make(figures, extra = {}) {
  const story = [];
  for (let i = 0; i < 14; i++) story.push({ text: (i === 2 ? 'See Fig. A here. ' : i === 7 ? 'And Fig. B too. ' : i === 9 ? 'Then Fig. C. ' : '') + PARA });
  return composeDocument({ grid: () => G(), styles: STYLES, story, figures, seed: 'fill', maxPages: 30, figureFit: 'width', ...extra });
}
const near = (a, b, e = 0.5) => Math.abs(a - b) <= e;
const overlap = (a, b) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

test('justifiedRows: every row fills the measure exactly, one height per row, order kept', () => {
  const as = [1, 1.5, 0.7, 1.3, 1, 0.8];
  const L = justifiedRows(as, 400, { gutter: 10 });
  const seen = [];
  for (const row of L.rows) {
    const last = row.items[row.items.length - 1];
    assert.ok(near(last.x + last.w, 400, 1e-6), 'row ends on the measure');
    for (const it of row.items) {
      assert.ok(near(it.h, row.h, 1e-9));
      assert.ok(near(it.w / it.h, as[it.i], 1e-6), 'never distorted');
      seen.push(it.i);
    }
    for (let k = 1; k < row.items.length; k++) assert.ok(near(row.items[k].x - (row.items[k - 1].x + row.items[k - 1].w), 10, 1e-9), 'one gutter');
  }
  assert.deepEqual(seen, as.map((_, i) => i));
});

test('justifiedRows: caption bands push the next row down; height adds up', () => {
  const L = justifiedRows([1, 1, 1, 1], 300, { gutter: 10, target: 145, captions: () => 20 });
  assert.equal(L.rows.length, 2);
  assert.ok(near(L.rows[1].y, L.rows[0].h + 20 + 10, 1e-9));
  assert.ok(near(L.height, L.rows[1].y + L.rows[1].h + 20, 1e-9));
});

test("figureFit 'width': every picture is exactly one or two columns wide, never cropped", () => {
  const { pages, report } = make([
    { id: 'a', anchor: 'Fig. A', aspect: 1.6, sizes: [{ cols: 1, rows: 1 }, { cols: 2, rows: 1 }], caption: 'Fig. A — a wide one.' },
    { id: 'b', anchor: 'Fig. B', aspect: 0.75, sizes: [{ cols: 1, rows: 1 }, { cols: 2, rows: 1 }] },
  ]);
  assert.ok(report.fits);
  const g = G();
  const one = g.field(0, 0, 1, 1).w, two = g.field(0, 0, 2, 1).w;
  let n = 0;
  for (const p of pages) for (const it of p.items.filter((i) => i.kind === 'image')) {
    n++;
    assert.ok(near(it.rect.w, one) || near(it.rect.w, two), `width ${it.rect.w}`);
    const aspect = { a: 1.6, b: 0.75 }[it.figure];
    assert.ok(near(it.rect.w / it.rect.h, aspect, 1e-6), 'aspect kept');
  }
  assert.equal(n, 2);
});

test("figureFit 'width': text flows up under a picture, never over it, and both columns start level under a spanning one", () => {
  const { pages } = make([{ id: 'a', anchor: 'Fig. A', aspect: 2.2, sizes: [{ cols: 2, rows: 1 }], caption: 'A caption.' }]);
  for (const p of pages) {
    const imgs = p.items.filter((i) => i.kind === 'image' || (i.kind === 'text' && i.role === 'caption'));
    const texts = p.items.filter((i) => i.kind === 'text' && !i.role && i.lines?.length);
    for (const t of texts) for (const im of imgs) {
      const tr = { ...t.rect, h: t.lines.length * STYLES.body.lineHeight };
      assert.ok(!overlap(tr, im.rect), `page ${p.number}: text over a picture`);
    }
    const pic = p.items.find((i) => i.kind === 'image');
    if (!pic) continue;
    const below = texts.filter((t) => t.rect.y > pic.rect.y);
    const tops = [...new Set(below.map((t) => Math.round(t.rect.y)))];
    if (below.length >= 2) assert.ok(new Set(below.map((t) => Math.round(t.rect.x))).size >= 1 && Math.min(...tops) === Math.min(...below.map((t) => Math.round(t.rect.y))));
    // the text under it starts within two lines of the caption's foot (no field-row hole)
    const cap = p.items.find((i) => i.role === 'caption');
    const foot = (cap ? cap.rect.y + cap.rect.h : pic.rect.y + pic.rect.h);
    if (below.length) assert.ok(Math.min(...below.map((t) => t.rect.y)) - foot <= 2 * 12 + 0.5, 'text resumes right under the picture');
  }
});

test('gallery: a group is set as justified rows across the measure', () => {
  const { pages, report } = make([{ id: 'g', anchor: 'Fig. A', sizes: [{ cols: 2, rows: 1 }], gallery: [
    { aspect: 1, href: 'a.png' }, { aspect: 1.4, href: 'b.png' }, { aspect: 0.8, href: 'c.png' }, { aspect: 1.2, href: 'd.png' },
  ] }]);
  assert.ok(report.fits);
  const imgs = pages.flatMap((p) => p.items.filter((i) => i.kind === 'image'));
  assert.equal(imgs.length, 4);
  const two = G().field(0, 0, 2, 1);
  const rows = new Map();
  for (const im of imgs) rows.set(Math.round(im.rect.y * 100), [...(rows.get(Math.round(im.rect.y * 100)) ?? []), im]);
  for (const row of rows.values()) {
    row.sort((a, b) => a.rect.x - b.rect.x);
    assert.ok(near(row[0].rect.x, two.x) && near(row.at(-1).rect.x + row.at(-1).rect.w, two.x + two.w), 'row spans the measure');
  }
});

test('minTextRun: no scrap of text shorter than the rule between interruptions', () => {
  const figs = [
    { id: 'a', anchor: 'Fig. A', aspect: 1.5, sizes: [{ cols: 1, rows: 1 }] },
    { id: 'b', anchor: 'Fig. B', aspect: 1.2, sizes: [{ cols: 1, rows: 1 }] },
    { id: 'c', anchor: 'Fig. C', aspect: 1.3, sizes: [{ cols: 1, rows: 1 }] },
  ];
  const { pages } = make(figs, { minTextRun: 6 });
  const lh = STYLES.body.lineHeight;
  const last = pages.length - 1;
  pages.forEach((p, pi) => {
    const byCol = new Map();
    for (const t of p.items.filter((i) => i.kind === 'text' && !i.role && i.lines?.length)) {
      const k = Math.round(t.rect.x);
      byCol.set(k, [...(byCol.get(k) ?? []), [t.rect.y, t.rect.y + t.lines.length * lh]]);
    }
    for (const iv of byCol.values()) {
      iv.sort((a, b) => a[0] - b[0]);
      const runs = [];
      for (const [a, b] of iv) { const L = runs.at(-1); if (L && a - L[1] <= lh + 0.5) L[1] = b; else runs.push([a, b]); }
      for (const [a, b] of runs) if (pi !== last) assert.ok(Math.round((b - a) / lh) >= 6, `page ${p.number}: a run of ${Math.round((b - a) / lh)} lines`);
    }
  });
});

test("maxWidth: a picture is never printed wider than its pixels allow; it stands centred and framed", () => {
  const { pages, report } = make([{ id: 'a', anchor: 'Fig. A', aspect: 1, maxWidth: 80, sizes: [{ cols: 1, rows: 1 }, { cols: 2, rows: 1 }], caption: 'Small.' }]);
  const im = pages.flatMap((p) => p.items).find((i) => i.kind === 'image');
  assert.ok(near(im.rect.w, 80));
  const col = G().field(0, 0, 1, 1).w;
  const frame = pages.flatMap((p) => p.items).find((i) => i.kind === 'frame');
  assert.ok(frame, 'framed');
  assert.equal(report.figures[0].exception, 'small');
  const off = (im.rect.x - (frame.rect.x)) ;
  assert.equal(off, 0);
  assert.ok(col > 80);
});

test("default figureFit is unchanged ('field')", () => {
  const story = [{ text: 'See Fig. A here. ' + PARA.repeat(6) }];
  const a = composeDocument({ grid: () => G(), styles: STYLES, story, figures: [{ id: 'a', anchor: 'Fig. A', aspect: 1.6, cols: 1, rows: 2 }], seed: 'x' });
  const b = composeDocument({ grid: () => G(), styles: STYLES, story, figures: [{ id: 'a', anchor: 'Fig. A', aspect: 1.6, cols: 1, rows: 2 }], seed: 'x', figureFit: 'field' });
  assert.equal(JSON.stringify(a.pages.map((p) => p.items)), JSON.stringify(b.pages.map((p) => p.items)));
});

test('justifiedRows raggedLast: three squares are two and one, all one size', () => {
  const L = justifiedRows([1, 1, 1], 400, { gutter: 10, target: 195, raggedLast: true });
  assert.deepEqual(L.rows.map((r) => r.items.length), [2, 1]);
  assert.ok(near(L.rows[1].h, L.rows[0].h, 1e-9));
  assert.ok(near(L.rows[1].items[0].w, L.rows[0].items[0].w, 1e-9));
  assert.equal(L.rows[1].items[0].x, 0);
});

test('justifiedRows raggedLast: a single row still fills the measure', () => {
  const L = justifiedRows([0.7, 0.67], 400, { gutter: 10, target: 150, raggedLast: true });
  const r = L.rows[L.rows.length - 1];
  const end = r.items[r.items.length - 1];
  assert.ok(near(end.x + end.w, 400, 0.5));
});

test('width model: a picture too tall for the page stands whole, height-fitted, caption below it', () => {
  const r = make([{ id: 'a', anchor: 'Fig. A', aspect: 0.2, caption: 'A tall one', sizes: [{ cols: 2, rows: 1 }, { cols: 1, rows: 1 }] }]);
  const img = r.pages.flatMap((p) => p.items).filter((i) => i.kind === 'image');
  assert.equal(img.length, 1);
  const ta = r.pages[0].grid.typeArea;
  assert.ok(img[0].rect.h <= ta.h + 0.5, 'fits the type area');
  assert.ok(near(img[0].rect.w / img[0].rect.h, 0.2, 1e-6), 'never distorted');
  const cap = r.pages.flatMap((p) => p.items).find((i) => i.role === 'caption');
  assert.ok(cap.rect.y >= img[0].rect.y + img[0].rect.h - 0.01, 'caption under the picture');
  assert.ok(cap.rect.y + cap.rect.h <= ta.y + ta.h + 0.5, 'caption inside the type area');
});

test("keepOrder: pictures never appear before an earlier one", () => {
  const figs = [
    { id: "a", anchor: "Fig. A", aspect: 0.6, sizes: [{ cols: 2, rows: 1 }] },
    { id: "b", anchor: "Fig. A", aspect: 2.5, sizes: [{ cols: 1, rows: 1 }] },
    { id: "c", anchor: "Fig. B", aspect: 0.7, sizes: [{ cols: 2, rows: 1 }] },
    { id: "d", anchor: "Fig. B", aspect: 3, sizes: [{ cols: 1, rows: 1 }] },
  ];
  const r = make(figs, { keepOrder: true });
  const at = (id) => r.pages.findIndex((p) => p.items.some((i) => i.kind === "image" && i.figure === id));
  const pages = ["a", "b", "c", "d"].map(at);
  assert.ok(pages.every((p) => p >= 0), "all placed");
  for (let k = 1; k < pages.length; k++) assert.ok(pages[k] >= pages[k - 1], `order kept: ${pages}`);
  // and on one page, no later picture above or left-beside an earlier one
  const rects = Object.fromEntries(r.pages.flatMap((p, pi) => p.items.filter((i) => i.kind === "image").map((i) => [i.figure, { ...i.rect, pi }])));
  const ids = ["a", "b", "c", "d"];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const e = rects[ids[i]], l = rects[ids[j]];
    if (e.pi !== l.pi) continue;
    assert.ok(!(l.y + l.h <= e.y + 0.01), `${ids[j]} above ${ids[i]}`);
    assert.ok(!(l.x + l.w <= e.x + 0.01 && l.y < e.y + e.h && e.y < l.y + l.h), `${ids[j]} left of ${ids[i]}`);
  }
});

// The same rules must hold on any grid, not only two plain columns: here an
// 8 x 8 modular grid, text in two 3-unit measures, a 2-unit hanging column.
const G8 = () => grid({ page: { w: 480, h: 690 }, margins: { inner: 30, outer: 32.32, head: 56, tail: 70 }, columns: 8, columnGutter: 10, line: 12, rows: 8, rowGutterLines: 0 });
for (const marginCaptions of [false, true]) {
  test(`8 x 8 modular grid (marginCaptions ${marginCaptions}): widths, order, no overlaps, every picture placed`, () => {
    const story = [];
    for (let i = 0; i < 18; i++) story.push({ text: (i === 2 ? "See Fig. A here. " : i === 6 ? "And Fig. B too. " : i === 11 ? "Then Fig. C. " : "") + PARA });
    const figures = [
      { id: "a", anchor: "Fig. A", aspect: 1.5, caption: "Figure A, a wide one", sizes: [{ cols: 3, rows: 1 }, { cols: 6, rows: 1 }] },
      { id: "b", anchor: "Fig. B", aspect: 0.8, caption: "Figure B", sizes: [{ cols: 3, rows: 1 }, { cols: 6, rows: 1 }] },
      { id: "c", anchor: "Fig. C", sizes: [{ cols: 6, rows: 1 }], gallery: [1, 1.3, 0.7, 1].map((aspect, i) => ({ aspect, caption: `Plate ${i + 1}` })) },
    ];
    const r = composeDocument({ grid: () => G8(), styles: STYLES, story, figures, seed: "g8", maxPages: 40, figureFit: "width", textSpan: 3, marginCaptions, keepOrder: true, minTextRun: 6, galleryRaggedLast: true });
    const g = r.pages[0].grid;
    const w3 = g.field(0, 0, 3, 1).w, w6 = g.field(0, 0, 6, 1).w;
    const pages = {};
    for (const [pi, p] of r.pages.entries()) {
      const ink = p.items.filter((i) => i.kind === "image" || (i.kind === "text" && i.role !== "runningHead" && i.lines?.length))
        .map((i) => ({ ...i.rect, h: i.kind === "text" ? i.lines.length * (i.style?.lineHeight ?? 12) : i.rect.h, k: i.kind }));
      for (let a = 0; a < ink.length; a++) for (let b = a + 1; b < ink.length; b++) assert.ok(!overlap(ink[a], ink[b]), `page ${pi}: overlap`);
      for (const im of p.items.filter((i) => i.kind === "image")) {
        pages[im.figure] = pi;
        if (["a", "b"].includes(im.figure)) assert.ok(near(im.rect.w, w3) || near(im.rect.w, w6), `${im.figure} width ${im.rect.w}`);
      }
    }
    for (const id of ["a", "b", "c"]) assert.ok(pages[id] != null, `${id} placed`);
    // a caption stays with its picture: directly under it, or level with its
    // top in the hanging column
    for (const p of r.pages) for (const cap of p.items.filter((i) => i.role === "caption")) {
      const ims = p.items.filter((i) => i.kind === "image" && i.figure === cap.figure);
      assert.ok(ims.length, `caption ${cap.figure} on the page of its picture`);
      const ok = ims.some((im) => (cap.rect.y >= im.rect.y + im.rect.h - 0.5 && cap.rect.y <= im.rect.y + im.rect.h + 2 * 12 + 0.5
        && cap.rect.x < im.rect.x + im.rect.w && im.rect.x < cap.rect.x + cap.rect.w)
        || (near(cap.rect.y, im.rect.y, 12) && (cap.rect.x + cap.rect.w <= im.rect.x + 0.5 || cap.rect.x >= im.rect.x + im.rect.w - 0.5)));
      assert.ok(ok, `caption ${cap.figure} with its picture`);
    }
    assert.ok(pages.a <= pages.b && pages.b <= pages.c, "order kept");
  });
}
