"use client";

import { createContext, useContext, useMemo } from "react";

/**
 * The stacking layers an overlay can render into, lowest to highest.
 *
 * - `"modal"` — dialogs and drawers.
 * - `"popover"` — popovers, menus, tooltips, select lists. Above `"modal"`, so a menu opened from
 *   inside a dialog is not hidden behind it.
 * - `"toast"` — notifications. Above everything.
 */
export type OverlayLayerName = "modal" | "popover" | "toast";

/** Layer names in stacking order, lowest first. */
export const OVERLAY_LAYERS: readonly OverlayLayerName[] = [
  "modal",
  "popover",
  "toast",
];

/**
 * `z-index` of each layer. Each layer is its own stacking context, so nothing inside one layer can
 * leak above or below another, whatever z-index its own content uses.
 */
export const OVERLAY_Z_INDEX: Readonly<Record<OverlayLayerName, number>> = {
  modal: 1000,
  popover: 1100,
  toast: 1200,
};

/**
 * The element overlays render into: the themed wrapper that `KreativUIProvider` renders.
 * `null` when there is no provider, and for the provider's very first render (before its wrapper
 * element exists).
 *
 * Rendering overlays inside this element, rather than `document.body`, is what lets them inherit
 * the theme's CSS variables.
 */
export const OverlayRootContext = createContext<HTMLElement | null>(null);

const layerCache = new WeakMap<
  HTMLElement,
  Partial<Record<OverlayLayerName, HTMLElement>>
>();

/**
 * Get the element for one layer inside an overlay root, creating it on first use. Calling it again
 * with the same root and layer returns the same element, so it is safe to call during render.
 *
 * Layers are plain, empty, zero-size elements (each an isolated stacking context) appended to the
 * root, unless the root already contains one (rendered by `OverlayRoot`), which is reused. Portalled content positions itself (`position: fixed` / `absolute`) inside them.
 */
export function getOverlayLayer(
  root: HTMLElement,
  name: OverlayLayerName,
): HTMLElement {
  let layers = layerCache.get(root);
  if (!layers) {
    layers = {};
    layerCache.set(root, layers);
  }
  const existing = layers[name];
  // Re-create if something detached it (for example the root's contents were replaced).
  if (existing && existing.parentNode === root) return existing;

  // A layer already rendered into the root (by `OverlayRoot`) is reused, never duplicated.
  const declared = Array.from(root.children).find(
    (c) => c.getAttribute("data-kui-overlay-layer") === name,
  );
  if (declared instanceof HTMLElement) {
    layers[name] = declared;
    return declared;
  }

  const el = root.ownerDocument.createElement("div");
  el.setAttribute("data-kui-overlay-layer", name);
  el.style.position = "relative";
  el.style.zIndex = String(OVERLAY_Z_INDEX[name]);
  el.style.isolation = "isolate";
  root.appendChild(el);
  layers[name] = el;
  return el;
}

/** The overlay root element, or `null` (no provider, or the provider has not mounted yet). */
export function useOverlayRoot(): HTMLElement | null {
  return useContext(OverlayRootContext);
}

/**
 * The DOM element of an overlay layer, for portalling manually (for example into a third-party
 * library's `container` option). Prefer `OverlayPortal` for ordinary use.
 *
 * Returns `null` when there is no overlay root yet.
 *
 * @param layer Which layer. @default "popover"
 */
export function useOverlayContainer(
  layer: OverlayLayerName = "popover",
): HTMLElement | null {
  const root = useContext(OverlayRootContext);
  return useMemo(
    () => (root ? getOverlayLayer(root, layer) : null),
    [root, layer],
  );
}
