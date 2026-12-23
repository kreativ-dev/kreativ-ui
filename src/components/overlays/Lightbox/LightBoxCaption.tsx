"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";
import { useLightBoxRecipe } from "./LightBox.recipe";
import { useLightBox } from "./LightBox.context";
import type { LightBoxItem } from "./LightBox.context";

export interface LightBoxCaptionProps extends Omit<
  HTMLAttributes<HTMLParagraphElement>,
  "children"
> {
  /** Replace the default text. Receives the active item. */
  children?: (item: LightBoxItem) => ReactNode;
}

/**
 * Shows the active item's `caption`. Renders nothing when the item has none. Read-only.
 */
export const LightBoxCaption = createComponent<
  LightBoxCaptionProps,
  HTMLParagraphElement
>({
  displayName: "LightBox.Caption",
  __kui: { role: "display", groupSlot: "LightBox" },
  render: ({ children, className, ...props }, ref) => {
    const { items, activeIndex } = useLightBox("LightBox.Caption");
    const item = items[activeIndex];

    const content = item ? (children ? children(item) : item.caption) : null;

    if (!content) return null;

    return (
      <p
        {...props}
        ref={ref}
        className={useLightBoxRecipe("LightBoxCaption", className)}
        data-part="caption"
      >
        {content}
      </p>
    );
  },
});
