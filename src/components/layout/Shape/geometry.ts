export type Point = { x: number; y: number };

const VIEWBOX = 100;
const CENTER: Point = { x: VIEWBOX / 2, y: VIEWBOX / 2 };
const RADIUS = VIEWBOX / 2;

/** Angle (radians) for vertex `i` of `count`, starting at the top and going clockwise. */
function angleFor(i: number, count: number): number {
  return (Math.PI * 2 * i) / count - Math.PI / 2;
}

function pointOnCircle(center: Point, radius: number, angle: number): Point {
  return {
    x: center.x + radius * Math.cos(angle),
    y: center.y + radius * Math.sin(angle),
  };
}

/** Regular N-gon vertices, clockwise from the top. */
export function polygonVertices(points: number): Point[] {
  const verts: Point[] = [];
  for (let i = 0; i < points; i++) {
    verts.push(pointOnCircle(CENTER, RADIUS, angleFor(i, points)));
  }
  return verts;
}

/**
 * Star vertices, alternating outer/inner, clockwise from the top.
 * Returns 2 * points vertices (outer, inner, outer, inner, ...).
 * Each vertex is tagged so cornerRadius logic can treat outer/inner
 * corners differently.
 */
export type StarVertex = Point & { kind: "outer" | "inner" };

export function starVertices(
  points: number,
  innerRadius: number,
  outerRadius: number,
): StarVertex[] {
  const verts: StarVertex[] = [];
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const angle = i * step - Math.PI / 2;
    const isOuter = i % 2 === 0;
    const r = isOuter ? outerRadius : innerRadius;
    const p = pointOnCircle(CENTER, r, angle);
    verts.push({ ...p, kind: isOuter ? "outer" : "inner" });
  }
  return verts;
}

/** Format a list of vertices as a CSS clip-path `polygon(...)` value. */
export function toClipPathPolygon(vertices: Point[]): string {
  const pts = vertices.map((v) => `${round(v.x)}% ${round(v.y)}%`).join(", ");
  return `polygon(${pts})`;
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * `{ outer, inner }` lets a star's tip points and its inner notches carry
 * independent, explicitly-authored radii — the outer/inner split already
 * tagged on each StarVertex (see `kind` below). This is deliberately a
 * named, declarative knob rather than an automatic angle-based softening:
 * Kreativ Forge keyframes component props by name (e.g. `video.controlled`
 * fields), so the rendered effect of a given value must stay the same
 * every time it is set — not silently reinterpreted per-vertex from
 * invisible angle math, which would make `cornerRadius` impossible to
 * keyframe predictably across frames.
 */
export type OuterInnerRadius = { outer: number; inner: number };

export type CornerRadiusInput =
  | number
  | number[]
  | OuterInnerRadius
  | undefined;

function isOuterInnerRadius(
  cornerRadius: CornerRadiusInput,
): cornerRadius is OuterInnerRadius {
  return (
    typeof cornerRadius === "object" &&
    cornerRadius != null &&
    !Array.isArray(cornerRadius)
  );
}

function radiusForVertex(
  cornerRadius: CornerRadiusInput,
  index: number,
  kind?: "outer" | "inner",
): number {
  if (cornerRadius == null) return 0;
  if (typeof cornerRadius === "number") return Math.max(0, cornerRadius);
  if (isOuterInnerRadius(cornerRadius)) {
    // Only meaningful for star vertices; if no kind is given (e.g. a plain
    // polygon was somehow passed this shape), fall back to `outer`.
    const v = kind === "inner" ? cornerRadius.inner : cornerRadius.outer;
    return Math.max(0, v ?? 0);
  }
  const v = cornerRadius[index];
  return v != null ? Math.max(0, v) : 0;
}

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Interior angle at `curr` (radians, in (0, PI)) formed by the two edges
 * curr→prev and curr→next. Needed because the SVG arc that is tangent to
 * both edges at a fixed cutback distance does NOT have that cutback
 * distance as its radius unless the angle happens to be 90°: the true
 * relationship is `tangentLength = radius / tan(angle / 2)`.
 */
function interiorAngle(prev: Point, curr: Point, next: Point): number {
  const v1x = prev.x - curr.x;
  const v1y = prev.y - curr.y;
  const v2x = next.x - curr.x;
  const v2y = next.y - curr.y;
  const len1 = Math.hypot(v1x, v1y);
  const len2 = Math.hypot(v2x, v2y);
  if (len1 === 0 || len2 === 0) return Math.PI;
  const cos = Math.max(
    -1,
    Math.min(1, (v1x * v2x + v1y * v2y) / (len1 * len2)),
  );
  return Math.acos(cos);
}

/** Point at distance `d` from `from`, moving toward `to`. */
function moveToward(from: Point, to: Point, d: number): Point {
  const total = dist(from, to);
  if (total === 0) return from;
  const t = d / total;
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
  };
}

