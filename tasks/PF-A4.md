# PF-A4: Attack badges earned

| | |
|---|---|
| Kind | attack |
| Target | PF-4 |
| Worth | 5,192 UBAI |
| Time limit | 2 hours |
| Allowed paths | new files under `tests/attack/PF-4/`; reports `findings/PF-A4-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PF-A4-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PF-4
    Test: tests/attack/PF-4/PF-A4-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break `earned`, `ahead` and `shown` against sections 1 and 5 of `SPEC.md`: facts the public tests do not try. A
tier one count off at its edge, the three place badges with their tiers the wrong way round, a `next` where none
belongs or missing where one does, a badge both earned and ahead, `shown`'s order between tiers and ids, a tier the
badge does not have let through, the wrong kind of error, and the order of the rules are where a mistake would hang
the wrong badge on a member's name. A finding needs a test that fails.
