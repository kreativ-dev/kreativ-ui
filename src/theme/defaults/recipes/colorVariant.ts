type ColorVariantMap<C extends string, V extends string> = Record<
  C,
  Record<V, string>
>;

/**
 * Turns a { color: { variant: className } } map into the two pieces
 * defineRecipe needs: empty-string `color` variant keys, and the
 * compoundVariants that carry the real classes.
 */
export function createColorVariants<C extends string, V extends string>(
  map: ColorVariantMap<C, V>,
) {
  const colorKeys = Object.keys(map) as C[];

  const colors = Object.fromEntries(colorKeys.map((c) => [c, ""])) as Record<
    C,
    string
  >;

  const compoundVariants = colorKeys.flatMap((color) =>
    (Object.keys(map[color]) as V[]).map((variant) => ({
      conditions: { color, variant } as Record<string, string>,
      className: map[color][variant],
    })),
  );

  return { colors, compoundVariants };
}
