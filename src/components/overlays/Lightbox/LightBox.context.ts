"use client";

import { createContext, useContext } from "react";
import type { RefObject } from "react";

/**
 * One piece of media in a LightBox.
 */
export interface LightBoxItem {
  /** URL of the full-size media. */
  src: string;
  /** Accessible description of the media. Required for images. */
  alt: string;
  /** Text shown by `LightBox.Caption` while this item is active. */
  caption?: string;
  /** Smaller image for `LightBox.ThumbnailStrip`. Falls back to `src`. */
  thumbnail?: string;
  /**
   * Kind of media. Only `"image"` is supported today (and is the default); the field exists so
   * other kinds can be added later without changing this shape.
   * @default "image"
   */
  type?: "image" | (string & {});
}

/**
 * What every LightBox part reads from its owning `LightBox`.
 *
 * `items` and `activeIndex` are the only source-of-truth values. `LightBox.Media`,
 * `Counter`, `ThumbnailStrip` and `Caption` only read them; all navigation changes go through
 * {@link useLightBoxControls}.
 */
export interface LightBoxContextValue {
  /** The media collection. */
  items: readonly LightBoxItem[];
  /** Index of the displayed item, always within `0..items.length-1` (0 when empty). */
  activeIndex: number;
  /**
   * Show a different item. Clamped to the valid range. In controlled mode this only calls
   * `onActiveIndexChange`.
   * @internal Use `useLightBoxControls()` from your own parts.
   */
  setActiveIndex: (index: number) => void;
  /** Whether the LightBox is open. */
  open: boolean;
  /** Request an open/close change. @internal Use `useLightBoxControls().close()`. */
  setOpen: (open: boolean) => void;
  /**
   * The fullscreen dialog's content element. Both keyboard hooks listen for key presses that
   * originate inside it.
   */
  contentRef: RefObject<HTMLElement | null>;
  /** `true` while this LightBox is the topmost dialog. Keyboard shortcuts only act then. */
  isTopmost: boolean;
}

export const LightBoxContext = createContext<LightBoxContextValue | null>(null);

/**
 * Read the state of the nearest `LightBox`, for building custom parts.
 *
 * @param part Name of the calling part, used only in the error message.
 * @throws When called outside a `LightBox`.
 */
export function useLightBox(part = "LightBox part"): LightBoxContextValue {
  const ctx = useContext(LightBoxContext);
  if (!ctx) throw new Error(`<${part}> must be rendered inside <LightBox>.`);
  return ctx;
}
