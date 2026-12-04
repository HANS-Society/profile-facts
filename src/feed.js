// PF-2 builds this (tasks/PF-2.md).

/** A member's latest contributions as feed lines: { items, more }, the latest first. */
export function activity(events, options) {
  throw new Error(`not built yet: ${typeof events}, ${typeof options}`);
}

/** The items of an activity answer under the headings Today, Yesterday, This week and Earlier. */
export function byDay(items, now) {
  throw new Error(`not built yet: ${typeof items}, ${typeof now}`);
}
