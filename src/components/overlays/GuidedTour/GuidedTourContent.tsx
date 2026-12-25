"use client";

import { useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import {
  autoUpdate,
  arrow,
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
  ArrowSide,
  GuidedTourContentContext,
} from "./GuidedTour.Content.context";
import {
  GuidedTourControls,
  GuidedTourPrevious,
  GuidedTourNext,
  GuidedTourClose,
} from "./GuidedTourControls";
import { GuidedTourTitle, GuidedTourDescription } from "./GuidedTourText";
import { useGuidedTourRecipe } from "./GuidedTour.recipe";
import { GuidedTourArrow } from "./GuidedTourArrow";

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
  showArrow?: boolean;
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
  render: (
    { className, children, offset: gap = 12, style, showArrow, ...rest },
    ref,
  ) => {
    const tour = useGuidedTour("GuidedTour.Content");
    const { status, activeTarget, activeStep, activeStepIndex, total } = tour;
    const visible =
      status === "running" && activeTarget !== null && activeStep !== null;

    const arrowRef = useRef<HTMLDivElement | null>(null);
    const { refs, floatingStyles, placement, middlewareData } = useFloating({
      placement: activeStep?.placement ?? "bottom",
      open: visible,
      strategy: "fixed",
      elements: { reference: activeTarget },
      middleware: [
        offset(gap),
        flip(),
        shift({ padding: 8 }),
        arrow({ element: arrowRef }),
      ],
      whileElementsMounted: autoUpdate,
    });

    useEffect(() => {
      if (visible && activeTarget) {
        console.log("reference rect", activeTarget.getBoundingClientRect());
        console.log("floatingStyles", floatingStyles);
        console.log("overlay root position check", {
          overlayRoot: document.querySelector(
            '[data-kui-overlay-layer="toast"]',
          ),
          overlayRootRect: document
            .querySelector('[data-kui-overlay-layer="toast"]')
            ?.getBoundingClientRect(),
        });
      }
    }, [visible, activeTarget, floatingStyles]);

    const side = placement.split("-")[0] as "top" | "right" | "bottom" | "left";

    const staticSide = {
      top: "bottom",
      right: "left",
      bottom: "top",
      left: "right",
    }[side];

    const arrowData = middlewareData.arrow;

    const arrowStyle = {
      left: arrowData?.x != null ? `${arrowData.x}px` : undefined,
      top: arrowData?.y != null ? `${arrowData.y}px` : undefined,
      [staticSide]: "-4px",
    } as React.CSSProperties;

    const [node, setNode] = useState<HTMLDivElement | null>(null);
    const stepId = activeStep?.id;
    useEffect(() => {
      if (visible && node) node.focus({ preventScroll: true });
    }, [visible, node, stepId]);

    const recipeClassName = useGuidedTourRecipe("GuidedTourContent", className);

    if (!visible || !activeStep) return null;
    console.log("GuidedTour.Content rendering", { children, activeStep });

    const title =
      typeof activeStep.title === "string" ? `: ${activeStep.title}` : "";
    const contentStyle = {
      ...style,
      "--kui-tour-arrow-x": `${arrowData?.x ?? 0}px`,
      "--kui-tour-arrow-y": `${arrowData?.y ?? 0}px`,
    } as React.CSSProperties;
    return (
      <GuidedTourContentContext.Provider
        value={{
          arrowRef,
          arrowStyle,
          arrowSide: staticSide as ArrowSide,
          hideArrow: !arrowData,
        }}
      >
        <OverlayPortal layer="toast">
          <div
            ref={composeRefs<HTMLDivElement>(ref, refs.setFloating)}
            style={floatingStyles}
            className="relative isolate"
          >
            {showArrow && <GuidedTourArrow />}

            <div
              role="dialog"
              aria-label={`Step ${activeStepIndex + 1} of ${total}${title}`}
              tabIndex={-1}
              ref={setNode}
              style={contentStyle}
              data-arrow-side={showArrow ? staticSide : undefined}
              {...rest}
              className={recipeClassName}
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
          </div>
        </OverlayPortal>
      </GuidedTourContentContext.Provider>
    );
  },
});
