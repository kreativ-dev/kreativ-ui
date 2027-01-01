export interface MeasuredItem {
  key: string;
  /** Natural width (horizontal) or height (vertical) along the group's axis, in px. */
  size: number;
  /** Lower hides first. Items without an explicit priority fall back to DOM order (index). */
  priority?: number;
  /** DOM order, used as the priority tiebreaker and as the fallback when priority is omitted. */
  index: number;
}

export interface FitResult {
  visibleKeys: Set<string>;
  hiddenKeys: Set<string>;
  /** True once ANY item had to be hidden to fit — this, not hiddenKeys.size, is what the trigger's mounted/hidden state and a11y-exclusion should key off, since the trigger participates in the same calculation it reports on. */
  overflowing: boolean;
}

/**
 * Lower priority hides first. Items with no explicit priority are treated as
 * having the lowest priority among explicit values would allow (i.e. they
 * hide before any item that DID set a priority), and compete against each
 * other by DOM order (last-in-DOM hides first). Equal explicit priorities
 * also break by DOM order (last-in-DOM hides first).
 */
function hideOrder(items: MeasuredItem[]): MeasuredItem[] {
  return [...items].sort((a, b) => {
    const aHas = a.priority !== undefined;
    const bHas = b.priority !== undefined;
    if (aHas && bHas && a.priority !== b.priority) {
      return (a.priority as number) - (b.priority as number); // lower priority first = hides first
    }
    if (aHas !== bHas) {
      return aHas ? 1 : -1; // no-priority items hide before any item that set one
    }
    return b.index - a.index; // last-in-DOM hides first, among ties / no-priority items
  });
}

/**
 * Two-pass algorithm, per the locked decision that the trigger's width is
 * NEVER subtracted from available space unless something is actually
 * overflowing:
 *
 * Pass 1 — does every item fit in the full available space, with no
 * trigger reserved at all? If yes, done: nothing overflows, trigger stays
 * hidden, and critically its width was never subtracted from the
 * calculation that produced this answer.
 *
 * Pass 2 — only runs if pass 1 fails. Re-run the fit with
 * (availableSpace - triggerSize) as the budget, hiding items in hideOrder
 * until the rest fit in that smaller budget. The trigger is now shown and
 * its reserved width is real and already accounted for.
 */
export function calculateFit(
  items: MeasuredItem[],
  availableSpace: number,
  triggerSize: number,
  gap: number = 0
): FitResult {
  const totalWidthWithGaps = (list: MeasuredItem[]) =>
    list.reduce((sum, item) => sum + item.size, 0) +
    Math.max(0, list.length - 1) * gap;

  // Pass 1: everything, no trigger reserved.
  if (totalWidthWithGaps(items) <= availableSpace) {
    return {
      visibleKeys: new Set(items.map((i) => i.key)),
      hiddenKeys: new Set(),
      overflowing: false,
    };
  }

  // Pass 2: trigger is now part of the budget. Hide items in hideOrder
  // until the remaining visible set (plus the trigger) fits.
  const order = hideOrder(items);
  const hidden = new Set<string>();
  let remaining = [...items];

  for (const candidate of order) {
    const budget = availableSpace - triggerSize;
    if (totalWidthWithGaps(remaining) <= budget) break;
    hidden.add(candidate.key);
    remaining = remaining.filter((i) => i.key !== candidate.key);
  }

  return {
    visibleKeys: new Set(remaining.map((i) => i.key)),
    hiddenKeys: hidden,
    overflowing: true,
  };
}
