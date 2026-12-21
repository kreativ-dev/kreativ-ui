"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

import { useOverlayContainer } from "./overlay.context";
import type { OverlayLayerName } from "./overlay.context";

export interface OverlayPortalProps {
  /** What to render in the overlay layer. */
  children?: ReactNode;

  /**
   * Which layer to render into. Use `"modal"` for dialogs and drawers, `"popover"` for popovers,
   * menus and tooltips, `"toast"` for notifications.
   * @default "popover"
   */
  layer?: OverlayLayerName;

  /**
   * Render into this element instead of the overlay root. Wins over everything else; pass `null`
   * to render nothing until your element exists.
   */
  container?: HTMLElement | null;
}

/**
 * Renders `children` into a layer of the overlay root (the wrapper `KreativUIProvider` renders),
 * outside the component's own DOM position, so it inherits the theme's CSS variables and stacks
 * correctly above the page.
 *
 * - Inside a provider: renders into that provider's `layer`. A dialog that is open on the very
 *   first render appears as soon as the provider's wrapper exists, in the same commit, and is not
 *   moved afterwards.
 * - Without a provider (standalone use, tests): after mounting, falls back to `document.body`.
 * - On the server: renders nothing.
 *
 * @example
 * ```tsx
 * <OverlayPortal layer="modal">
 *   <div role="dialog">...</div>
 * </OverlayPortal>
 * ```
 */
export function OverlayPortal({ children, layer = "popover", container }: OverlayPortalProps) {
  const layerEl = useOverlayContainer(layer);

  // False on the server and during the first client render. The body fallback waits for this so a
  // provider that is about to supply its root never has content rendered into body first and then
  // moved (which would remount it and lose focus and state).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const target = container !== undefined ? container : layerEl ?? (mounted ? document.body : null);

  return target ? createPortal(children, target) : null;
}

OverlayPortal.displayName = "OverlayPortal";