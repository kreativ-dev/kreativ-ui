/**
 * Pure size math for `Resizable`. No React, no DOM — everything here is deterministic
 * and unit-testable. All sizes are percentages (0–100) of the panel space.
 *
 * A panel's *valid sizes* are `[minSize, maxSize]`, plus (when `collapsible`) the single
 * extra value `collapsedSize`. `minSize` never blocks a collapsible panel from reaching
 * `collapsedSize`.
 *
 * @module
 */

/** Float tolerance used for every size comparison. */
export const EPSILON = 1e-6;

/** Raw, unvalidated constraints as read from a `Resizable.Panel`'s props. */
export interface PanelConstraintInput {
  id: string;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  collapsedSize?: number;
}

/** Validated constraints. Every field is resolved and guaranteed consistent. */
export interface PanelConstraint {
  id: string;
  minSize: number;
  maxSize: number;
  collapsible: boolean;
  /** Always `0` for non-collapsible panels. Always `<= minSize` for collapsible ones. */
  collapsedSize: number;
}

/** Result of {@link validateConstraints}. */
export interface ConstraintValidation {
  /** Repaired constraints — safe to feed to every other function in this module. */
  panels: PanelConstraint[];
  /** Human-readable description of every repair that was made. Empty when nothing was wrong. */
  warnings: string[];
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const approx = (a: number, b: number) => Math.abs(a - b) <= EPSILON;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** `true` when two size arrays are equal within {@link EPSILON}. */
export function sameSizes(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => approx(v, b[i]));
}

/**
 * Validates panel constraints and repairs anything inconsistent.
 *
 * Rules:
 * - `minSize`/`maxSize` are clamped to 0–100, and `maxSize` is raised to `minSize` if lower.
 * - `collapsedSize` must be within `0 ≤ collapsedSize ≤ minSize`; otherwise it is clamped.
 *   `collapsedSize === minSize` is allowed but warned about (collapsing would do nothing).
 * - The sum of all `minSize` must not exceed 100; if it does, every `minSize` is scaled down.
 * - The sum of all `maxSize` must be at least 100; if not, every `maxSize` is scaled up.
 */
export function validateConstraints(inputs: PanelConstraintInput[]): ConstraintValidation {
  const warnings: string[] = [];

  let panels: PanelConstraint[] = inputs.map((p) => {
    const label = `panel "${p.id}"`;
    let min = p.minSize ?? 0;
    let max = p.maxSize ?? 100;
    if (min < 0 || min > 100) {
      warnings.push(`${label}: minSize (${min}) is outside 0–100; clamped.`);
      min = clamp(min, 0, 100);
    }
    if (max < 0 || max > 100) {
      warnings.push(`${label}: maxSize (${max}) is outside 0–100; clamped.`);
      max = clamp(max, 0, 100);
    }
    if (min > max) {
      warnings.push(`${label}: minSize (${min}) is greater than maxSize (${max}); maxSize raised to ${min}.`);
      max = min;
    }

    const collapsible = !!p.collapsible;
    let collapsed = 0;
    if (collapsible) {
      collapsed = p.collapsedSize ?? 0;
      if (collapsed < 0) {
        warnings.push(`${label}: collapsedSize (${collapsed}) is negative; clamped to 0.`);
        collapsed = 0;
      }
      if (collapsed > min + EPSILON) {
        warnings.push(`${label}: collapsedSize (${collapsed}) must not exceed minSize (${min}); clamped to ${min}.`);
        collapsed = min;
      } else if (approx(collapsed, min)) {
        warnings.push(`${label}: collapsedSize equals minSize (${min}), so collapsing has no visible effect. Give minSize a larger value.`);
      }
    } else if (p.collapsedSize !== undefined) {
      warnings.push(`${label}: collapsedSize is ignored because the panel is not collapsible.`);
    }

    return { id: p.id, minSize: min, maxSize: max, collapsible, collapsedSize: collapsed };
  });

  const sumMin = sum(panels.map((p) => p.minSize));
  if (sumMin > 100 + EPSILON) {
    warnings.push(`The minSize values add up to ${round(sumMin)}%, which exceeds 100%; every minSize was scaled down proportionally.`);
    const k = 100 / sumMin;
    panels = panels.map((p) => ({
      ...p,
      minSize: p.minSize * k,
      collapsedSize: Math.min(p.collapsedSize, p.minSize * k),
    }));
  }

  const sumMax = sum(panels.map((p) => p.maxSize));
  if (sumMax < 100 - EPSILON) {
    warnings.push(`The maxSize values add up to ${round(sumMax)}%, which is below 100%, so the panels cannot fill the group; every maxSize was scaled up proportionally.`);
    panels = panels.map((p) => ({
      ...p,
      maxSize: sumMax <= 0 ? 100 : Math.min(100, (p.maxSize * 100) / sumMax),
    }));
  }

  return { panels, warnings };
}

