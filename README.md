# Geviert

*das Geviert* — the em quad, typography's square module, from the old German verb
*vieren*, "to make four." Pronounced geh-FEERT. Name approved 2026-07-09
(research: `research/naming.md`).

A permissive open-source library for parameterized graphic design
on grid systems in the Swiss tradition: Karl Gerstner (*Designing Programmes*, 1964)
and Josef Müller-Brockmann (*Grid Systems in Graphic Design / Rastersysteme für die
visuelle Gestaltung*, 1981).

Nothing like it exists (survey: `research/ecosystem/survey.md`). The plan, in one
sentence: a pure geometry kernel that turns grid parameters into modules and
Gerstner-style compound fields, a constraint solver that enumerates **random
layouts given constraints** (seed → layout, deterministic), and thin SVG/canvas
renderers on top — validated by reproducing the plates in the books.

Status: **research phase** (started 2026-07-09). See `research/`.

Sibling project: [Qurtuba](../Qurtuba) (Islamic geometric patterns). The two may
eventually share a planar-geometry substrate.

License: MIT (when code lands).
