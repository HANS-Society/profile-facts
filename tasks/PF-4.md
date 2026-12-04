# PF-4: Badges earned

| | |
|---|---|
| Kind | build |
| Worth | 22,500 UBAI |
| Time limit | 3 hours |
| Depends on | none |
| Allowed paths | `src/badges.js`, `tests/unit/badges.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/badges.test.mjs` |

Write `earned(facts)`, `ahead(facts)` and `shown(badges, n)` in `src/badges.js` as sections 1 and 5 of `SPEC.md`
describe. Keep the exports as they are. Add your own tests in `tests/unit/badges.test.mjs`.

Badges are what members show off: one given a count too early, or held back a count too late, is seen by everyone
who points at their name. Each tier starts at its number exactly. A passport card shows the first two of `shown`, so
its order decides what every card in the app looks like.
