# PF-V1: Verify all four, and that they agree

| | |
|---|---|
| Kind | verify |
| Worth | 15,000 UBAI |
| Time limit | 4 hours |
| Allowed paths | new files under `tests/attack/PF-V1/`; reports `findings/PF-V1-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PF-V1-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: <the key of the merged task whose work it breaks>
    Test: tests/attack/PF-V1/PF-V1-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Check all four files against every clause of `SPEC.md`, together and after the fixes of the attack round: section 6
holds for every input the functions accept, and no fix broke a clause that held before.
