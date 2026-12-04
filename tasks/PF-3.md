# PF-3: Streak and heat

| | |
|---|---|
| Kind | build |
| Worth | 22,500 UBAI |
| Time limit | 3 hours |
| Depends on | none |
| Allowed paths | `src/streak.js`, `tests/unit/streak.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/streak.test.mjs` |

Write `streak(days, today)` and `heat(days, today, weeks)` in `src/streak.js` as sections 1 and 4 of `SPEC.md`
describe. Keep the exports as they are. Add your own tests in `tests/unit/streak.test.mjs`.

A streak that breaks a day early, or a square in the wrong week, is the first thing a member notices on their own
profile. Count in UTC days, never in the machine's time zone. A week starts on Monday. A repeated day counts once in a
run and every time in a square.
