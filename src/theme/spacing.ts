// Stand-in for theme.sizes / useSizeToken's spacing resolution. Real repo:
// swap for `useSizeToken("spacing")` reading theme.sizes.spacing, same
// mechanism Input/Button use for their own size props (see
// kreativ-ui-component-conventions.md — "size is NOT a recipe variants key,
// resolved entirely separately via useSizeStyle/useSizeToken").
export const defaultSpacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export type SpacingToken = keyof typeof defaultSpacing;

/**
 * Resolves either a semantic spacing token ("sm") or a raw number (8) to a
 * real px value. Accepting both keeps `gap` ergonomic for the common case
 * (token) while still allowing an escape hatch for a one-off exact value —
 * same "token OR raw value" shape zIndex's `keyof KreativZIndices | number`
 * prop already established.
 */
export function resolveSpacing(value: SpacingToken | number | undefined): number {
  if (value === undefined) return 0;
  if (typeof value === "number") return value;
  return defaultSpacing[value] ?? 0;
}
