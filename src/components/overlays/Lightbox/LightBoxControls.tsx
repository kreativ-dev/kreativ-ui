"use client";

import { useMemo } from "react";
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  MouseEvent,
  ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useLightBox } from "./LightBox.context";
import { useLightBoxRecipe } from "./LightBox.recipe";
import { ElementPlacement } from "@/types/common";
import {
  LightBoxControlsContext,
  useLightBoxControlsPlacement,
} from "./LightBoxControls.context";

/** What {@link useLightBoxControls} returns. */
export interface LightBoxControlsApi {
  /** Show the previous item. No-op on the first item. */
  previous: () => void;
  /** Show the next item. No-op on the last item. */
  next: () => void;
  /** Show the item at `index`, clamped to the valid range. */
  goTo: (index: number) => void;
  /** Close the LightBox. */
  close: () => void;
  /** Whether a previous item exists. */
  canPrevious: boolean;
  /** Whether a next item exists. */
  canNext: boolean;
}

/**
 * Navigation and dismissal API for the active LightBox.
 *
 * All built-in navigation controls and keyboard shortcuts should use
 * the same underlying navigation operations.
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

  const lastIndex = items.length - 1;

  return useMemo(
    () => ({
      previous: () => {
        if (activeIndex > 0) {
          setActiveIndex(activeIndex - 1);
        }
      },

      next: () => {
        if (activeIndex < lastIndex) {
          setActiveIndex(activeIndex + 1);
        }
      },

      goTo: (index: number) => {
        if (lastIndex < 0 || !Number.isFinite(index)) return;

        setActiveIndex(Math.max(0, Math.min(Math.trunc(index), lastIndex)));
      },

      close: () => setOpen(false),

      canPrevious: activeIndex > 0,
      canNext: activeIndex < lastIndex,
    }),
    [activeIndex, lastIndex, setActiveIndex, setOpen],
  );
}

/** Invoke a consumer click handler before the component's default action. */
function handleAction(
  event: MouseEvent<HTMLButtonElement>,
  onClick: ButtonHTMLAttributes<HTMLButtonElement>["onClick"],
  action: () => void,
) {
  onClick?.(event);

  if (!event.defaultPrevented) {
    action();
  }
}

export interface LightBoxControlsProps extends HTMLAttributes<HTMLDivElement> {
  /** Controls whether the group participates in normal layout or overlays its container. */
  placement?: ElementPlacement;
}

/**
 * Groups LightBox navigation and dismissal controls.
 *
 * Renders a `<div role="group">`.
 */
export const LightBoxControls = createComponent<
  LightBoxControlsProps,
  HTMLDivElement
>({
  displayName: "LightBox.Controls",
  __kui: { role: "layout", groupSlot: "LightBox" },

  render: ({ className, placement = "overlay", ...rest }, ref) => {
    useLightBox("LightBox.Controls");

    return (
      <LightBoxControlsContext.Provider value={placement}>
        <div
          {...rest}
          ref={ref}
          role="group"
          aria-label="Image viewer controls"
          className={useLightBoxRecipe("LightBoxControls", className, {
            placement,
          })}
          data-part="controls"
          data-placement={placement}
        />
      </LightBoxControlsContext.Provider>
    );
  },
});

export interface LightBoxNavButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  placement?: ElementPlacement;
}

export type LightBoxPreviousProps = LightBoxNavButtonProps;
export type LightBoxNextProps = LightBoxNavButtonProps;
export type LightBoxCloseProps = LightBoxNavButtonProps;

/**
 * Shows the previous item.
 *
 * Disabled when already at the first item.
 * Call `event.preventDefault()` to prevent navigation.
 */
export const LightBoxPrevious = createComponent<
  LightBoxPreviousProps,
  HTMLButtonElement
>({
  displayName: "LightBox.Previous",
  __kui: { role: "action", groupSlot: "LightBox" },

  render: (
    {
      children = <ChevronLeft size={20} />,
      onClick,
      disabled,
      className,
      placement: placementProp,
      ...rest
    },
    ref,
  ) => {
    const { previous, canPrevious } = useLightBoxControls();
    const inheritedPlacement = useLightBoxControlsPlacement();

    const placement = placementProp ?? inheritedPlacement ?? "overlay";

    return (
      <button
        {...rest}
        ref={ref}
        type="button"
        aria-label="Previous image"
        disabled={disabled || !canPrevious}
        className={useLightBoxRecipe("LightBoxPrevious", className, {
          placement,
        })}
        data-part="previous"
        onClick={(event) => handleAction(event, onClick, previous)}
      >
        {children}
      </button>
    );
  },
});

/**
 * Shows the next item.
 *
 * Disabled when already at the last item.
 * Call `event.preventDefault()` to prevent navigation.
 */
export const LightBoxNext = createComponent<
  LightBoxNextProps,
  HTMLButtonElement
>({
  displayName: "LightBox.Next",
  __kui: { role: "action", groupSlot: "LightBox" },

  render: (
    {
      children = <ChevronRight size={20} />,
      onClick,
      disabled,
      className,
      placement: placementProp,
      ...rest
    },
    ref,
  ) => {
    const { next, canNext } = useLightBoxControls();
    const inheritedPlacement = useLightBoxControlsPlacement();

    const placement = placementProp ?? inheritedPlacement ?? "overlay";

    return (
      <button
        {...rest}
        ref={ref}
        type="button"
        aria-label="Next image"
        disabled={disabled || !canNext}
        className={useLightBoxRecipe("LightBoxNext", className, { placement })}
        data-part="next"
        onClick={(event) => handleAction(event, onClick, next)}
      >
        {children}
      </button>
    );
  },
});

/**
 * Closes the LightBox.
 *
 * Call `event.preventDefault()` to prevent dismissal.
 */
export const LightBoxClose = createComponent<
  LightBoxCloseProps,
  HTMLButtonElement
>({
  displayName: "LightBox.Close",
  __kui: { role: "action", groupSlot: "LightBox" },

  render: (
    {
      children = <X size={20} />,
      onClick,
      className,
      placement: placementProp,
      ...rest
    },
    ref,
  ) => {
    const { close } = useLightBoxControls();
    const inheritedPlacement = useLightBoxControlsPlacement();

    const placement = placementProp ?? inheritedPlacement ?? "overlay";

    return (
      <button
        {...rest}
        ref={ref}
        type="button"
        aria-label="Close"
        className={useLightBoxRecipe("LightBoxClose", className, { placement })}
        data-part="close"
        onClick={(event) => handleAction(event, onClick, close)}
      >
        {children}
      </button>
    );
  },
});
