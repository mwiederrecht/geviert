# Contributing to Geviert

The library encodes a canon. That makes contributing a little unusual, and the
unusual parts are worth stating up front.

## The books are the specification

Every rule in `src/` traces to a page in one of two books:

- Josef Müller-Brockmann, *Grid Systems in Graphic Design* (Niggli, 1981)
- Karl Gerstner, *Designing Programmes* (Niggli, 1964)

`research/foundations.md` is the compiled specification, and `research/notes/`
holds the reading notes for all 162 pages. The books themselves are not in this
repository. They are not ours to redistribute; buy them, they are worth it.

**When the library and the book disagree, the book is right.** If you believe
the book is wrong, that is an interesting conversation and it belongs in an
issue, not in a patch.

**A rule without a citation is a magic number.** This has bitten us repeatedly.
An 11-pixel floor on the body size, a 60-point folio box, a raw column-distance
cost: each looked like a considered choice and each was a constant someone typed
once. If you add a number, say in a comment where it comes from. If it comes from
nowhere, name it, give it a default, and expose it as a parameter.

## Tests

```
npm test          # 100+ tests, no network, no browser
```

Tests are assertions about the canon, not about the implementation. The suite
reproduces the dimensioned A4 reference grids printed in Müller-Brockmann's own
book (8-field p.73, 20-field p.77, 32-field p.88) and checks the derived
arithmetic against his stated numbers.

A good test for a new rule cites its page in the test name or a comment above it.
A regression test should **fail against the old code**; check that it does before
you trust it.

## Measurement

Nothing in this library computes a measurement it could take.

Text widths come from the browser measuring the very font it is about to draw
(`setMeasurer`). Baselines are measured with a hidden zero-height probe, never
derived from `fontBoundingBoxAscent`, because browsers quantise font metrics and
a computed baseline lands a constant fraction of a pixel out on every line. We
learned this the hard way, at 0.505 px per line.

If your patch introduces a formula where a measurement was possible, expect to be
asked why.

## Style

- Modern JavaScript, ES modules, no build step for `src/`.
- **Zero runtime dependencies.** Optional peers (`hyphen`) load through an
  adapter and degrade gracefully when absent. Please keep it that way.
- Comments explain *why*, and cite pages. The code already says what.
- No em dashes in prose the library emits.

## The shape of a good pull request

1. A citation, or an argument for why no citation exists.
2. A test that fails before and passes after.
3. A note in `CHANGELOG.md` under `Unreleased`.

## What we would love help with

- **Hyphenation patterns for languages other than English.** The `hyphen`
  adapter is thin; other languages need adapters and tests.
- **A second renderer.** Canvas, or a real PDF writer that does not go through
  headless Chrome.
- **Vertical scripts and right-to-left setting.** The grid arithmetic is
  direction-agnostic; the renderers are not.
- **More of the canon.** Chapters of Müller-Brockmann on the design of
  exhibition systems and on cover grids are not yet encoded.

## Licence

MIT. By contributing you agree your work is released under it.
