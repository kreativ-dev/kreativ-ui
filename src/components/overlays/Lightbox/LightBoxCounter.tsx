"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useLightBox } from "./LightBox.context";

export interface LightBoxCounterProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * Replace the default "2 / 5" text. Receives the 1-based `index` and the `total`.
   */
  children?: (info: { index: number; total: number }) => ReactNode;
}

/**
 * Shows the position of the active item, such as "2 / 5". Changes are announced politely to
 * screen readers. Read-only: it never changes the active item.
 */
export const LightBoxCounter = createComponent<LightBoxCounterProps, HTMLSpanElement>({
  displayName: "LightBox.Counter",
  __kui: { role: "display", groupSlot: "LightBox" },
  render: ({ children, ...props }, ref) => {
    const { items, activeIndex } = useLightBox("LightBox.Counter");
    const info = { index: activeIndex + 1, total: items.length };
    return (
      <span aria-live="polite" {...props} ref={ref} data-part="counter">
        {children ? children(info) : `${info.index} / ${info.total}`}
      </span>
    );
  },
});
