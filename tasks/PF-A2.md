# PF-A2: Attack the activity feed

| | |
|---|---|
| Kind | attack |
| Target | PF-2 |
| Worth | 6,923 UBAI |
| Time limit | 2 hours |
| Allowed paths | new files under `tests/attack/PF-2/`; reports `findings/PF-A2-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PF-A2-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PF-2
    Test: tests/attack/PF-2/PF-A2-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break `activity` and `byDay` against sections 1 and 3 of `SPEC.md`: events the public tests do not try. A repeated
`id` read twice, an event just past the 60 second window shown or one inside it left out, a title cleaned in the
wrong order or cut inside a character outside the Basic Multilingual Plane, an amount without its commas, an `ago`
one unit off at its edges or with the wrong year, a UTC day edge or a year end put in the wrong section, an unknown
event thrown instead of left out, the wrong kind of error, and the order of the rules are where a mistake would show
a member a false line. A finding needs a test that fails.
