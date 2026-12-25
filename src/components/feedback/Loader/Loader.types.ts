import type { HTMLAttributes, ReactNode } from "react";

/** What a `Loader.Item` shows in place of its children while loading. */
export type LoaderRepresentation = "skeleton" | "spinner" | "dots" | "progress" | "empty";

/**
 * How a loading representation animates. Valid values are per-representation;
 * anything outside a representation's set is clamped (see `resolveAnimationFor`).
 */
export type LoaderAnimation = "pulse" | "shimmer" | "fade" | "none";

/** Semantic colors for Spinner / Dots. Swap for the shared `BaseColor` when wiring into the repo. */
export type LoaderColor = "brand" | "neutral" | "success" | "warning" | "info" | "destructive";

/** Token-style size scale used by Skeleton. */
export type LoaderSize = "xs" | "sm" | "md" | "lg" | "xl";

/** Placeholder geometry for a Skeleton. */
export type SkeletonShape = "rect" | "circle" | "text" | "input-shaped";

/** Props for the standalone `Skeleton` placeholder. */
export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Placeholder geometry. @default "rect" */
  shape?: SkeletonShape;
  /** Token-based size (text line height, circle diameter, rect/input height). @default "md" */
  size?: LoaderSize;
  /** Explicit width (CSS length). Wins over `size`. */
  width?: number | string;
  /** Explicit height (CSS length). Wins over `size`. */
  height?: number | string;
  /** Number of stacked lines. Only applies to `shape="text"`; the last line is shorter. @default 1 */
  count?: number;
  /** `"pulse"` or `"shimmer"`. Falls back to the surrounding Loader's value, then `"pulse"`. */
  animation?: LoaderAnimation;
}

/** Props for `Spinner`. */
export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "color"> {
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Stroke width. @default "regular" */
  thickness?: "thin" | "regular" | "thick";
  /** Rotation speed. @default "normal" */
  speed?: "slow" | "normal" | "fast";
  /** @default "brand" */
  color?: LoaderColor;
  /** `"subtle"` draws the arc over a faint full-circle track. @default "solid" */
  variant?: "solid" | "subtle";
  /** Accessible label. @default "Loading" */
  label?: string;
  /** Always resolves to `"none"` (rotation already signals loading); kept for API consistency. */
  animation?: LoaderAnimation;
}

/** Props for `Dots`. */
export interface DotsProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "color"> {
  /** Number of dots. @default 3 */
  count?: number;
  /** When set, Dots becomes a static step indicator with this dot active. */
  activeIndex?: number;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** @default "brand" */
  color?: LoaderColor;
  /** Accessible label. Defaults to "Loading", or "Step x of n" in step mode. */
  label?: string;
  /** `"pulse"` (bounce), `"fade"` or `"none"`. Ignored in step mode. */
  animation?: LoaderAnimation;
}

/** Props for `LoaderProgress`, the indeterminate bar representation. */
export interface LoaderProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Accessible label. @default "Loading" */
  label?: string;
  /** Always resolves to `"none"` (the sweep is built in). */
  animation?: LoaderAnimation;
}

/** `options` for `representation="skeleton"` — renders ONE Skeleton instead of auto-generating from children. */
export type SkeletonOptions = Pick<SkeletonProps, "shape" | "size" | "width" | "height" | "count">;
/** `options` for `representation="spinner"`. */
export type SpinnerOptions = Pick<SpinnerProps, "size" | "thickness" | "speed" | "color" | "variant">;
/** `options` for `representation="dots"`. */
export type DotsOptions = Pick<DotsProps, "count" | "activeIndex" | "size" | "color">;
/** `options` for `representation="progress"`. */
export type ProgressOptions = Pick<LoaderProgressProps, "label">;

/** Props for `Loader` (root). All values cascade to every `Loader.Item`. */
export interface LoaderProps {
  /** Whether items show their placeholder. @default true */
  loading?: boolean;
  /** Default representation for items. @default "skeleton" */
  representation?: LoaderRepresentation;
  /** Default animation for items. @default "pulse" */
  animation?: LoaderAnimation;
  children?: ReactNode;
}

interface LoaderItemBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Overrides the Loader's `loading`. When false, children render untouched (no wrapper DOM). */
  loading?: boolean;
  /** Overrides the Loader's `animation`. */
  animation?: LoaderAnimation;
  /** Screen-reader text announced while loading. */
  label?: string;
  /** The real content. Shown when not loading; shape-sourced for skeleton generation when loading. */
  children?: ReactNode;
}

/** Props for `Loader.Item`. `options` is typed by `representation`. */
export type LoaderItemProps = LoaderItemBaseProps &
  (
    | { representation?: "skeleton"; options?: SkeletonOptions; /** Replaces auto-generation entirely. */ skeleton?: ReactNode }
    | { representation: "spinner"; options?: SpinnerOptions; skeleton?: never }
    | { representation: "dots"; options?: DotsOptions; skeleton?: never }
    | { representation: "progress"; options?: ProgressOptions; skeleton?: never }
    | { representation: "empty"; options?: never; skeleton?: never }
  );

/** Last measured size of a Loader.Item's content, used to reserve space while loading. */
export interface Bounds {
  width: number;
  height: number;
}