const round = (n: number) => Math.round(n * 100) / 100;

/** `true` when `size` is a size the panel is allowed to have. */
export function isValidSize(p: PanelConstraint, size: number): boolean {
  if (size < -EPSILON || size > 100 + EPSILON) return false;
  if (size >= p.minSize - EPSILON && size <= p.maxSize + EPSILON) return true;
  return p.collapsible && approx(size, p.collapsedSize);
}

/** `true` when the panel is currently sitting at its collapsed size (and collapsing is meaningful). */
export function isCollapsed(p: PanelConstraint, size: number): boolean {
  return p.collapsible && p.collapsedSize < p.minSize - EPSILON && approx(size, p.collapsedSize);
}

/**
 * Snaps a desired size to the nearest valid one.
 *
 * For a collapsible panel, dragging below `minSize` holds at `minSize` until the desired size
 * passes the midpoint between `collapsedSize` and `minSize`, then snaps to `collapsedSize`.
 */
export function snapSize(p: PanelConstraint, desired: number): number {
  if (desired >= p.minSize) return Math.min(desired, p.maxSize);
  if (!p.collapsible || p.collapsedSize >= p.minSize - EPSILON) return p.minSize;
  const mid = (p.collapsedSize + p.minSize) / 2;
  return desired < mid ? p.collapsedSize : p.minSize;
}

/**
 * Forces `sizes` into every panel's valid set and makes them total 100.
 *
 * Collapsed panels never absorb leftover space (they can only be at `collapsedSize` or ≥ `minSize`),
 * and no panel is pushed below its `minSize` to absorb a surplus.
 */
export function normalizeSizes(sizes: number[], panels: PanelConstraint[]): number[] {
  const out = panels.map((p, i) => snapSize(p, Number.isFinite(sizes[i]) ? sizes[i] : 0));
  for (let pass = 0; pass < panels.length + 2; pass++) {
    const diff = 100 - sum(out);
    if (Math.abs(diff) <= EPSILON) break;
    const room = out.map((s, i) => {
      const p = panels[i];
      if (isCollapsed(p, s)) return 0;
      return diff > 0 ? p.maxSize - s : s - p.minSize;
    });
    const totalRoom = sum(room);
    if (totalRoom <= EPSILON) break;
    const applied = Math.min(Math.abs(diff), totalRoom);
    for (let i = 0; i < out.length; i++) {
      const share = (applied * room[i]) / totalRoom;
      out[i] += diff > 0 ? share : -share;
    }
  }
  return out;
}

/**
 * Initial sizes for a new group. Uses `defaultSizes` when it matches the panel count, otherwise
 * each panel's `defaultSize`, with panels that have none splitting what is left equally.
 */
export function computeInitialSizes(
  panels: PanelConstraint[],
  inputs: PanelConstraintInput[],
  defaultSizes?: number[],
): number[] {
  if (defaultSizes && defaultSizes.length === panels.length) return normalizeSizes(defaultSizes, panels);
  const specified = inputs.map((i) => i.defaultSize);
  const used = sum(specified.map((s) => s ?? 0));
  const unspecified = specified.filter((s) => s === undefined).length;
  const share = unspecified > 0 ? Math.max(100 - used, 0) / unspecified : 0;
  return normalizeSizes(specified.map((s) => s ?? share), panels);
}

/**
 * Re-maps previous sizes onto a changed panel list by panel `id`. Panels that survive keep
 * their size; new panels take their `defaultSize` or an equal share. The result is normalized.
 */
export function reconcileSizes(
  prevSizes: number[],
  prevIds: string[],
  panels: PanelConstraint[],
  inputs: PanelConstraintInput[],
): number[] {
  const byId = new Map(prevIds.map((id, i) => [id, prevSizes[i]]));
  const known = panels.map((p, i) => byId.get(p.id) ?? inputs[i].defaultSize);
  const unknown = known.filter((s) => s === undefined).length;
  if (unknown === 0) {
    const total = sum(known as number[]);
    const k = total > 0 ? 100 / total : 1;
    return normalizeSizes((known as number[]).map((s) => s * k), panels);
  }
  const newShare = 100 / panels.length;
  const knownTotal = sum(known.map((s) => s ?? 0));
  const k = knownTotal > 0 ? (100 - newShare * unknown) / knownTotal : 1;
  return normalizeSizes(known.map((s) => (s === undefined ? newShare : s * k)), panels);
}

/**
 * Finds the left-panel size for a boundary move, or `null` when no valid arrangement exists.
 * Tries (1) snapping the left panel, (2) snapping the right panel, (3) the continuous overlap of
 * both ranges, (4) a collapsed extreme of either side.
 */
