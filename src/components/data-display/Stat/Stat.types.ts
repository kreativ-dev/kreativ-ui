import * as React from "react";

export type StatTrend = "up" | "down" | "neutral";

export interface StatRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Flat sugar: label text. Ignored (with a dev warning) if a <Stat.Label> child is also present. */
  label?: React.ReactNode;
  /** Flat sugar: value. Ignored (with a dev warning) if a <Stat.Value> child is also present. */
  value?: React.ReactNode;
  /** Flat sugar: help text. Ignored (with a dev warning) if a <Stat.HelpText> child is also present. */
  helpText?: React.ReactNode;
  /** Flat sugar: trend direction, renders via Stat.Indicator if no explicit Indicator child. */
  trend?: StatTrend;
  /** Flat sugar: trend value text (e.g. "+6", "20%"). */
  trendValue?: React.ReactNode;
  children?: React.ReactNode;
}

export interface StatGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export interface StatLabelProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export interface StatValueProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export interface StatHelpTextProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export interface StatIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  trend?: StatTrend;
  children?: React.ReactNode;
}

/* ---------------------------------------------------------------------- */
/* Stat.Chart                                                              */
/* ---------------------------------------------------------------------- */

export type StatChartType = "bar" | "line";

export interface StatChartPoint {
  /** The value this point represents. Required. */
  value: number;
  /**
   * Optional label for this point (e.g. "Mon", "2026-12-10").
   * Only meaningful when data is authored as StatChartPoint[] —
   * plain number[] input has no label slot to recover one from.
   */
  label?: string;
}

export interface StatChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visual rendering style. No axes, no legend, no tooltip — deliberately dumb. */
  type: StatChartType;
  /**
   * Chart data, ordered. Accepts either shorthand (just values) or
   * the richer labeled form. Normalized internally before rendering —
   * callers never see the normalized shape.
   */
  data: number[] | StatChartPoint[];
  /**
   * Index of the point to visually emphasize (e.g. "today"), resolved
   * against the data AFTER normalization — a plain array index
   * regardless of which input shape was used.
   *
   * Out-of-bounds or non-integer index: dev-only console.warn,
   * renders with nothing highlighted. Never clamps, never throws.
   */
  highlightIndex?: number;
}
