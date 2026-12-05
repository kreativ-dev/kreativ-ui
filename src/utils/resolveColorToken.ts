/** Prefix of every CSS custom property the theme emits (`--kui-colors-brand`, …). */
const CSS_VAR_PREFIX = "--kui-";

/** Token group colors live under. Bare names and scale paths are resolved inside it. */
const COLOR_GROUP = "colors";

/** `{colors.blue.500}` — a theme token reference. */
const TOKEN_REFERENCE = /^\{([^{}]+)\}$/;

/** Hex (`#fff`) or any functional notation (`rgb()`, `hsl()`, `oklch()`, `color-mix()`, `var()`, …). */
const RAW_CSS_COLOR = /^(#|[a-z][a-z0-9-]*\()/i;

/** CSS-wide and special color keywords that are never token names. */
const CSS_KEYWORDS = new Set([
  "transparent",
  "currentcolor",
  "inherit",
  "initial",
  "unset",
  "revert",
  "none",
]);

/** `brand`, `brandFg`, `blue.500`, `colors.blue.500` — a dot-separated token path. */
const TOKEN_PATH = /^[A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9]+)*$/;

const toCssVar = (path: string) =>
  `${CSS_VAR_PREFIX}${path.split(".").join("-")}`;

/**
 * Turns a color prop value into something you can put straight into a CSS `color`,
 * `background` or `border-color`.
 *
 * Accepted forms:
 *
 * | Input                      | Result                                   |
 * | -------------------------- | ---------------------------------------- |
 * | `"{colors.blue.500}"`      | `var(--kui-colors-blue-500)`             |
 * | `"brand"`                  | `var(--kui-colors-brand, brand)`         |
 * | `"blue.500"`               | `var(--kui-colors-blue-500)`             |
 * | `"colors.blue.500"`        | `var(--kui-colors-blue-500)`             |
 * | `"#ff0066"`, `"rgb(…)"`, `"var(--x)"` | unchanged                     |
 * | `"transparent"`, `"currentColor"`     | unchanged                     |
 * | `undefined`, `""`          | `undefined`                              |
 *
 * Semantic tokens (`brand`, `surface`, `destructive`, …) resolve to CSS variables, so they
 * follow light/dark mode automatically — no theme lookup or re-render needed.
 *
 * A single bare word also carries itself as the `var()` fallback, so plain CSS color names
 * that are not tokens (`"tomato"`) still render. Dotted paths have no fallback, since a path
 * is never a valid CSS color.
 *
 * This is a pure string transform: it does not check that the token exists in the active theme.
 * A reference to a missing token yields a `var()` that resolves to nothing.
 *
 * @param value A token reference, token path, semantic token name, or any CSS color.
 * @returns A CSS color value, or `undefined` when `value` is empty.
 *
 * @example
 * ```ts
 * resolveColorToken("brand");              // "var(--kui-colors-brand, brand)"
 * resolveColorToken("{colors.red.500}");   // "var(--kui-colors-red-500)"
 * resolveColorToken("#0af");               // "#0af"
 * ```
 */
export function resolveColorToken(
  value: string | null | undefined,
): string | undefined {
  if (value == null) return undefined;
  const v = value.trim();
  if (v === "") return undefined;

  const ref = TOKEN_REFERENCE.exec(v);
  if (ref) return `var(${toCssVar(ref[1].trim())})`;

  if (RAW_CSS_COLOR.test(v) || CSS_KEYWORDS.has(v.toLowerCase())) return v;

  if (TOKEN_PATH.test(v)) {
    const path =
      v === COLOR_GROUP || v.startsWith(`${COLOR_GROUP}.`)
        ? v
        : `${COLOR_GROUP}.${v}`;
    return v.includes(".")
      ? `rgb(var(${toCssVar(path)}))`
      : `rgb(var(${toCssVar(path)}, ${v}))`;
  }

  return v;
}
