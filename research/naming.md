# Name research (2026-07-09)

Gates checked, in order of how much they actually bite for an OSS library:
npm package name → trademark/product collisions in adjacent spaces → Google-ability.
Domains: every candidate's .com/.dev already resolves in DNS (mostly parked); not a
differentiator — a GitHub org + npm name is what matters.

## Killed

| name | verdict |
|---|---|
| `raster` | npm TAKEN; hopelessly overloaded term (raster graphics) — unsearchable |
| `rastrum` | RASTRUM™ = trademarked bioprinting platform (Inventia Life Science) |
| `akzidenz` | Berthold/Monotype trademark territory (Akzidenz-Grotesk®), font/software classes, litigious owner |
| `gridwerk` | existing music-production app (gridwerk.app) + architecture firms |
| `helvetia` | Helvetia Insurance (major Swiss insurer) |
| `gitter`, `basel`, `feld`, `modul`, `programme`, `griddle`, `steg`, `brockmann` | npm taken |

## Shortlist (all free on npm, no product collisions found)

**`satzspiegel`** — THE German typographic term for the type area / the constructed
page layout; Tschichold's canon construction is literally "Satzspiegel construction."
Zero product collisions (only glossaries + tiny margin calculators). Most precise
meaning. Risk: a mouthful for non-German speakers; technically names the type area,
not the modular grid.

**`geviert`** — the em quad, the square unit of classical typesetting; the module IS
a geviert, conceptually. Only the term exists, no software. Bonus lore: Geviertstrich
= the em dash (banned in this house). Short, sharp, very deep cut. Risk: obscure even
to Germans outside typography.

**`quadrat`** — German for square + the English typesetting word for the em-quad
metal spacer ("quad") comes from it. Free on npm; the collisions (ecology sampling
tools: CMEIAS Quadrat Maker, photoQuad; Quadratic spreadsheet) are compound names in
distant domains. Easiest for English speakers to say/spell of the German set.

**`rasterwerk`** — raster + werk; zero hits as a product anywhere. Reads as
"gridworks." Risk: a bit invented/industrial; less canonical than the others.

**`gerstner`** — free on npm; homage naming has precedent (helvetica.js, euclid).
Risks: GitHub search drowns in Gerstner-wave ocean shaders; a living-memory
designer's surname (d. 2017) as a product name is a taste/respect call; gerstner.com
is an unrelated US toolbox company.

**`typogrid`** — free, descriptive, forgettable. The safe boring option.

## DECISION (2026-07-09): **Geviert** — her approval, same day.
Not a name/place/brand anywhere: das Geviert, nominalized old past participle of
*vieren* "to make four" (OHG *gifiorōt*); survives only in the crafts — typography
(em quad + the Geviertstrich/em-dash family, which she finds delightful given the
house em-dash ban), heraldry (quartered shield), surveying/mining ("im Geviert",
shaft frames). Pronounced geh-FEERT [ɡəˈfiːɐt]. npm `geviert` free at decision
time — claim when publishing.

## Notes
- Qurtuba precedent: evocative proper noun from the tradition's own language.
  The German-term candidates follow the same logic (Swiss/German typographic canon).
- npm scope escape hatch: publish as `@<org>/<anything>` if we ever lose a race.
- Decision: HERS. Folder rename is trivial whenever she picks.
