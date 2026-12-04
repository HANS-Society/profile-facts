// PF-4 builds this (tasks/PF-4.md).

/** The badges a member has earned, in table order: [{ id, name, tier, next }]. */
export function earned(facts) {
  throw new Error(`not built yet: ${typeof facts}`);
}

/** The badges a count leads to that are not earned yet: [{ id, name, tier, need, have }]. */
export function ahead(facts) {
  throw new Error(`not built yet: ${typeof facts}`);
}

/** The badges a passport card shows: the first n of them, [{ id, tier }]. */
export function shown(badges, n) {
  throw new Error(`not built yet: ${typeof badges}, ${typeof n}`);
}
