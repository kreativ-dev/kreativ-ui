"use client";

import { useEffect, useRef } from "react";

import { useDialogContext } from "../Dialog";
import { useLightBox } from "./LightBox.context";
import { useLightBoxControls } from "./LightBoxControls";

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Run `handler` for key presses that originate inside the fullscreen dialog content, while the
 * LightBox is open and topmost. Ignores presses already handled elsewhere, IME composition, and
 * presses inside text fields.
 *
 * Listens on `document` and filters by `contentRef`, so it works however late the content mounts.
 */
function useContentKeydown(handler: (event: KeyboardEvent) => void) {
  const { contentRef, open, isTopmost } = useLightBox("LightBox keyboard shortcuts");
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  const enabled = open && isTopmost;

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const content = contentRef.current;
      if (!content || !(event.target instanceof Node) || !content.contains(event.target)) return;
      if (event.defaultPrevented || event.isComposing || isEditable(event.target)) return;
      handlerRef.current(event);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled, contentRef]);
}

/**
 * Keyboard navigation for a LightBox: ArrowLeft / ArrowRight for previous / next, Home / End for
 * first / last. Always active while the LightBox is open and topmost; `LightBox` calls it for you.
 *
 * Moves through {@link useLightBoxControls}, so it never changes the index any other way.
 */
export function useLightBoxNavigationKeyboard(): void {
  const { items } = useLightBox("useLightBoxNavigationKeyboard");
  const { previous, next, goTo } = useLightBoxControls();
  useDialogContext("useLightBoxNavigationKeyboard"); // must be inside a Dialog

  useContentKeydown((event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case "ArrowLeft":
        previous();
        break;
      case "ArrowRight":
        next();
        break;
      case "Home":
        goTo(0);
        break;
      case "End":
        goTo(items.length - 1);
        break;
      default:
        return;
    }
    event.preventDefault();
  });
}

/** Zoom actions `useLightBoxMediaKeyboard` triggers. */
export interface LightBoxMediaKeyboardHandlers {
  /** Zoom in one step. Bound to `+` and `=`. */
  zoomIn: () => void;
  /** Zoom out one step. Bound to `-`. */
  zoomOut: () => void;
  /** Back to the default zoom. Bound to `0`. */
  reset: () => void;
}

/**
 * Zoom shortcuts for the displayed media: `+` / `=` zoom in, `-` zoom out, `0` reset. Only active
 * while the component that calls it is rendered, so a LightBox without `LightBox.Media` has none.
 * Presses with Ctrl, Cmd or Alt are left to the browser (page zoom).
 */
export function useLightBoxMediaKeyboard(handlers: LightBoxMediaKeyboardHandlers): void {
  useContentKeydown((event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "+" || event.key === "=") handlers.zoomIn();
    else if (event.key === "-" || event.key === "_") handlers.zoomOut();
    else if (event.key === "0") handlers.reset();
    else return;
    event.preventDefault();
  });
}