function solvePair(l: PanelConstraint, r: PanelConstraint, total: number, desired: number): number | null {
  let left = snapSize(l, desired);
  if (isValidSize(r, total - left)) return left;

  const right = snapSize(r, total - desired);
  left = total - right;
  if (isValidSize(l, left)) return left;

  const lo = Math.max(l.minSize, total - r.maxSize);
  const hi = Math.min(l.maxSize, total - r.minSize);
  if (lo <= hi + EPSILON) return clamp(desired, lo, Math.max(lo, hi));

  const candidates: number[] = [];
  if (l.collapsible) candidates.push(l.collapsedSize);
  if (r.collapsible) candidates.push(total - r.collapsedSize);
  const valid = candidates.filter((c) => isValidSize(l, c) && isValidSize(r, total - c));
  if (valid.length === 0) return null;
  return valid.reduce((best, c) => (Math.abs(c - desired) < Math.abs(best - desired) ? c : best));
}

/**
 * Moves the boundary after panel `handleIndex` by `deltaPct` from the `start` sizes.
 * Only the two adjacent panels change; their combined size is preserved. Returns `start`
 * unchanged when no valid arrangement exists.
 */
export function resolveDrag(
  handleIndex: number,
  start: number[],
  deltaPct: number,
  panels: PanelConstraint[],
): number[] {
  const l = panels[handleIndex];
  const r = panels[handleIndex + 1];
  if (!l || !r) return start;
  const total = start[handleIndex] + start[handleIndex + 1];
  const left = solvePair(l, r, total, start[handleIndex] + deltaPct);
  if (left === null) return start;
  const next = start.slice();
  next[handleIndex] = left;
  next[handleIndex + 1] = total - left;
  return next;
}

/**
 * One keyboard step on a boundary. `dir` `1` grows the left panel, `-1` shrinks it.
 * From `minSize`, one step toward a collapsible panel's collapsed side jumps straight to
 * `collapsedSize`; one step back from collapsed jumps to `minSize`.
 */
export function resolveKeyboardStep(
  handleIndex: number,
  sizes: number[],
  panels: PanelConstraint[],
  dir: 1 | -1,
  step: number,
): number[] {
  const l = panels[handleIndex];
  const r = panels[handleIndex + 1];
  if (!l || !r) return sizes;
  const curL = sizes[handleIndex];
  const curR = sizes[handleIndex + 1];
  const total = curL + curR;
  let desired: number;

  if (dir > 0) {
    if (isCollapsed(l, curL)) desired = l.minSize;
    else if (r.collapsible && !isCollapsed(r, curR) && r.collapsedSize < r.minSize - EPSILON && curR <= r.minSize + EPSILON) {
      desired = total - r.collapsedSize;
    } else desired = curL + step;
  } else {
    if (isCollapsed(l, curL)) return sizes;
    if (isCollapsed(r, curR)) desired = total - r.minSize;
    else if (l.collapsible && l.collapsedSize < l.minSize - EPSILON && curL <= l.minSize + EPSILON) desired = l.collapsedSize;
    else desired = Math.max(curL - step, l.minSize);
  }
  return resolveDrag(handleIndex, sizes, desired - curL, panels);
}

/** Jumps the left panel of a boundary to its `minSize` or `maxSize`. */
export function resolveJump(
  handleIndex: number,
  sizes: number[],
  panels: PanelConstraint[],
  to: "min" | "max",
): number[] {
  const l = panels[handleIndex];
  if (!l) return sizes;
  const target = to === "min" ? l.minSize : l.maxSize;
  return resolveDrag(handleIndex, sizes, target - sizes[handleIndex], panels);
}

/**
 * Toggles collapse at a boundary. An already-collapsed neighbor expands (to its remembered
 * size, else `minSize`); otherwise the first collapsible neighbor (left preferred) collapses.
 *
 * @param lastExpanded Remembered pre-collapse sizes by panel id.
 */
export function resolveToggleCollapse(
  handleIndex: number,
  sizes: number[],
  panels: PanelConstraint[],
  lastExpanded: Record<string, number>,
): number[] {
  const l = panels[handleIndex];
  const r = panels[handleIndex + 1];
  if (!l || !r) return sizes;
  const total = sizes[handleIndex] + sizes[handleIndex + 1];
  let desiredLeft: number;

  if (isCollapsed(l, sizes[handleIndex])) {
    desiredLeft = clamp(lastExpanded[l.id] ?? l.minSize, l.minSize, l.maxSize);
  } else if (isCollapsed(r, sizes[handleIndex + 1])) {
    desiredLeft = total - clamp(lastExpanded[r.id] ?? r.minSize, r.minSize, r.maxSize);
  } else if (l.collapsible && l.collapsedSize < l.minSize - EPSILON) {
    desiredLeft = l.collapsedSize;
  } else if (r.collapsible && r.collapsedSize < r.minSize - EPSILON) {
    desiredLeft = total - r.collapsedSize;
  } else return sizes;

  return resolveDrag(handleIndex, sizes, desiredLeft - sizes[handleIndex], panels);
}
