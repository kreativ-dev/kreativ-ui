import type { StatChartPoint } from "./Stat.types";

/**
 * Normalizes the number[] | StatChartPoint[] union into a single
 * StatChartPoint[] shape for rendering. Internal only — callers never
 * see this normalized form.
 */
export function normalizeStatChartData(
  data: number[] | StatChartPoint[]
): StatChartPoint[] {
  return data.map((d) => (typeof d === "number" ? { value: d } : d));
}

/**
 * Resolves highlightIndex against the (already-normalized) data array.
 * Returns the index to highlight, or null if unset/invalid.
 *
 * Invalid (negative, out of bounds, or non-integer) index: dev-only
 * console.warn, resolves to null (nothing highlighted) — never clamps,
 * never throws.
 */
export function resolveHighlightIndex(
  normalized: StatChartPoint[],
  highlightIndex: number | undefined
): number | null {
  if (highlightIndex === undefined) return null;

  const isValid =
    Number.isInteger(highlightIndex) &&
    highlightIndex >= 0 &&
    highlightIndex < normalized.length;

  if (!isValid) {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn(
        `[Stat.Chart] highlightIndex (${highlightIndex}) could not be resolved against data of length ${normalized.length}. Rendering with no point highlighted.`
      );
    }
    return null;
  }

  return highlightIndex;
}
