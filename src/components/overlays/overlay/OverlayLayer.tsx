"use client";

import { OVERLAY_Z_INDEX } from "./overlay.context";
import type { OverlayLayerName } from "./overlay.context";

export interface OverlayLayerProps {
  /** Which layer this element is. */
  name: OverlayLayerName;
}

/**
 * One layer of an overlay root: an empty, zero-size element that is its own stacking context.
 * Portalled content positions itself (`position: fixed` / `absolute`) inside it.
 *
 * `getOverlayLayer` finds a layer by its `data-kui-overlay-layer` attribute before creating one, so
 * layers rendered here are reused rather than duplicated.
 *
 * @internal Rendered by `OverlayRoot`; you do not use this directly.
 */
export function OverlayLayer({ name }: OverlayLayerProps) {
  return (
    <div
      data-kui-overlay-layer={name}
      style={{
        position: "relative",
        zIndex: OVERLAY_Z_INDEX[name],
        isolation: "isolate",
      }}
    />
  );
}

OverlayLayer.displayName = "OverlayLayer";
