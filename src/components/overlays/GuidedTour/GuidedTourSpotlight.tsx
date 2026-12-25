"use client";

import type { CSSProperties, HTMLAttributes } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { OverlayPortal } from "../overlay";
import { useGuidedTour } from "./GuidedTour.context";
import { buildHolePath, useTargetBox } from "./GuidedTour.utils";
import { useGuidedTourRecipe } from "./GuidedTour.recipe";

export interface GuidedTourSpotlightProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "color"
> {
  /** Backdrop tint, any CSS color. @default "#000" */
  color?: string;
  /** Strength of the tint, 0 to 1. @default 0.5 */
  opacity?: number;
  /** Blur applied to everything behind the backdrop, in px. `0` is no blur. @default 0 */
  blur?: number;
  /** Space between the target and the edge of the hole, in px. @default 8 */
  padding?: number;
  /** Corner radius of the hole, in px. @default 8 */
  radius?: number;
}

/**
 * Dims (and optionally blurs) the whole page except the active step's target, which shows
 * through a hole around it. The hole follows the target as the page scrolls or resizes.
 *
 * Clicks on the highlighted area are blocked, so the user cannot wander off mid-step. When the
 * active step uses `lift`, there is no hole and no blocker: the real element is raised above the
 * backdrop and stays interactive.
 *
 * Renders nothing unless a step is running. Exposes `data-hole="x,y,width,height"` (the padded
 * hole, in viewport pixels) and the CSS variables `--kui-tour-color`, `--kui-tour-opacity` and
 * `--kui-tour-blur`.
 */
export const GuidedTourSpotlight = createComponent<
  GuidedTourSpotlightProps,
  HTMLDivElement
>({
  displayName: "GuidedTour.Spotlight",
  __kui: { role: "display", groupSlot: "GuidedTour" },
  render: (
    {
      color = "#000",
      opacity = 0.5,
      blur = 0,
      padding = 8,
      radius = 8,
      style,
      className,
      ...rest
    },
    ref,
  ) => {
    const { status, activeTarget, activeStep } = useGuidedTour(
      "GuidedTour.Spotlight",
    );
    const visible = status === "running" && activeTarget !== null;
    const box = useTargetBox(visible ? activeTarget : null);

    const recipeClassName = useGuidedTourRecipe(
      "GuidedTourSpotlight",
      className,
    );

    if (!visible || !box) return null;

    const lifted = activeStep?.lift === true;
    const { rect } = box;
    const hole = {
      x: rect.x - padding,
      y: rect.y - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    };

    return (
      <OverlayPortal layer="popover">
        <div
          aria-hidden="true"
          {...rest}
          ref={ref}
          data-part="spotlight"
          data-lifted={lifted ? "" : undefined}
          data-hole={
            lifted
              ? undefined
              : `${hole.x},${hole.y},${hole.width},${hole.height}`
          }
          className={recipeClassName}
          style={
            {
              backdropFilter: blur > 0 ? `blur(${blur}px)` : undefined,
              clipPath: lifted
                ? undefined
                : `path(evenodd, "${buildHolePath(box, padding, radius)}")`,
              "--kui-tour-color": color,
              "--kui-tour-opacity": opacity,
              "--kui-tour-blur": `${blur}px`,
              ...style,
            } as CSSProperties
          }
        />

        {!lifted && (
          <div
            aria-hidden="true"
            data-part="spotlight-blocker"
            style={{
              position: "fixed",
              left: hole.x,
              top: hole.y,
              width: hole.width,
              height: hole.height,
            }}
          />
        )}
      </OverlayPortal>
    );
  },
});
