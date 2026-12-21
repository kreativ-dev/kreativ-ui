"use client";

import { useEffect, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
} from "@floating-ui/react";
import { composeRefs } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { OverlayPortal } from "../overlay";
import { useGuidedTour } from "./GuidedTour.context";
import type { GuidedTourContextValue } from "./GuidedTour.context";
import {
  GuidedTourControls,
  GuidedTourPrevious,
  GuidedTourNext,
  GuidedTourClose,
} from "./GuidedTourControls";
import { GuidedTourTitle, GuidedTourDescription } from "./GuidedTourText";

export interface GuidedTourContentProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /**
   * What goes in the popover. Either elements, or a function that receives the tour state.
   * Leave it out for the default layout: title, description, then Previous / Next / Close.
   */
  children?: ReactNode | ((tour: GuidedTourContextValue) => ReactNode);
  /** Distance between the target and the popover, in px. @default 12 */
  offset?: number;
}

/**
 * The popover that explains the active step, anchored beside its target. It repositions as the
 * page scrolls and flips to stay on screen. Non-modal: the rest of the page is not hidden from
 * assistive tech, but the backdrop blocks it with the pointer.
 *
 * Moves focus into itself on each step, and is labelled "Step 2 of 5: Title". Renders nothing
 * unless a step is running, and above other overlays (including dialogs and menus).
 */
export const GuidedTourContent = createComponent<
  GuidedTourContentProps,
  HTMLDivElement
>({
  displayName: "GuidedTour.Content",
  __kui: { role: "overlay", groupSlot: "GuidedTour" },
  render: ({ children, offset: gap = 12, style, ...rest }, ref) => {
    const tour = useGuidedTour("GuidedTour.Content");
    const { status, activeTarget, activeStep, activeStepIndex, total } = tour;
    const visible =
      status === "running" && activeTarget !== null && activeStep !== null;

    const { refs, floatingStyles, placement } = useFloating({
      placement: activeStep?.placement ?? "bottom",
      open: visible,
      elements: { reference: activeTarget },
      middleware: [offset(gap), flip(), shift({ padding: 8 })],
      whileElementsMounted: autoUpdate,
    });

    const [node, setNode] = useState<HTMLDivElement | null>(null);
    const stepId = activeStep?.id;
    useEffect(() => {
      if (visible && node) node.focus({ preventScroll: true });
    }, [visible, node, stepId]);

    if (!visible || !activeStep) return null;

    const title =
      typeof activeStep.title === "string" ? `: ${activeStep.title}` : "";
    return (
      <OverlayPortal layer="toast">
        <div
          role="dialog"
          aria-label={`Step ${activeStepIndex + 1} of ${total}${title}`}
          tabIndex={-1}
          {...rest}
          ref={composeRefs<HTMLDivElement>(ref, refs.setFloating, setNode)}
          style={{ ...floatingStyles, ...style }}
          data-part="content"
          data-placement={placement}
        >
          {typeof children === "function" ? (
            children(tour)
          ) : children !== undefined ? (
            children
          ) : (
            <>
              <GuidedTourTitle />
              <GuidedTourDescription />
              <GuidedTourControls>
                <GuidedTourPrevious />
                <GuidedTourNext />
                <GuidedTourClose />
              </GuidedTourControls>
            </>
          )}
        </div>
      </OverlayPortal>
    );
  },
});
