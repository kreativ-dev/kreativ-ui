import {
  forwardRef,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
  type CSSProperties,
} from "react";
import { resolveShapeGeometry } from "./presets";
import {
  polygonVertices,
  starVertices,
  toClipPathPolygon,
  roundedPolygonPath,
  roundedStarPath,
  hasCornerRadius,
} from "./geometry";
import type { ShapeProps } from "./types";
import { createComponent } from "@splenddev/kreativ-core";
import { resolveColorToken } from "@/utils/resolveColorToken";

/** Width and height, in px, used when neither `size`, `width` nor `height` is given. */
const DEFAULT_SIZE = 120;

/**
 * Tracks an element's rendered content-box size with a `ResizeObserver`.
 *
 * Needed by the rounded polygon/star tier, whose corner radius is specified in px but whose
 * path is drawn in a 0–100 viewBox, so the radius has to be converted using the real size.
 *
 * Starts at {@link DEFAULT_SIZE} × {@link DEFAULT_SIZE} until the first observation, and ignores
 * zero-sized entries (e.g. `display: none`) so the last real size is kept.
 *
 * @param ref Ref of the element to observe.
 * @returns The latest non-zero `{ width, height }` in px.
 */
function useElementSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({
    width: DEFAULT_SIZE,
    height: DEFAULT_SIZE,
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        setSize({ width, height });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

let uid = 0;

/**
 * Returns an id that is generated once per component instance and never changes.
 *
 * Used for the SVG `<clipPath id>` so two Shapes on the same page never reference each
 * other's clip path.
 *
 * @param prefix Prepended to the counter, e.g. `"kui-shape-clip"` → `"kui-shape-clip-3"`.
 */
function useStableId(prefix: string): string {
  const ref = useRef<string | null>(null);
  if (ref.current === null) {
    uid += 1;
    ref.current = `${prefix}-${uid}`;
  }
  return ref.current;
}

// ---------------------------------------------------------------------------
// SvgTierShape — shared renderer for the SVG tier (authored paths, custom
// clip-path strings, and rounded polygon/star). Uses a real <svg><clipPath>
// for children clipping (no foreignObject) plus a plain DOM overlay div
// positioned over the SVG to actually host `children` — the SVG only draws
// fill/stroke, the DOM div (clipped via CSS clip-path referencing the SVG's
// path data as a polygon-equivalent) hosts real React children so event
// handling / accessibility trees behave normally.
// ---------------------------------------------------------------------------

/**
 * Props for the internal SVG-tier renderer. Not part of the public API — consumers pass
 * {@link ShapeProps} to `Shape`, which resolves them into these.
 */
interface SvgTierShapeProps {
  /** Accessible name. When set, the element gets `role="img"`. */
  ariaLabel?: string;
  /** Class applied to the outer element. */
  className?: string;
  /** Outer element style: resolved width/height, `position: relative`, plus consumer `style`. */
  boxStyle: CSSProperties;
  /** Rotation in degrees applied to the whole element (children included). `0` for none. */
  rotateDeg: number;
  /** Unique id for the `<clipPath>`; also the target of the children overlay's `url(#id)`. */
  clipId: string;
  /**
   * Path data in the 0–100 viewBox. Drives the visible fill/stroke and, via `<clipPath>`,
   * the children clip. Absent for custom clip-path geometry.
   */
  pathD?: string;
  /**
   * A raw CSS `clip-path` value. When set it clips the children overlay instead of
   * `url(#clipId)`. NOTE: with no `pathD` there is no `<path>`, so no fill or stroke is drawn.
   */
  rawClipPath?: string;
  /** Resolved fill color (a CSS color string). */
  bg?: string;
  /** Whether a border was requested. */
  hasBorder: boolean;
  /** Resolved stroke color (a CSS color string). */
  borderColor?: string;
  /** Stroke width in px. Also insets the children overlay so content stays inside the stroke. */
  borderWidth: number;
  children?: React.ReactNode;
  /** Remaining DOM props, spread onto the outer element. */
  rest: Record<string, unknown>;
}

/**
 * Internal renderer for shapes that can't be expressed as a plain `clip-path: polygon()`:
 * authored paths, custom clip-paths and rounded polygons/stars.
 *
 * Renders two layers inside one wrapper:
 * 1. an absolutely positioned `<svg>` (`preserveAspectRatio="none"`, 0–100 viewBox) that draws
 *    the fill and a non-scaling stroke, and defines the `<clipPath>`;
 * 2. a DOM overlay that hosts `children`, clipped by that same path — so children are real
 *    DOM nodes with normal events, focus and accessibility, not `foreignObject` content.
 *
 * The SVG is `aria-hidden`; the wrapper carries the accessible name.
 */
const SvgTierShape = forwardRef<HTMLDivElement, SvgTierShapeProps>(
  function SvgTierShape(
    {
      ariaLabel,
      className,
      boxStyle,
      rotateDeg,
      clipId,
      pathD,
      rawClipPath,
      bg,
      hasBorder,
      borderColor,
      borderWidth,
      children,
      rest,
    },
    ref,
  ) {
    const rotateStyle: CSSProperties = rotateDeg
      ? { transform: `rotate(${rotateDeg}deg)` }
      : {};

    // For the DOM children-overlay: prefer an SVG clipPath reference
    // (`url(#id)`) so authored paths / rounded paths clip real DOM content
    // identically to how the SVG graphic renders — this is the one place a
    // CSS `clip-path: url(...)` pointing at an SVG resource is used rather
    // than a clip-path: polygon() string, since polygon() can't express
    // curves or arcs.
    const domClipPath = rawClipPath ?? `url(#${clipId})`;

    return (
      <div
        ref={ref}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        className={className}
        style={{ ...boxStyle, ...rotateStyle }}
        {...rest}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
          aria-hidden="true"
        >
          {/* Single clipPath resource, defined once in the same 0-100 user-space
            the path data already uses (clipPathUnits defaults to
            userSpaceOnUse) — shared by both the visible <path> below (for
            border stroking to read correctly against the fill) and the DOM
            children-overlay's `clip-path: url(#id)` reference. */}
          {pathD && (
            <>
              <clipPath id={clipId}>
                <path d={pathD} />
              </clipPath>
              <path
                d={pathD}
                fill={bg ?? "none"}
                stroke={hasBorder ? borderColor : undefined}
                strokeWidth={hasBorder ? borderWidth : undefined}
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}
        </svg>

        {children && (
          <div
            style={{
              position: "absolute",
              inset: hasBorder ? borderWidth : 0,
              clipPath: domClipPath,
              overflow: "hidden",
            }}
          >
            {children}
          </div>
        )}
      </div>
    );
  },
);

/**
 * Reads the pixel width out of a CSS border shorthand such as `"2px solid"`.
 *
 * Only `px` is understood; any other unit (`rem`, `em`) or a missing width falls back to `1`.
 * This only affects the SVG and clip-path tiers, which need a number to inset content and
 * stroke the path — the ellipse tier hands the string straight to CSS.
 *
 * @param border CSS border shorthand, without a color.
 * @returns Width in px.
 */
function parseBorderWidth(border: string): number {
  const match = border.match(/^([\d.]+)px/);
  return match ? parseFloat(match[1]) : 1;
}

/**
 * Combines several refs (callback or object) into one callback ref.
 * Used to attach both Shape's internal measuring ref and the consumer's forwarded ref.
 */
function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (node) => {
    refs.forEach((ref) => {
      if (!ref) return;
      if (typeof ref === "function") ref(node);
      else (ref as React.MutableRefObject<T | null>).current = node;
    });
  };
}

/**
 * Renders a box in a geometric shape — circle, polygon, star, or an authored path — and
 * clips its `children` to that shape.
 *
 * Picks the cheapest renderer that can draw the requested geometry:
 *
 * 1. **Ellipse / circle** — plain `border-radius: 50%` with a native `border`.
 * 2. **Polygon / star with straight corners** — CSS `clip-path: polygon()`. A border is drawn
 *    by stacking two clipped layers, the outer one in `borderColor`.
 * 3. **Everything else** (authored paths, custom clip-paths, polygons/stars with
 *    `cornerRadius`) — an SVG that draws the fill and stroke, with children hosted in a DOM
 *    overlay clipped to the same path.
 *
 * Children are always real DOM nodes, so events, focus and text selection behave normally.
 *
 * @remarks
 * - **Sizing:** `size` sets both dimensions; `width`/`height` set them individually; with none
 *   of them the shape is 120 × 120 px. The element is `position: relative; display: inline-block`.
 * - **Colors:** `bg` and `borderColor` accept a semantic token (`"brand"`), a scale token
 *   (`"blue.500"`), a token reference (`"{colors.blue.500}"`) or any CSS color. They resolve to
 *   CSS variables, so they follow light/dark mode automatically.
 * - **Border:** `border` is a CSS border shorthand *without* a color, e.g. `"2px solid"`; the
 *   color comes from `borderColor`. Outside the ellipse tier only `px` widths are read — other
 *   units are treated as `1px`.
 * - **Clipping:** tiers 2 and 3 use `clip-path`, which also clips anything that draws outside
 *   the shape — `box-shadow`, `outline` and focus rings on the Shape itself. For a shadow, put
 *   `filter: drop-shadow(...)` on a wrapper element instead.
 * - **Accessibility:** setting `aria-label` gives the element `role="img"`, which assistive
 *   technology treats as an atomic image — its children are not exposed. Leave `aria-label`
 *   off when the children are interactive or need to be read.
 * - **Rotation:** if the shape's geometry specifies a rotation, the whole element — children
 *   included — is rotated.
 * - **Rest props:** anything not listed in {@link ShapeProps} is spread onto the outer `div`.
 *
 * @example
 * ```tsx
 * // A circular avatar frame with a themed border
 * <Shape shape="circle" size={64} bg="surface" border="2px solid" borderColor="brand">
 *   <img src={avatar} alt="" />
 * </Shape>
 * ```
 *
 * @example
 * ```tsx
 * // A five-point star with softened tips
 * <Shape shape="star" points={5} cornerRadius={4} bg="{colors.amber.400}" aria-label="Favourite" />
 * ```
 */
export const Shape = createComponent<ShapeProps, HTMLDivElement>({
  displayName: "Shape",
  __kui: { role: "layout", skeleton: "rect" },
  render: (
    {
      shape,
      points,
      innerRadius,
      outerRadius,
      cornerRadius,
      bg,
      border,
      borderColor,
      size,
      width,
      height,
      children,
      className,
      style,
      "aria-label": ariaLabel,
      ...rest
    },
    forwardedRef,
  ) => {
    const localRef = useRef<HTMLDivElement | null>(null);
    const elementSize = useElementSize(localRef);
    const clipId = useStableId("kui-shape-clip");

    const { geometry, rotateDeg } = useMemo(
      () =>
        resolveShapeGeometry(shape, {
          points,
          innerRadius,
          outerRadius,
          cornerRadius,
        }),
      [shape, points, innerRadius, outerRadius, cornerRadius],
    );

    const resolvedBg = bg != null ? resolveColorToken(bg) : undefined;
    const resolvedBorderColor =
      borderColor != null ? resolveColorToken(borderColor) : undefined;
    const hasBorder = Boolean(border);

    const boxStyle: CSSProperties = {
      width: size ?? width ?? DEFAULT_SIZE,
      height: size ?? height ?? DEFAULT_SIZE,
      position: "relative",
      display: "inline-block",
      ...style,
    };

    // ---- Tier 1: ellipse/circle — native border-radius, native border -------
    if (geometry.type === "ellipse") {
      return (
        <div
          ref={mergeRefs(localRef, forwardedRef)}
          role={ariaLabel ? "img" : undefined}
          aria-label={ariaLabel}
          className={className}
          style={{
            ...boxStyle,
            borderRadius: "50%",
            overflow: children ? "hidden" : undefined,
            background: resolvedBg,
            border: hasBorder
              ? `${border} ${resolvedBorderColor ?? ""}`.trim()
              : undefined,
          }}
          {...rest}
        >
          {children}
        </div>
      );
    }

    // ---- Tier 3a: authored path / custom clip-path — always SVG tier --------
    if (geometry.type === "path" || geometry.type === "custom") {
      const d = geometry.type === "path" ? geometry.d : undefined;
      const clipPathValue =
        geometry.type === "custom" ? geometry.clipPath : undefined;

      return (
        <SvgTierShape
          ref={mergeRefs(localRef, forwardedRef)}
          ariaLabel={ariaLabel}
          className={className}
          boxStyle={boxStyle}
          rotateDeg={rotateDeg}
          clipId={clipId}
          pathD={d}
          rawClipPath={clipPathValue}
          bg={resolvedBg}
          hasBorder={hasBorder}
          borderColor={resolvedBorderColor}
          borderWidth={hasBorder ? parseBorderWidth(border!) : 0}
          rest={rest}
        >
          {children}
        </SvgTierShape>
      );
    }

    // ---- Polygon / star: cornerRadius set -> SVG tier; else -> clip-path tier
    const roundEnabled = hasCornerRadius(geometry.cornerRadius);

    if (roundEnabled) {
      const d =
        geometry.type === "polygon"
          ? roundedPolygonPath(
              geometry.points,
              geometry.cornerRadius,
              elementSize,
            )
          : roundedStarPath(
              geometry.points,
              geometry.innerRadius,
              geometry.outerRadius,
              geometry.cornerRadius,
              elementSize,
            );

      return (
        <SvgTierShape
          ref={mergeRefs(localRef, forwardedRef)}
          ariaLabel={ariaLabel}
          className={className}
          boxStyle={boxStyle}
          rotateDeg={rotateDeg}
          clipId={clipId}
          pathD={d}
          bg={resolvedBg}
          hasBorder={hasBorder}
          borderColor={resolvedBorderColor}
          borderWidth={hasBorder ? parseBorderWidth(border!) : 0}
          rest={rest}
        >
          {children}
        </SvgTierShape>
      );
    }

    // ---- Tier 2: clip-path polygon/star, straight corners -------------------
    const vertices =
      geometry.type === "polygon"
        ? polygonVertices(geometry.points)
        : starVertices(
            geometry.points,
            geometry.innerRadius,
            geometry.outerRadius,
          );
    const clipPathValue = toClipPathPolygon(vertices);

    const rotateStyle: CSSProperties = rotateDeg
      ? { transform: `rotate(${rotateDeg}deg)` }
      : {};

    if (!hasBorder) {
      return (
        <div
          ref={mergeRefs(localRef, forwardedRef)}
          role={ariaLabel ? "img" : undefined}
          aria-label={ariaLabel}
          className={className}
          style={{
            ...boxStyle,
            ...rotateStyle,
            clipPath: clipPathValue,
            background: resolvedBg,
          }}
          {...rest}
        >
          {children}
        </div>
      );
    }

    // Two-layer border technique: outer layer = borderColor fill at full box,
    // same clip-path; inner layer inset by borderWidth, same clip-path, holds
    // the real background/children. The ring of outer-layer color visible
    // around the inset inner layer reads as the stroke.
    const borderWidthPx = parseBorderWidth(border!);

    return (
      <div
        ref={mergeRefs(localRef, forwardedRef)}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        className={className}
        style={{
          ...boxStyle,
          ...rotateStyle,
          clipPath: clipPathValue,
          background: resolvedBorderColor,
        }}
        {...rest}
      >
        <div
          style={{
            position: "absolute",
            inset: borderWidthPx,
            clipPath: clipPathValue,
            background: resolvedBg,
            overflow: children ? "hidden" : undefined,
          }}
        >
          {children}
        </div>
      </div>
    );
  },
});
