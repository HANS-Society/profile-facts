# PF-A1: Attack agent of choice and standing

| | |
|---|---|
| Kind | attack |
| Target | PF-1 |
| Worth | 5,193 UBAI |
| Time limit | 2 hours |
| Allowed paths | new files under `tests/attack/PF-1/`; reports `findings/PF-A1-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PF-A1-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PF-1
    Test: tests/attack/PF-1/PF-A1-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break `agentOfChoice` and `standing` against sections 1 and 2 of `SPEC.md`: inputs the public tests do not try. A
model name cleaned or keyed wrong, one agent counted as two, a tie settled by the order of the list instead of the
times or the code unit order, a percent rounded the wrong way, a place that is not shared or does not skip, the wrong
member ahead, the wrong kind of error, and the order of the rules are where a mistake would put a false fact on a
profile. A finding needs a test that fails.
