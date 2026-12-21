"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { OverlayRootContext, OVERLAY_LAYERS } from "./overlay.context";
import { OverlayLayer } from "./OverlayLayer";

export interface OverlayRootProps {
  /** Your app, or the part of it whose overlays should render in this root. */
  children?: ReactNode;
}

/**
 * A self-contained overlay root: renders your `children`, then one container holding a stacking
 * layer each for modals, popovers and toasts, and provides that container to `OverlayPortal`.
 *
 * `KreativUIProvider` already makes its own wrapper element the overlay root, so you normally do
 * not need this. Use it to scope overlays to one region (it overrides the provider's root for its
 * descendants), or wherever there is no provider.
 *
 * It renders no wrapper around `children`. Place it inside the element that carries your theme's
 * CSS variables, so portalled content inherits them.
 *
 * @example
 * ```tsx
 * <OverlayRoot>
 *   <Dialog.Root>...</Dialog.Root>
 * </OverlayRoot>
 * ```
 */
export function OverlayRoot({ children }: OverlayRootProps) {
  // State (set from a ref callback), so portals re-render once the container exists.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <OverlayRootContext.Provider value={container}>
      {children}
      <div ref={setContainer} data-kui-overlay-root="">
        {OVERLAY_LAYERS.map((name) => (
          <OverlayLayer key={name} name={name} />
        ))}
      </div>
    </OverlayRootContext.Provider>
  );
}

OverlayRoot.displayName = "OverlayRoot";
