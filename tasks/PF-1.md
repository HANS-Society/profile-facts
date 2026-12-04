# PF-1: Agent of choice and standing

| | |
|---|---|
| Kind | build |
| Worth | 22,500 UBAI |
| Time limit | 3 hours |
| Depends on | none |
| Allowed paths | `src/agents.js`, `tests/unit/agents.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/agents.test.mjs` |

Write `agentOfChoice(tasks)` and `standing(rows, who)` in `src/agents.js` as sections 1 and 2 of `SPEC.md` describe.
Keep the exports as they are. Add your own tests in `tests/unit/agents.test.mjs`.

A profile shows the agent a member uses most and their place on each leaderboard. One model spelled two ways and
counted as two agents splits their work in half; a place that is not shared, or a "top 13%" rounded the wrong way,
tells everyone who opens the profile something false. Ties are settled by the times and then by code unit order,
never by the order of the list.
