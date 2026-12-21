"use client";

import { useLayoutEffect, useState } from "react";
import { isDev } from "@/utils/env";

import type { GuidedTourTarget } from "./GuidedTour.context";

/**
 * Find the element a target points at right now, or `null`. Never throws: an invalid selector
 * resolves to `null` (and warns in development).
 */
export function resolveTarget(
  target: GuidedTourTarget | HTMLElement,
): HTMLElement | null {
  if (target instanceof HTMLElement) return target.isConnected ? target : null;
  if (typeof target === "string") {
    try {
      const el = document.querySelector<HTMLElement>(target);
      return el && el.isConnected ? el : null;
    } catch {
      if (isDev())
        console.warn(`[kreativ-ui/GuidedTour] Invalid selector "${target}".`);
      return null;
    }
  }
  const el = target.current;
  return el && el.isConnected ? el : null;
}

/** A rectangle in viewport coordinates. */
export interface ViewRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TargetBox {
  rect: ViewRect;
  viewportWidth: number;
  viewportHeight: number;
}

/**
 * Track an element's viewport rectangle: measured on mount, then again on window resize, any
 * scroll (capture phase, so scroll containers count) and element resize, at most once a frame.
 */
export function useTargetBox(element: HTMLElement | null): TargetBox | null {
  const [box, setBox] = useState<TargetBox | null>(null);

  useLayoutEffect(() => {
    if (!element) {
      setBox(null);
      return;
    }
    let frame = 0;
    const measure = () => {
      const r = element.getBoundingClientRect();
      const next: TargetBox = {
        rect: { x: r.left, y: r.top, width: r.width, height: r.height },
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      };
      setBox((prev) =>
        prev &&
        prev.viewportWidth === next.viewportWidth &&
        prev.viewportHeight === next.viewportHeight &&
        prev.rect.x === next.rect.x &&
        prev.rect.y === next.rect.y &&
        prev.rect.width === next.rect.width &&
        prev.rect.height === next.rect.height
          ? prev
          : next,
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    observer?.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      observer?.disconnect();
    };
  }, [element]);

  return box;
}

/**
 * SVG path for a full-viewport rectangle with a rounded hole, for use with `clip-path` and the
 * `evenodd` fill rule.
 */
export function buildHolePath(
  box: TargetBox,
  padding: number,
  radius: number,
): string {
  const { rect, viewportWidth: vw, viewportHeight: vh } = box;
  const x = rect.x - padding;
  const y = rect.y - padding;
  const w = rect.width + padding * 2;
  const h = rect.height + padding * 2;
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  return [
    `M0 0H${vw}V${vh}H0Z`,
    `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}`,
    `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}`,
    `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`,
  ].join("");
}
