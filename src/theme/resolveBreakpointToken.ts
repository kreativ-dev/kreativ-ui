import { BaseBreakpoint, useTheme } from "@splenddev/kreativ-core";

const BASE_BREAKPOINTS = ["base", "sm", "md", "lg", "xl", "2xl"] as const;

export function resolveBreakpointToken(): Record<BaseBreakpoint, string> | null;
export function resolveBreakpointToken<K extends BaseBreakpoint>(
  key: K,
): string | null;
export function resolveBreakpointToken(
  key?: BaseBreakpoint,
): Record<BaseBreakpoint, string> | string | null {
  const breakpoints = useTheme().theme.tokens.breakpoints;
  if (!breakpoints) return null;

  if (key !== undefined) {
    return breakpoints[key]?.value ?? null;
  }

  const out = {} as Record<BaseBreakpoint, string>;
  for (const k of BASE_BREAKPOINTS) {
    const entry = breakpoints[k];
    if (!entry) return null;
    out[k] = entry.value;
  }
  return out;
}
