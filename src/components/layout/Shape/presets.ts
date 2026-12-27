//

import type { ShapeGeometry, ShapeInput, ShapeProps } from "./Shape.types";

/** Default vertex counts for polygon-family presets. */
const POLYGON_POINTS: Record<string, number> = {
  triangle: 3,
  square: 4,
  diamond: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
};

/** Hand-authored SVG path data for non-generated presets. */
const AUTHORED_PATHS: Record<string, string> = {
  blob: "M 45.6,-58.3 C 58.8,-49.5 68.2,-34.7 71.8,-18.4 C 75.4,-2.1 73.2,15.7 65.1,29.9 C 57,44.1 43,54.7 27.4,61.6 C 11.8,68.5 -5.4,71.7 -21.1,67.4 C -36.8,63.1 -51,51.3 -60.5,36.4 C -70,21.5 -74.8,3.5 -71.9,-13 C -69,-29.5 -58.4,-44.5 -44.6,-53.4 C -30.8,-62.3 -13.8,-65.1 2.4,-67.9 C 18.6,-70.7 32.4,-67.1 45.6,-58.3 Z",
};

function isDiamondRotation(preset: string): boolean {
  return preset === "diamond";
}

/**
 * Resolve a `shape` prop input (plus optional override props) into a
 * concrete ShapeGeometry. Diamond is a rotated square (points: 4, same
 * polygon math, 45deg rotation applied at the render/transform layer — see
 * renderer) rather than a distinct geometry generator.
 */
export function resolveShapeGeometry(
  input: ShapeInput,
  overrides: Pick<
    ShapeProps,
    "points" | "innerRadius" | "outerRadius" | "cornerRadius"
  >,
): { geometry: ShapeGeometry; rotateDeg: number } {
  if (typeof input === "object") {
    return { geometry: applyOverrides(input, overrides), rotateDeg: 0 };
  }

  const preset = input;

  if (preset === "circle") {
    return { geometry: { type: "ellipse" }, rotateDeg: 0 };
  }
  if (preset === "ellipse") {
    return { geometry: { type: "ellipse" }, rotateDeg: 0 };
  }

  if (preset === "star") {
    const geometry: ShapeGeometry = {
      type: "star",
      points: overrides.points ?? 5,
      innerRadius: overrides.innerRadius ?? 0.5,
      outerRadius: overrides.outerRadius ?? 1,
      cornerRadius: overrides.cornerRadius,
    };
    return { geometry, rotateDeg: 0 };
  }

  if (preset in AUTHORED_PATHS) {
    return {
      geometry: { type: "path", d: AUTHORED_PATHS[preset] },
      rotateDeg: 0,
    };
  }

  if (preset in POLYGON_POINTS) {
    const geometry: ShapeGeometry = {
      type: "polygon",
      points: overrides.points ?? POLYGON_POINTS[preset],
      cornerRadius: overrides.cornerRadius,
    };

    return { geometry, rotateDeg: isDiamondRotation(preset) ? 45 : 0 };
  }

  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `[Shape] Unknown shape preset "${String(preset)}". Falling back to "square". ` +
        `Pass a raw ShapeGeometry object for custom geometry.`,
    );
  }
  return {
    geometry: {
      type: "polygon",
      points: 4,
      cornerRadius: overrides.cornerRadius,
    },
    rotateDeg: 0,
  };
}

function applyOverrides(
  geometry: ShapeGeometry,
  overrides: Pick<
    ShapeProps,
    "points" | "innerRadius" | "outerRadius" | "cornerRadius"
  >,
): ShapeGeometry {
  if (geometry.type === "polygon") {
    return {
      ...geometry,
      points: overrides.points ?? geometry.points,
      cornerRadius: overrides.cornerRadius ?? geometry.cornerRadius,
    };
  }
  if (geometry.type === "star") {
    return {
      ...geometry,
      points: overrides.points ?? geometry.points,
      innerRadius: overrides.innerRadius ?? geometry.innerRadius,
      outerRadius: overrides.outerRadius ?? geometry.outerRadius,
      cornerRadius: overrides.cornerRadius ?? geometry.cornerRadius,
    };
  }
  return geometry;
}
