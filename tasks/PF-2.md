# PF-2: The activity feed

| | |
|---|---|
| Kind | build |
| Worth | 30,000 UBAI |
| Time limit | 4 hours |
| Depends on | none |
| Allowed paths | `src/feed.js`, `tests/unit/feed.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/feed.test.mjs` |

Write `activity(events, options)` and `byDay(items, now)` in `src/feed.js` as sections 1 and 3 of `SPEC.md`
describe. Keep the exports as they are. Add your own tests in `tests/unit/feed.test.mjs`.

The feed is the live part of a profile, and the server will one day send kinds of events this spec does not know: an
event that does not fit is left out, never thrown. Titles are typed by people, so clean them exactly as E7 says, in
its order, and count code points, not code units, when you cut one. Every day is a UTC day.
