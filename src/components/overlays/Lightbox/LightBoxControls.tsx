"use client";

import { useMemo } from "react";
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  MouseEvent,
  ReactNode,
} from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useLightBox } from "./LightBox.context";
import { useTheme } from "@/hooks";
import { X } from "lucide-react";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

/** What {@link useLightBoxControls} returns. */
export interface LightBoxControlsApi {
  /** Show the previous item. No-op on the first item. */
  previous: () => void;
  /** Show the next item. No-op on the last item. */
  next: () => void;
  /** Show the item at `index` (clamped to the valid range). */
  goTo: (index: number) => void;
  /** Close the LightBox. */
  close: () => void;
  /** `false` on the first item. */
  canPrevious: boolean;
  /** `false` on the last item. */
  canNext: boolean;
}

/**
 * The only way to change which item is showing, and to close the LightBox. `Previous`, `Next`,
 * `Close`, `ThumbnailStrip` and the keyboard shortcuts all go through it; use it for your own
 * navigation UI too.
 *
 * @example
 * ```tsx
 * const { goTo, canNext } = useLightBoxControls();
 * ```
 */
export function useLightBoxControls(): LightBoxControlsApi {
  const { items, activeIndex, setActiveIndex, setOpen } = useLightBox(
    "useLightBoxControls",
  );
  const last = items.length - 1;
  return useMemo(
    () => ({
      previous: () => activeIndex > 0 && setActiveIndex(activeIndex - 1),
      next: () => activeIndex < last && setActiveIndex(activeIndex + 1),
      goTo: (index: number) => setActiveIndex(index),
      close: () => setOpen(false),
      canPrevious: activeIndex > 0,
      canNext: activeIndex < last,
    }),
    [activeIndex, last, setActiveIndex, setOpen],
  );
}

export type LightBoxControlsProps = HTMLAttributes<HTMLDivElement>;

/**
 * Groups the navigation buttons (`LightBox.Previous`, `LightBox.Next`, `LightBox.Close`).
 * Renders a plain `<div role="group">`; lay it out with `className` or the theme.
 */
export const LightBoxControls = createComponent<
  LightBoxControlsProps,
  HTMLDivElement
>({
  displayName: "LightBox.Controls",
  __kui: { role: "layout", groupSlot: "LightBox" },
  render: (props, ref) => {
    useLightBox("LightBox.Controls");
    return (
      <div
        role="group"
        aria-label="Image controls"
        {...props}
        ref={ref}
        data-part="controls"
      />
    );
  },
});

interface NavButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}

/** Props for `LightBox.Previous`. */
export type LightBoxPreviousProps = NavButtonProps;
/** Props for `LightBox.Next`. */
export type LightBoxNextProps = NavButtonProps;
/** Props for `LightBox.Close`. */
export type LightBoxCloseProps = NavButtonProps;

/**
 * Shows the previous item. Disabled on the first item. Call `event.preventDefault()` in your own
 * `onClick` to block the move. Renders a text arrow by default; pass `children` to replace it.
 */
export const LightBoxPrevious = createComponent<
  LightBoxPreviousProps,
  HTMLButtonElement
>({
  displayName: "LightBox.Previous",
  __kui: { role: "action", groupSlot: "LightBox" },
  render: ({ children = "‹", onClick, disabled, ...rest }, ref) => {
    const { previous, canPrevious } = useLightBoxControls();
    return (
      <button
        type="button"
        aria-label="Previous image"
        {...rest}
        ref={ref}
        disabled={disabled || !canPrevious}
        data-part="previous"
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) previous();
        }}
      >
        {children}
      </button>
    );
  },
});

/**
 * Shows the next item. Disabled on the last item. Call `event.preventDefault()` in your own
 * `onClick` to block the move. Renders a text arrow by default; pass `children` to replace it.
 */
export const LightBoxNext = createComponent<
  LightBoxNextProps,
  HTMLButtonElement
>({
  displayName: "LightBox.Next",
  __kui: { role: "action", groupSlot: "LightBox" },
  render: ({ children = "›", onClick, disabled, ...rest }, ref) => {
    const { next, canNext } = useLightBoxControls();
    return (
      <button
        type="button"
        aria-label="Next image"
        {...rest}
        ref={ref}
        disabled={disabled || !canNext}
        data-part="next"
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) next();
        }}
      >
        {children}
      </button>
    );
  },
});

/**
 * Closes the LightBox. Call `event.preventDefault()` in your own `onClick` to keep it open.
 * Renders a lucide "×" icon by default; pass `children` to replace it.
 */
export const LightBoxClose = createComponent<
  LightBoxCloseProps,
  HTMLButtonElement
>({
  displayName: "LightBox.Close",
  __kui: { role: "action", groupSlot: "LightBox" },
  render: ({ children = <X />, onClick, className, ...rest }, ref) => {
    const { close } = useLightBoxControls();
    const { theme } = useTheme();

    return (
      <button
        type="button"
        aria-label="Close"
        {...rest}
        ref={ref}
        className={resolveRecipe(theme.recipes.LightBoxClose, {}, className)}
        data-part="close"
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) close();
        }}
      >
        {children}
      </button>
    );
  },
});
