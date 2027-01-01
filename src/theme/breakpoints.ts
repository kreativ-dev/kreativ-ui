// Stand-in for theme.tokens.breakpoints (defaultTokens in the real repo
// confirms a real breakpoints section exists — swap this import for

import { BaseBreakpoint } from "@splenddev/kreativ-core";

export const defaultBreakpoints: Record<BaseBreakpoint, string> = {
  base: "0px",
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
};

export const breakpointOrder: BaseBreakpoint[] = [
  "base",
  "sm",
  "md",
  "lg",
  "xl",
  "2xl",
];

export function breakpointIndex(key: BaseBreakpoint): number {
  return breakpointOrder.indexOf(key);
}
