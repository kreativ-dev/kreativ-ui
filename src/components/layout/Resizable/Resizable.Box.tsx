"use client";

import * as React from "react";
import { composeRefs, useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { useControllableState } from "@/hooks";
import type { ResizableBoxEdge, ResizableBoxProps, ResizableBoxSize } from "./Resizable.types";

const DEFAULT_EDGES: ResizableBoxEdge[] = ["right", "bottom"];
/** Pixels per arrow key. */
const KEY_STEP = 10;
/** Pixels per Shift+arrow key. */
const KEY_STEP_LARGE = 50;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

interface HandleSpec {
  key: string;
  edges: ResizableBoxEdge[];
}

function buildHandles(edges: ResizableBoxEdge[]): HandleSpec[] {
  const unique = Array.from(new Set(edges));
  const specs: HandleSpec[] = unique.map((e) => ({ key: e, edges: [e] }));
  for (const v of ["top", "bottom"] as const) {
    for (const h of ["left", "right"] as const) {
      if (unique.includes(v) && unique.includes(h)) specs.push({ key: `${v}-${h}`, edges: [v, h] });
    }
  }
  return specs;
}

/**
 * Single-element resizing: wraps content in a box whose edges (and corners) can be dragged or
 * keyboard-resized. Resizes **size only** — the box does not reposition itself, so dragging a
 * `left`/`top` edge grows the box away from that edge while its layout position stays put.
 *
 * Pointer and keyboard (Arrow keys 10px, Shift+Arrow 50px, Home/End to min/max) are built in.
 *
 * @example
 * ```tsx
 * <Resizable.Box defaultSize={{ width: 320, height: 200 }} minWidth={160} edges={["right", "bottom"]}>
 *   …
 * </Resizable.Box>
 * ```
 */
const ResizableBox = createComponent<ResizableBoxProps, HTMLDivElement>({
  displayName: "Resizable.Box",
  __kui: { role: "layout", skeleton: "rect" },
  render: (
    {
      edges = DEFAULT_EDGES,
      size,
      defaultSize,
      onResize,
      onResizeCommit,
      minWidth = 0,
      maxWidth = Infinity,
      minHeight = 0,
      maxHeight = Infinity,
      disabled = false,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const elRef = React.useRef<HTMLDivElement>(null);

    const clampSize = React.useCallback(
      (s: ResizableBoxSize): ResizableBoxSize => ({
        width: clamp(s.width, minWidth, maxWidth),
        height: clamp(s.height, minHeight, maxHeight),
      }),
      [minWidth, maxWidth, minHeight, maxHeight],
    );

    const [current, setCurrent] = useControllableState<ResizableBoxSize | undefined>({
      value: size,
      defaultValue: defaultSize ? clampSize(defaultSize) : undefined,
      onChange: (next) => next && onResize?.(next),
    });

    const latestRef = React.useRef(current);
    latestRef.current = current;
    const [resizingKey, setResizingKey] = React.useState<string | null>(null);
    const drag = React.useRef<{ x: number; y: number; start: ResizableBoxSize } | null>(null);
    const keyDirty = React.useRef(false);

    const measure = (): ResizableBoxSize => {
      if (latestRef.current) return latestRef.current;
      const rect = elRef.current?.getBoundingClientRect();
      return { width: rect?.width ?? 0, height: rect?.height ?? 0 };
    };

    const apply = (next: ResizableBoxSize) => {
      const c = clampSize(next);
      const prev = latestRef.current;
      if (prev && prev.width === c.width && prev.height === c.height) return;
      latestRef.current = c;
      setCurrent(c);
    };

    const growth = (edgesOf: ResizableBoxEdge[], dx: number, dy: number) => ({
      dw: edgesOf.includes("right") ? dx : edgesOf.includes("left") ? -dx : 0,
      dh: edgesOf.includes("bottom") ? dy : edgesOf.includes("top") ? -dy : 0,
    });

    const renderHandle = (spec: HandleSpec) => {
      const isCorner = spec.edges.length === 2;
      const edge = spec.edges[0];
      const vertical = edge === "left" || edge === "right";
      const resizing = resizingKey === spec.key;

      const finish = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!drag.current) return;
        drag.current = null;
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        setResizingKey(null);
        if (latestRef.current) onResizeCommit?.(latestRef.current);
      };

      const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled || isCorner) return;
        const amount = e.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
        const growKey = { right: "ArrowRight", left: "ArrowLeft", bottom: "ArrowDown", top: "ArrowUp" }[edge];
        const shrinkKey = { right: "ArrowLeft", left: "ArrowRight", bottom: "ArrowUp", top: "ArrowDown" }[edge];
        const cur = measure();
        let next: ResizableBoxSize;
        if (e.key === growKey) next = vertical ? { ...cur, width: cur.width + amount } : { ...cur, height: cur.height + amount };
        else if (e.key === shrinkKey) next = vertical ? { ...cur, width: cur.width - amount } : { ...cur, height: cur.height - amount };
        else if (e.key === "Home") next = vertical ? { ...cur, width: minWidth } : { ...cur, height: minHeight };
        else if (e.key === "End" && Number.isFinite(vertical ? maxWidth : maxHeight)) {
          next = vertical ? { ...cur, width: maxWidth } : { ...cur, height: maxHeight };
        } else return;
        e.preventDefault();
        keyDirty.current = true;
        apply(next);
      };

      const cur = latestRef.current;
      return (
        <div
          key={spec.key}
          role={isCorner ? undefined : "separator"}
          aria-hidden={isCorner ? true : undefined}
          aria-label={isCorner ? undefined : `Resize ${edge}`}
          aria-orientation={isCorner ? undefined : vertical ? "vertical" : "horizontal"}
          aria-valuenow={isCorner || !cur ? undefined : Math.round(vertical ? cur.width : cur.height)}
          aria-valuemin={isCorner ? undefined : vertical ? minWidth : minHeight}
          aria-valuemax={isCorner || !Number.isFinite(vertical ? maxWidth : maxHeight) ? undefined : vertical ? maxWidth : maxHeight}
          aria-disabled={disabled && !isCorner ? true : undefined}
          tabIndex={disabled || isCorner ? -1 : 0}
          data-resizable-box-handle={spec.key}
          data-resizing={resizing ? "true" : undefined}
          data-disabled={disabled ? "true" : undefined}
          className={resolveRecipe(theme.recipes.ResizableBoxHandle, { edge: spec.key })}
          style={{ touchAction: "none" }}
          onPointerDown={(e) => {
            if (disabled || e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.focus();
            e.currentTarget.setPointerCapture?.(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, start: measure() };
            setResizingKey(spec.key);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const { dw, dh } = growth(spec.edges, e.clientX - d.x, e.clientY - d.y);
            apply({ width: d.start.width + dw, height: d.start.height + dh });
          }}
          onPointerUp={finish}
          onPointerCancel={finish}
          onKeyDown={onKeyDown}
          onKeyUp={() => {
            if (!keyDirty.current) return;
            keyDirty.current = false;
            if (latestRef.current) onResizeCommit?.(latestRef.current);
          }}
        />
      );
    };

    return (
      <div
        ref={composeRefs(ref, elRef)}
        data-resizing={resizingKey !== null ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        className={resolveRecipe(theme.recipes.ResizableBox, {}, className)}
        style={{ ...(current ? { width: current.width, height: current.height } : null), ...style }}
        {...rest}
      >
        {children}
        {buildHandles(edges).map(renderHandle)}
      </div>
    );
  },
});

export { ResizableBox };
