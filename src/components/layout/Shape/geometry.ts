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
 * corners differently in the future if needed.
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

export type CornerRadiusInput = number | number[] | undefined;

function radiusForVertex(
  cornerRadius: CornerRadiusInput,
  index: number,
): number {
  if (cornerRadius == null) return 0;
  if (typeof cornerRadius === "number") return Math.max(0, cornerRadius);
  const v = cornerRadius[index];
  return v != null ? Math.max(0, v) : 0;
}

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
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
  vertices: Point[],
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

  for (let i = 0; i < n; i++) {
    const prev = vertices[(i - 1 + n) % n];
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];

    const rawRadiusPx = radiusForVertex(cornerRadius, i);
    const rPercent = Math.min(
      radiusScale.toPercentX(rawRadiusPx),
      radiusScale.toPercentY(rawRadiusPx),
    );

    const edgeInLen = dist(prev, curr);
    const edgeOutLen = dist(curr, next);
    const clamped = Math.max(
      0,
      Math.min(rPercent, edgeInLen / 2, edgeOutLen / 2),
    );

    const cutIn = moveToward(curr, prev, clamped);
    const cutOut = moveToward(curr, next, clamped);
    cutbackPairs.push([cutIn, cutOut]);
  }

  const start = cutbackPairs[0][0];
  commands.push(`M ${round(start.x)} ${round(start.y)}`);

  for (let i = 0; i < n; i++) {
    const [cutIn, cutOut] = cutbackPairs[i];
    const nextCutIn = cutbackPairs[(i + 1) % n][0];
    const curr = vertices[i];
    const r = dist(curr, cutIn);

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
  return cornerRadius.some((r) => r > 0);
}
