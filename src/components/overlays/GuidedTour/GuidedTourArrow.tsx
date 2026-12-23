"use client";

import type { HTMLAttributes } from "react";
import { composeRefs } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useGuidedTourContent } from "./GuidedTour.Content.context";
import { useGuidedTourRecipe } from "./GuidedTour.recipe";

export type GuidedTourArrowProps = HTMLAttributes<HTMLDivElement>;

export const GuidedTourArrow = createComponent<
  GuidedTourArrowProps,
  Omit<HTMLDivElement, "children">
>({
  displayName: "GuidedTour.Arrow",
  __kui: { role: "display", groupSlot: "GuidedTour" },

  render: ({ className, style, ...rest }, ref) => {
    const { arrowRef, arrowStyle, hideArrow, arrowSide } =
      useGuidedTourContent();

    return (
      <div
        {...rest}
        ref={composeRefs<Omit<HTMLDivElement, "children">>(ref, arrowRef)}
        data-part="arrow"
        data-side={arrowSide}
        data-hide={hideArrow ? "" : undefined}
        className={useGuidedTourRecipe("GuidedTourArrow", className)}
        style={{ ...arrowStyle, ...style }}
        aria-hidden="true"
      ></div>
    );
  },
});
