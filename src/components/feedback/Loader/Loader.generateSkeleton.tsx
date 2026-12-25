import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  type ReactNode,
} from "react";
import { hasKuiMeta } from "@splenddev/kreativ-core/utils";
import { Skeleton } from "./Skeleton";
import type { Bounds, SkeletonShape } from "./Loader.types";

const PRIMITIVES: readonly SkeletonShape[] = [
  "rect",
  "circle",
  "text",
  "input-shaped",
];

/** Reads a component's `__kui.skeleton`, accepting `"circle"` or `{ primitive: "circle" }`. */
function getSkeletonMeta(
  type: unknown,
): SkeletonShape | "preserve" | undefined {
  if (
    !type ||
    (typeof type !== "object" && typeof type !== "function") ||
    !hasKuiMeta(type)
  )
    return undefined;
  const raw = (type as { __kui?: { skeleton?: unknown } }).__kui?.skeleton;
  const key =
    typeof raw === "string"
      ? raw
      : (raw as { primitive?: string } | undefined)?.primitive;
  if (key === "preserve") return "preserve";
  if (!key) return undefined;
  return (PRIMITIVES as readonly string[]).includes(key)
    ? (key as SkeletonShape)
    : "rect";
}

/**
 * Walks `node` and returns a matching skeleton tree.
 *
 * - Kreativ component → its declared `__kui.skeleton` primitive
 * - `"preserve"` → the element is kept (its own structure/layout) with children recursed
 * - text → a text line; whitespace-only text is dropped
 * - anything else (DOM tags, non-Kreativ components) → a conservative bounding-box rect:
 *   the element's own `style` width/height, else `bounds` (only for the Item's sole child),
 *   else 100% × 1.5rem
 */
export function generateSkeleton(node: ReactNode, bounds?: Bounds): ReactNode {
  const solo = Children.toArray(node).length === 1;
  return Children.map(node, (child) => {
    if (child == null || typeof child === "boolean") return null;
    if (typeof child === "string" || typeof child === "number") {
      return String(child).trim() === "" ? null : <Skeleton shape="text" />;
    }
    if (!isValidElement(child)) return null;
    const props = child.props as {
      children?: ReactNode;
      style?: { width?: number | string; height?: number | string };
    };

    if (child.type === Fragment) return <>{generateSkeleton(props.children)}</>;

    const meta = getSkeletonMeta(child.type);
    if (meta === "preserve")
      return cloneElement(child, undefined, generateSkeleton(props.children));
    if (meta) return <Skeleton shape={meta} />;

    return (
      <Skeleton
        shape="rect"
        data-bounds-fallback=""
        width={
          props.style?.width ?? (solo ? bounds?.width : undefined) ?? "100%"
        }
        height={
          props.style?.height ?? (solo ? bounds?.height : undefined) ?? "1.5rem"
        }
      />
    );
  });
}