/**
 * Build a rounded-corner SVG path `d` string for a closed polygon whose
 * straight-corner vertices are `vertices` (percent-space, 0–100), given a
 * per-vertex (or uniform) cornerRadius.
 *
 * `radiusScale` converts a "radius" value expressed in the same units the
 * consumer passed (typically px) into the 0–100 percent space this function
 * works in — callers pass the element's current rendered size so the arc
 * geometry matches real pixels rather than being percent-relative (a fixed
 * px radius should look the same regardless of the shape's box size).
 */
export function toRoundedPath(
  vertices: Array<Point | StarVertex>,
  cornerRadius: CornerRadiusInput,
  radiusScale: {
    toPercentX: (px: number) => number;
    toPercentY: (px: number) => number;
  },
): string {
  const n = vertices.length;
  if (n < 3) return "";

  const commands: string[] = [];
  const cutbackPairs: [Point, Point][] = [];
  const arcRadii: number[] = [];

  for (let i = 0; i < n; i++) {
    const prev = vertices[(i - 1 + n) % n];
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];
    const kind = "kind" in curr ? curr.kind : undefined;

    const rawRadiusPx = radiusForVertex(cornerRadius, i, kind);
    const rPercent = Math.min(
      radiusScale.toPercentX(rawRadiusPx),
      radiusScale.toPercentY(rawRadiusPx),
    );

    const edgeInLen = dist(prev, curr);
    const edgeOutLen = dist(curr, next);

    // `rPercent` is the radius the caller actually asked for. The tangent
    // length (how far back along each edge the arc's start/end points sit)
    // for a circle of that radius is `radius / tan(angle / 2)` — the
    // inverse of the relationship used below. We must clamp the TANGENT
    // LENGTH against the available edge length, not the radius itself:
    // clamping the radius directly still let a wide inner-vertex angle
    // demand a tangent length far longer than the edge, so the arc
    // overshot past the neighboring vertex and the path self-intersected
    // (the pinched/bulging look on the star). tan(angle/2) -> 0 at a sharp
    // spike, sending the ideal tangent length toward infinity, so an
    // epsilon floor keeps that division finite before clamping it down to
    // size anyway.
    const angle = interiorAngle(prev, curr, next);
    const halfTan = Math.max(Math.tan(angle / 2), 1e-6);
    const idealTangent = rPercent / halfTan;
    const clamped = Math.max(
      0,
      Math.min(idealTangent, edgeInLen / 2, edgeOutLen / 2),
    );

    const cutIn = moveToward(curr, prev, clamped);
    const cutOut = moveToward(curr, next, clamped);

    // Recover the radius actually achieved after clamping the tangent
    // length — if clamped < idealTangent (edge was too short), the
    // resulting radius shrinks below what was asked for, which is the
    // correct, safe behavior (never overshoot past a neighbor).
    const arcRadius = clamped > 0 ? clamped * halfTan : 0;

    cutbackPairs.push([cutIn, cutOut]);
    arcRadii.push(arcRadius);
  }

  const start = cutbackPairs[0][0];
  commands.push(`M ${round(start.x)} ${round(start.y)}`);

  for (let i = 0; i < n; i++) {
    const [cutIn, cutOut] = cutbackPairs[i];
    const nextCutIn = cutbackPairs[(i + 1) % n][0];
    const curr = vertices[i];
    const r = arcRadii[i];

    if (i > 0) {
      commands.push(`L ${round(cutIn.x)} ${round(cutIn.y)}`);
    }

    if (r > 0.001) {
      commands.push(
        `A ${round(r)} ${round(r)} 0 0 1 ${round(cutOut.x)} ${round(cutOut.y)}`,
      );
    } else {
      commands.push(`L ${round(curr.x)} ${round(curr.y)}`);
    }

    commands.push(`L ${round(nextCutIn.x)} ${round(nextCutIn.y)}`);
  }

  commands.push("Z");
  return commands.join(" ");
}

export function roundedPolygonPath(
  points: number,
  cornerRadius: CornerRadiusInput,
  elementSize: { width: number; height: number },
): string {
  const verts = polygonVertices(points);
  return toRoundedPath(verts, cornerRadius, {
    toPercentX: (px) => (px / Math.max(elementSize.width, 1)) * 100,
    toPercentY: (px) => (px / Math.max(elementSize.height, 1)) * 100,
  });
}

export function roundedStarPath(
  points: number,
  innerRadius: number,
  outerRadius: number,
  cornerRadius: CornerRadiusInput,
  elementSize: { width: number; height: number },
): string {
  const verts = starVertices(points, innerRadius, outerRadius);
  return toRoundedPath(verts, cornerRadius, {
    toPercentX: (px) => (px / Math.max(elementSize.width, 1)) * 100,
    toPercentY: (px) => (px / Math.max(elementSize.height, 1)) * 100,
  });
}

export function hasCornerRadius(cornerRadius: CornerRadiusInput): boolean {
  if (cornerRadius == null) return false;
  if (typeof cornerRadius === "number") return cornerRadius > 0;
  if (isOuterInnerRadius(cornerRadius)) {
    return cornerRadius.outer > 0 || cornerRadius.inner > 0;
  }
  return cornerRadius.some((r) => r > 0);
}
