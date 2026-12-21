"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, PointerEvent } from "react";
import { composeRefs, useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { isDev } from "@/utils/env";

import { useLightBox } from "./LightBox.context";
import type { LightBoxItem } from "./LightBox.context";
import { useLightBoxMediaKeyboard } from "./LightBox.keyboard";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

export interface LightBoxMediaProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** Highest zoom level (1 = fit to the frame). @default 4 */
  maxZoom?: number;
  /** How much one zoom step (`+` / `-` key, one wheel notch) changes the zoom level. @default 0.5 */
  zoomStep?: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

interface ViewState {
  scale: number;
  x: number;
  y: number;
}
const DEFAULT_VIEW: ViewState = { scale: 1, x: 0, y: 0 };

interface MediaViewProps extends LightBoxMediaProps {
  item: LightBoxItem;
  forwardedRef: React.Ref<HTMLDivElement>;
}

/** One displayed item. Keyed by index in the parent, so zoom and pan reset on every navigation. */
function MediaView({
  item,
  maxZoom = 4,
  zoomStep = 0.5,
  forwardedRef,
  className,
  style,
  onDoubleClick,
  ...rest
}: MediaViewProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [view, setView] = useState<ViewState>(DEFAULT_VIEW);

  const { theme } = useTheme();

  /** Keep the image from being dragged past its edges. Unbounded when the frame has no size yet. */
  const clampPan = (scale: number, x: number, y: number) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return { x, y };
    const maxX = ((scale - 1) * rect.width) / 2;
    const maxY = ((scale - 1) * rect.height) / 2;
    return { x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) };
  };

  /** Change the zoom level by `delta` (positive zooms in). Returns to the default view at 1. */
  const zoom = useCallback(
    (delta: number) =>
      setView((v) => {
        const scale = clamp(v.scale + delta, 1, maxZoom);
        return scale === 1
          ? DEFAULT_VIEW
          : { scale, ...clampPan(scale, v.x, v.y) };
      }),
    [maxZoom],
  );

  /** Move the image by `dx`/`dy` pixels. No-op unless zoomed in. */
  const pan = useCallback(
    (dx: number, dy: number) =>
      setView((v) =>
        v.scale === 1 ? v : { ...v, ...clampPan(v.scale, v.x + dx, v.y + dy) },
      ),
    [],
  );

  const reset = useCallback(() => setView(DEFAULT_VIEW), []);

  useLightBoxMediaKeyboard({
    zoomIn: () => zoom(zoomStep),
    zoomOut: () => zoom(-zoomStep),
    reset,
  });

  // Wheel zoom needs a non-passive listener so it can stop the page behind from scrolling.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoom(event.deltaY < 0 ? zoomStep : -zoomStep);
    };
    box.addEventListener("wheel", onWheel, { passive: false });
    return () => box.removeEventListener("wheel", onWheel);
  }, [zoom, zoomStep]);

  const zoomed = view.scale > 1;

  return (
    <div
      {...rest}
      ref={composeRefs<HTMLDivElement>(forwardedRef, boxRef)}
      data-part="media"
      data-zoomed={zoomed ? "" : undefined}
      data-scale={view.scale}
      className={resolveRecipe(theme.recipes.LightBoxMedia, {}, className)}
      style={{
        overflow: "hidden",
        touchAction: "none",
        cursor: zoomed ? "grab" : "zoom-in",
        ["--kui-lightbox-scale" as string]: view.scale,
        ...style,
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (!event.defaultPrevented)
          setView((v) =>
            v.scale > 1
              ? DEFAULT_VIEW
              : { scale: Math.min(2, maxZoom), x: 0, y: 0 },
          );
      }}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        rest.onPointerDown?.(event);
        if (!zoomed || event.defaultPrevented) return;
        drag.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        rest.onPointerMove?.(event);
        const d = drag.current;
        if (!d || d.id !== event.pointerId) return;
        pan(event.clientX - d.x, event.clientY - d.y);
        d.x = event.clientX;
        d.y = event.clientY;
      }}
      onPointerUp={(event: PointerEvent<HTMLDivElement>) => {
        rest.onPointerUp?.(event);
        if (drag.current?.id === event.pointerId) drag.current = null;
      }}
      onPointerCancel={(event: PointerEvent<HTMLDivElement>) => {
        rest.onPointerCancel?.(event);
        if (drag.current?.id === event.pointerId) drag.current = null;
      }}
    >
      <img
        src={item.src}
        alt={item.alt}
        draggable={false}
        style={{
          display: "block",
          maxWidth: "100%",
          maxHeight: "100%",
          userSelect: "none",
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          transformOrigin: "center",
        }}
      />
    </div>
  );
}

/**
 * Displays the active item and owns its zoom and pan.
 *
 * - **Zoom:** `+` / `=` / `-` / `0` keys, the mouse wheel, or double-click (toggles between fit and
 *   2x). Limited by `maxZoom`.
 * - **Pan:** drag while zoomed in. Limited so the image cannot leave its frame.
 * - **Reset:** zoom and pan return to the default whenever the active item changes.
 *
 * Never changes which item is active; navigation belongs to `LightBox.Controls`. Exposes
 * `data-zoomed`, `data-scale` and a `--kui-lightbox-scale` CSS variable for styling.
 *
 * Only images are supported; any other `type` renders nothing (and warns in development).
 */
export const LightBoxMedia = createComponent<
  LightBoxMediaProps,
  HTMLDivElement
>({
  displayName: "LightBox.Media",
  __kui: { role: "display", groupSlot: "LightBox" },
  render: (props, ref) => {
    const { items, activeIndex } = useLightBox("LightBox.Media");
    const item = items[activeIndex];
    if (!item) return null;
    if (item.type && item.type !== "image") {
      if (isDev()) {
        console.warn(
          `[kreativ-ui/LightBox] Unsupported item type "${item.type}"; only "image" is supported.`,
        );
      }
      return null;
    }
    return (
      <MediaView key={activeIndex} item={item} forwardedRef={ref} {...props} />
    );
  },
});
