"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, PointerEvent, ReactNode } from "react";
import { composeRefs } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { isDev } from "@/utils/env";

import { useLightBox } from "./LightBox.context";
import { useLightBoxRecipe } from "./LightBox.recipe";

import type { LightBoxItem } from "./LightBox.context";
import { useLightBoxMediaKeyboard } from "./LightBox.keyboard";

export interface LightBoxMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** Highest zoom level (1 = fit to the frame). @default 4 */
  maxZoom?: number;

  /** How much one zoom step changes the zoom level. @default 0.5 */
  zoomStep?: number;

  /** Optional overlay content, such as controls and counters. */
  children?: ReactNode;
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

/** One displayed item. Keyed by index so zoom and pan reset on navigation. */
function MediaView({
  item,
  maxZoom = 4,
  zoomStep = 0.5,
  children,
  forwardedRef,
  className,
  style,
  onDoubleClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...rest
}: MediaViewProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  const [view, setView] = useState<ViewState>(DEFAULT_VIEW);

  /** Keep the image from being dragged past its edges. */
  const clampPan = (scale: number, x: number, y: number) => {
    const rect = boxRef.current?.getBoundingClientRect();

    if (!rect?.width || !rect?.height) return { x, y };

    const maxX = ((scale - 1) * rect.width) / 2;
    const maxY = ((scale - 1) * rect.height) / 2;

    return {
      x: clamp(x, -maxX, maxX),
      y: clamp(y, -maxY, maxY),
    };
  };

  /** Change zoom level. */
  const zoom = useCallback(
    (delta: number) =>
      setView((current) => {
        const scale = clamp(current.scale + delta, 1, maxZoom);

        return scale === 1
          ? DEFAULT_VIEW
          : { scale, ...clampPan(scale, current.x, current.y) };
      }),
    [maxZoom],
  );

  /** Move the image while zoomed in. */
  const pan = useCallback(
    (dx: number, dy: number) =>
      setView((current) =>
        current.scale === 1
          ? current
          : {
              ...current,
              ...clampPan(current.scale, current.x + dx, current.y + dy),
            },
      ),
    [],
  );

  const reset = useCallback(() => setView(DEFAULT_VIEW), []);

  useLightBoxMediaKeyboard({
    zoomIn: () => zoom(zoomStep),
    zoomOut: () => zoom(-zoomStep),
    reset,
  });

  // Wheel zoom.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const onWheel = (event: WheelEvent) => {
      // Overlay controls should not trigger image zoom.
      if ((event.target as HTMLElement).closest("[data-lightbox-overlay]")) {
        return;
      }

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
      className={useLightBoxRecipe("LightBoxMedia", className)}
      style={{
        overflow: "hidden",
        touchAction: "none",
        cursor: zoomed ? "grab" : "zoom-in",
        ...style,
      }}
      onDoubleClick={(event) => {
        if ((event.target as HTMLElement).closest("[data-lightbox-overlay]")) {
          return;
        }

        onDoubleClick?.(event);

        if (!event.defaultPrevented) {
          setView((current) =>
            current.scale > 1
              ? DEFAULT_VIEW
              : { scale: Math.min(2, maxZoom), x: 0, y: 0 },
          );
        }
      }}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event);

        if (
          !zoomed ||
          event.defaultPrevented ||
          (event.target as HTMLElement).closest("[data-lightbox-overlay]")
        ) {
          return;
        }

        drag.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        };

        event.currentTarget.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        onPointerMove?.(event);

        const currentDrag = drag.current;

        if (!currentDrag || currentDrag.id !== event.pointerId) return;

        pan(event.clientX - currentDrag.x, event.clientY - currentDrag.y);

        currentDrag.x = event.clientX;
        currentDrag.y = event.clientY;
      }}
      onPointerUp={(event: PointerEvent<HTMLDivElement>) => {
        onPointerUp?.(event);

        if (drag.current?.id === event.pointerId) {
          drag.current = null;
        }
      }}
      onPointerCancel={(event: PointerEvent<HTMLDivElement>) => {
        onPointerCancel?.(event);

        if (drag.current?.id === event.pointerId) {
          drag.current = null;
        }
      }}
    >
      {/* Image layer */}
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
          pointerEvents: "none",
        }}
      />

      {/* Overlay layer */}
      {children && (
        <div
          data-lightbox-overlay
          data-part="media-overlay"
          className="absolute inset-0 z-10 pointer-events-none"
        >
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * Displays the active item and owns its zoom and pan.
 *
 * Supports overlay children for controls, counters and other custom content.
 *
 * Only images are supported.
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
