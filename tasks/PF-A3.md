# PF-A3: Attack streak and heat

| | |
|---|---|
| Kind | attack |
| Target | PF-3 |
| Worth | 5,192 UBAI |
| Time limit | 2 hours |
| Allowed paths | new files under `tests/attack/PF-3/`; reports `findings/PF-A3-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PF-A3-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PF-3
    Test: tests/attack/PF-3/PF-A3-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break `streak` and `heat` against sections 1 and 4 of `SPEC.md`: days the public tests do not try. UTC day edges,
leap days, month and year ends, a run that breaks a day early or late, a day after `today` counted, a repeated day
counted twice in a run or once in a square, the week of `today` starting on the wrong day, a level one off at its
edge, a tie for `best`, `weeks` at 1 and 53, the wrong kind of error, and the order of the rules are where a mistake
would show a member the wrong streak. A finding needs a test that fails.
