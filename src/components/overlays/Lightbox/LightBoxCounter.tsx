"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useLightBox } from "./LightBox.context";
import { useLightBoxRecipe } from "./LightBox.recipe";
import { ElementPlacement } from "@/types";
import { useLightBoxControlsPlacement } from "./LightBoxControls.context";

export interface LightBoxCounterProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children"
> {
  /**
   * Controls whether the counter participates in normal layout
   * or overlays its containing element.
   * @default "overlay"
   */
  placement?: ElementPlacement;

  /**
   * Replace the default text.
   * Receives the 1-based index and total.
   */
  children?: (info: { index: number; total: number }) => ReactNode;
}

/**
 * Shows the position of the active item, such as "2 / 5". Changes are announced politely to
 * screen readers. Read-only: it never changes the active item.
 */
export const LightBoxCounter = createComponent<
  LightBoxCounterProps,
  HTMLSpanElement
>({
  displayName: "LightBox.Counter",
  __kui: { role: "display", groupSlot: "LightBox" },

  render: (
    { children, className, placement: placementProp, ...props },
    ref,
  ) => {
    const { items, activeIndex } = useLightBox("LightBox.Counter");
    const inheritedPlacement = useLightBoxControlsPlacement();

    const placement = placementProp ?? inheritedPlacement ?? "overlay";

    const info = {
      index: activeIndex + 1,
      total: items.length,
    };

    return (
      <span
        {...props}
        ref={ref}
        aria-live="polite"
        className={useLightBoxRecipe("LightBoxCounter", className, {
          placement,
        })}
        data-part="counter"
        data-placement={placement}
      >
        {children ? children(info) : `${info.index} / ${info.total}`}
      </span>
    );
  },
});
