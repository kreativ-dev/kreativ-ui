import type * as React from "react";

/** Axis along which a `Resizable.Root` lays out its panels. */
export type ResizableDirection = "horizontal" | "vertical";

/** Props for `Resizable.Root`. */
export interface ResizableRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Axis the panels are laid out along. `"horizontal"` puts panels side by side with vertical
   * handles; `"vertical"` stacks them with horizontal handles.
   * @default "horizontal"
   */
  direction?: ResizableDirection;
  /**
   * Controlled panel sizes, as percentages in panel order. Must total 100 and respect every
   * panel's constraints; invalid values are repaired and reported through `onSizesChange`.
   */
  sizes?: number[];
  /** Initial sizes when uncontrolled. Falls back to each panel's `defaultSize`, then an equal split. */
  defaultSizes?: number[];
  /** Called on every size change, including every pointer-move frame. */
  onSizesChange?: (sizes: number[]) => void;
  /**
   * Called once when a resize finishes: on pointer release, on key release, or after a
   * collapse toggle. Use this (not `onSizesChange`) to persist sizes.
   */
  onSizesCommit?: (sizes: number[]) => void;
  /** Disables pointer and keyboard resizing for every handle in the group. */
  disabled?: boolean;
  /** `Resizable.Panel` and `Resizable.Handle` elements, as direct children (fragments are fine). */
  children?: React.ReactNode;
}

/** Props for `Resizable.Panel`. */
export interface ResizablePanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "id"> {
  /**
   * Stable key for this panel. Sizes are remembered by `id`, so panels can mount and unmount
   * conditionally without scrambling the others. The DOM `id` is derived from it.
   */
  id: string;
  /** Initial size in percent when the group is uncontrolled and no `defaultSizes` is given. */
  defaultSize?: number;
  /** Smallest size in percent while expanded. @default 0 */
  minSize?: number;
  /** Largest size in percent. @default 100 */
  maxSize?: number;
  /**
   * Allows the panel to collapse to `collapsedSize`. Dragging past the midpoint between
   * `minSize` and `collapsedSize` collapses it; Enter or double-click on an adjacent handle toggles it.
   */
  collapsible?: boolean;
  /**
   * Size in percent when collapsed. Must satisfy `0 ≤ collapsedSize ≤ minSize`.
   * Only used when `collapsible`. @default 0
   */
  collapsedSize?: number;
  /** Called when the panel collapses (`true`) or expands (`false`). */
  onCollapseChange?: (collapsed: boolean) => void;
}

/** Props for `Resizable.Handle`. */
export interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Disables just this handle. */
  disabled?: boolean;
  /** Percent moved per arrow-key press. @default 1 */
  step?: number;
  /** Percent moved per Shift+arrow press. @default 10 */
  largeStep?: number;
}

/** A width/height pair in pixels. */
export interface ResizableBoxSize {
  width: number;
  height: number;
}

/** Edges of a `Resizable.Box` that can be dragged. */
export type ResizableBoxEdge = "top" | "right" | "bottom" | "left";

/** Props for `Resizable.Box`. */
export interface ResizableBoxProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onResize"> {
  /**
   * Edges that get a drag handle. A corner handle is added for every vertical/horizontal pair
   * that is present (e.g. `["right", "bottom"]` also gets a bottom-right corner).
   * @default ["right", "bottom"]
   */
  edges?: ResizableBoxEdge[];
  /** Controlled size in pixels. */
  size?: ResizableBoxSize;
  /** Initial size in pixels when uncontrolled. Without it, the box keeps its natural size until first resized. */
  defaultSize?: ResizableBoxSize;
  /** Called on every size change, including every pointer-move frame. */
  onResize?: (size: ResizableBoxSize) => void;
  /** Called once when a resize finishes (pointer release or key release). */
  onResizeCommit?: (size: ResizableBoxSize) => void;
  /** Minimum width in pixels. */
  minWidth?: number;
  /** Maximum width in pixels. */
  maxWidth?: number;
  /** Minimum height in pixels. */
  minHeight?: number;
  /** Maximum height in pixels. */
  maxHeight?: number;
  /** Disables pointer and keyboard resizing. */
  disabled?: boolean;
  children?: React.ReactNode;
}
