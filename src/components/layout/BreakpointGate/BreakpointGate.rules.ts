import { breakpointIndex, breakpointOrder } from "@/theme/breakpoints";
import { resolveBreakpointToken } from "@/theme/resolveBreakpointToken";
import { stableHash } from "@/utils/runtime";
import { BaseBreakpoint } from "@splenddev/kreativ-core";

export type ResponsiveVisibility = Partial<Record<BaseBreakpoint, boolean>>;

export interface WhenConditionProps {
  /** Exclusive to exactly one breakpoint's range (e.g. "md" covers [md, lg)). */
  only?: BaseBreakpoint;
  /** Visible from this breakpoint upward (inclusive), equivalent to a plain min-width gate. */
  above?: BaseBreakpoint;
  /** Visible below this breakpoint (exclusive) — the complement of `above`. */
  below?: BaseBreakpoint;
  /** Explicit per-breakpoint visibility map; `false` entries are propagated forward (not just set at that exact key) until overridden by a later key, same mental model as CSS cascading min-width overrides. */
  matches?: ResponsiveVisibility;
}

export interface ResolvedRange {
  /** Inclusive min-width breakpoint key, or null for "from the start". */
  from: BaseBreakpoint | null;
  /** Exclusive upper bound breakpoint key, or null for "to infinity". */
  to: BaseBreakpoint | null;
}

/**
 * Precedence when multiple condition props are combined on one `When`:
 * only > above/below > matches. Dev-only warning fires on conflict (stripped
 * in prod), matching the existing resolveRecipe / ButtonGroup / InputGroup
 * "runtime-detected, dev-surfaced" pattern — never a thrown error.
 */
export function resolveVisibleRanges(
  props: WhenConditionProps,
): ResolvedRange[] {
  const activeKeys: string[] = [];
  if (props.only !== undefined) activeKeys.push("only");
  if (props.above !== undefined || props.below !== undefined)
    activeKeys.push("above/below");
  if (props.matches !== undefined) activeKeys.push("matches");

  if (activeKeys.length > 1 && process.env.NODE_ENV !== "production") {
    console.warn(
      `[BreakpointGate.When] Multiple condition props combined (${activeKeys.join(
        ", ",
      )}). Precedence is only > above/below > matches; the lower-precedence prop(s) are ignored. Pass exactly one of only/above/below/matches to avoid this warning.`,
    );
  }

  if (props.only !== undefined) {
    return [rangeForOnly(props.only)];
  }

  if (props.above !== undefined || props.below !== undefined) {
    return [rangeForAboveBelow(props.above, props.below)];
  }

  if (props.matches !== undefined) {
    return rangesForMatches(props.matches);
  }

  // No condition prop at all → always visible, no media query needed.
  return [{ from: null, to: null }];
}

function rangeForOnly(key: BaseBreakpoint): ResolvedRange {
  const idx = breakpointIndex(key);
  const next = breakpointOrder[idx + 1] ?? null;
  return { from: key === "base" ? null : key, to: next };
}

function rangeForAboveBelow(
  above?: BaseBreakpoint,
  below?: BaseBreakpoint,
): ResolvedRange {
  if (above !== undefined && below !== undefined) {
    if (
      breakpointIndex(above) >= breakpointIndex(below) &&
      process.env.NODE_ENV !== "production"
    ) {
      console.warn(
        `[BreakpointGate.When] above="${above}" is not below below="${below}" — this range matches nothing. Did you mean to swap them?`,
      );
    }
    return { from: above === "base" ? null : above, to: below };
  }
  if (above !== undefined) {
    return { from: above === "base" ? null : above, to: null };
  }
  return { from: null, to: below! };
}

/**
 * `matches` entries propagate forward (min-width cascade), mirroring how a
 * consumer reads `{ base: false, md: true }`: "hidden until md, then visible
 * from md up" — not "visible only exactly at md". This matches the
 * ResponsiveValue mental model used elsewhere in Kreativ UI (Table
 * `responsive`, Sidebar `mode`).
 */
function rangesForMatches(matches: ResponsiveVisibility): ResolvedRange[] {
  const ranges: ResolvedRange[] = [];
  let currentlyVisible = false;
  let rangeStart: BaseBreakpoint | null = null;

  for (const key of breakpointOrder) {
    if (key in matches) {
      const next = Boolean(matches[key]);
      if (next && !currentlyVisible) {
        rangeStart = key;
      } else if (!next && currentlyVisible) {
        ranges.push({
          from: rangeStart === "base" ? null : rangeStart,
          to: key,
        });
        rangeStart = null;
      }
      currentlyVisible = next;
    }
  }

  if (currentlyVisible) {
    ranges.push({ from: rangeStart === "base" ? null : rangeStart, to: null });
  }

  return ranges;
}

export function rangesToMediaCSS(
  className: string,
  ranges: ResolvedRange[],
  breakpointsProps: Record<BaseBreakpoint, string>,
): string {
  const rules: string[] = [`.${className}{display:none;}`];
  const breakpoints = breakpointsProps ?? resolveBreakpointToken();

  for (const range of ranges) {
    if (range.from === null && range.to === null) {
      rules[0] = `.${className}{display:contents;}`;
      continue;
    }
    const conditions: string[] = [];
    if (range.from) conditions.push(`(min-width:${breakpoints[range.from]})`);
    if (range.to)
      conditions.push(`(max-width:${subtractOnePx(breakpoints[range.to])})`);
    rules.push(
      `@media ${conditions.join(" and ")}{.${className}{display:contents;}}`,
    );
  }

  return rules.join("");
}

function subtractOnePx(px: string): string {
  const n = parseFloat(px);
  return `${n - 0.02}px`;
}

/**
 * Compiles the same ResolvedRange[] used for CSS into a single matchMedia
 * query string (comma-separated conditions = logical OR, same as CSS media
 * query lists). Shared with rangesToMediaCSS's range math so
 * `useBreakpoint` and `BreakpointGate.When` can never disagree about what a
 * given only/above/below/matches condition actually means.
 */
export function rangesToMediaQuery(
  ranges: ResolvedRange[],
  breakpointsProps: Record<BaseBreakpoint, string>,
): string | null {
  const breakpoints = breakpointsProps ?? resolveBreakpointToken();

  if (ranges.length === 0) return null;

  const queries = ranges.map((range) => {
    if (range.from === null && range.to === null) {
      return "all";
    }
    const conditions: string[] = [];
    if (range.from) conditions.push(`(min-width:${breakpoints[range.from]})`);
    if (range.to)
      conditions.push(`(max-width:${subtractOnePx(breakpoints[range.to])})`);
    return conditions.join(" and ");
  });

  return queries.join(", ");
}

/** Deterministic className so identical prop combos across many <When>s share one injected rule. */
export function conditionClassName(props: WhenConditionProps): string {
  const key = JSON.stringify({
    only: props.only ?? null,
    above: props.above ?? null,
    below: props.below ?? null,
    matches: props.matches ?? null,
  });
  return `kui-bpgate-${stableHash(key)}`;
}
