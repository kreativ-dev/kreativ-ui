// src/components/Shape/types.ts

import type { ReactNode, CSSProperties } from "react";
import type { BaseColor } from "../../types/color"; // adjust to actual shared color type path

/** cornerRadius: single number (uniform) or per-vertex array. Polygon/star only. */
export type CornerRadius = number | number[];

/**
 * The underlying geometry description. Semantic preset names on the public
 * `shape` prop resolve to one of these internally — this is the real "shape
 * of the shape," not the friendly name.
 */
export type ShapeGeometry =
  | { type: "polygon"; points: number; cornerRadius?: CornerRadius }
  | {
      type: "star";
      points: number;
      innerRadius: number;
      outerRadius: number;
      cornerRadius?: CornerRadius;
    }
  | { type: "ellipse" }
  | { type: "path"; d: string }
  | { type: "custom"; clipPath: string };

/** Semantic preset names — convenient defaults over the raw geometry tiers. */
export type GeneratedShapePreset =
  | "triangle"
  | "square"
  | "pentagon"
  | "hexagon"
  | "heptagon"
  | "octagon"
  | "star"
  | "diamond"
  | "circle"
  | "ellipse";

/** Authored (hand-built path) presets shipped with the library. */
export type AuthoredShapePreset = "blob";

export type ShapePreset = GeneratedShapePreset | AuthoredShapePreset;

/** `shape` accepts a named preset OR a raw ShapeGeometry escape hatch. */
export type ShapeInput = ShapePreset | ShapeGeometry;

export interface ShapeProps {
  /** Preset name (e.g. "hexagon", "star", "blob") or a raw ShapeGeometry object. */
  shape: ShapeInput;

  /**
   * Override the preset's default vertex count (e.g. star → 5, hexagon → 6).
   * Ignored for geometry tiers with no notion of "points" (ellipse/path/custom).
   * Also settable directly via a raw `{ type: "polygon" | "star", points }` object.
   */
  points?: number;

  /** Star only — overrides the preset's default inner radius (0–1, relative to outerRadius). */
  innerRadius?: number;
  /** Star only — overrides the preset's default outer radius. */
  outerRadius?: number;

  /**
   * Rounded corners for polygon/star geometry. Uniform number or per-vertex
   * array. Purely presentational — never flattens the shape into a `path`;
   * stays fully parametric.
   */
  cornerRadius?: CornerRadius;

  /** Fill. Token-driven (BaseColor) or a raw CSS color string. */
  bg?: BaseColor | (string & {});

  /** Border width + color — stroke the clipped edge. */
  border?: string; // e.g. "2px solid" (width/style only; color comes from borderColor)
  borderColor?: BaseColor | (string & {});

  /** Explicit box size. Falls back to natural/flex sizing from parent/children if omitted. */
  size?: number | string;
  width?: number | string;
  height?: number | string;

  /** Clipped content. If omitted, Shape renders as a standalone filled/stroked graphic. */
  children?: ReactNode;

  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
