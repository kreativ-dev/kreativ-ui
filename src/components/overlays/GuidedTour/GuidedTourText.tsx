"use client";

import type { HTMLAttributes } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useGuidedTour } from "./GuidedTour.context";
import { useGuidedTourRecipe } from "./GuidedTour.recipe";

export type GuidedTourTitleProps = Omit<
  HTMLAttributes<HTMLHeadingElement>,
  "children"
>;
export type GuidedTourDescriptionProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
>;

/**
 * The active step's `title`, as an `<h2>`. Renders nothing when the step has no title.
 */
export const GuidedTourTitle = createComponent<
  GuidedTourTitleProps,
  HTMLHeadingElement
>({
  displayName: "GuidedTour.Title",
  __kui: { role: "display", groupSlot: "GuidedTour" },
  render: ({ className, ...props }, ref) => {
    const { activeStep } = useGuidedTour("GuidedTour.Title");
    if (!activeStep?.title) return null;
    return (
      <h2
        {...props}
        ref={ref}
        data-part="title"
        className="w-2xl"
        // className={useGuidedTourRecipe("GuidedTourTitle", className)}
      >
        {activeStep.title}
      </h2>
    );
  },
});

/**
 * The active step's `content`, in a `<div>`. Renders nothing when the step has no content.
 */
export const GuidedTourDescription = createComponent<
  GuidedTourDescriptionProps,
  HTMLDivElement
>({
  displayName: "GuidedTour.Description",
  __kui: { role: "display", groupSlot: "GuidedTour" },
  render: ({ className, ...props }, ref) => {
    const { activeStep } = useGuidedTour("GuidedTour.Description");
    if (!activeStep?.content) return null;
    return (
      <div
        {...props}
        ref={ref}
        data-part="description"
        className={useGuidedTourRecipe("GuidedTourDescription", className)}
      >
        {activeStep.content}
      </div>
    );
  },
});
