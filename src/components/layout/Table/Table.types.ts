import type { CSSProperties, ReactNode } from "react";
import { ScrollAreaProps } from "../ScrollArea";

/** Row-alternation/divider styling — Table's own union, deliberately NOT BaseVariant. */
export type TableVariant = "plain" | "stripe" | "border";

/** Reused as-is from the shared color system. */
export type BaseColor =
  | "brand"
  | "neutral"
  | "success"
  | "warning"
  | "error"
  | "info"
  | (string & {});

export type TableResponsive = "none" | "scroll" | "stack";

export type StickyEdge = "start" | "end";

/**
 * Locked discriminated union: "plain" (default) disallows `color` entirely
 * (compile-time error, not a silently-ignored runtime prop); "stripe"/"border"
 * accept an optional BaseColor tint.
 */
export type TableColorProps =
  | { variant?: "plain"; color?: never }
  | { variant: "stripe" | "border"; color?: BaseColor };

export type TableRootOwnProps = TableColorProps & {
  children?: ReactNode;
  responsive?: TableResponsive;
  maxHeight?: ScrollAreaProps["maxHeight"];
  /**
   * A single value applies to both axes. An object sets each axis independently;
   * an omitted axis falls back to the direction-based default.
   */
  overscrollBehavior?: ScrollAreaProps["overscrollBehavior"];
  showColumnBorder?: boolean;
  className?: string;
  style?: CSSProperties;
};

export interface TableHeaderOwnProps {
  children?: ReactNode;
  sticky?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface TableBodyOwnProps {
  children?: ReactNode;
  /** CSS Grid grid-template-areas-style template, inherited by child rows. */
  stackAreas?: string;
  className?: string;
  style?: CSSProperties;
}

export interface TableRowOwnProps {
  children?: ReactNode;
  /** Per-row override of the inherited Body stackAreas template. */
  stackAreas?: string;
  className?: string;
  style?: CSSProperties;
}

export interface TableHeaderCellOwnProps {
  children?: ReactNode;
  sticky?: StickyEdge;
  /** Override for stack-mode auto-label-derivation when children isn't a plain string. */
  stackLabel?: string;
  className?: string;
  style?: CSSProperties;
  colSpan?: number;
  scope?: "col" | "row" | "colgroup" | "rowgroup";
  onClick?: () => void;
}

export interface TableCellStackConfig {
  area?: string;
}

export interface TableCellOwnProps {
  children?: ReactNode;
  sticky?: StickyEdge;
  stack?: TableCellStackConfig;
  /** Flat (non-grid) stack-mode label — highest priority in the resolution chain. */
  label?: string;
  className?: string;
  style?: CSSProperties;
  colSpan?: number;
  /**
   * Column index within its row, used to pair this cell with its matching
   * Table.HeaderCell by position for sticky-offset and stack-label resolution.
   * Auto-assigned internally by Table.Row via Children walk; not consumer-set.
   */
  columnIndex?: number;
}
