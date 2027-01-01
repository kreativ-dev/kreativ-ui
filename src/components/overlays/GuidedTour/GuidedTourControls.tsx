"use client";

import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  MouseEvent,
  ReactNode,
} from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useGuidedTour } from "./GuidedTour.context";
import { useGuidedTourRecipe } from "./GuidedTour.recipe";

export type GuidedTourControlsProps = HTMLAttributes<HTMLDivElement>;

/** Groups the tour's buttons. Renders a plain `<div role="group">`. */
export const GuidedTourControls = createComponent<
  GuidedTourControlsProps,
  HTMLDivElement
>({
  displayName: "GuidedTour.Controls",
  __kui: { role: "layout", groupSlot: "GuidedTour" },
  render: ({ className, children, ...props }, ref) => {
    useGuidedTour("GuidedTour.Controls");
    return (
      <div
        role="group"
        aria-label="Tour controls"
        {...props}
        className={useGuidedTourRecipe("GuidedTourControls", className)}
        ref={ref}
        data-part="controls"
      >
        {children}
      </div>
    );
  },
});

export interface GuidedTourButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}
export type GuidedTourPreviousProps = GuidedTourButtonProps;
export type GuidedTourNextProps = GuidedTourButtonProps;
export type GuidedTourCloseProps = GuidedTourButtonProps;

/**
 * Goes to the previous step. Disabled on the first step and while the next target is being found.
 * Call `event.preventDefault()` in your own `onClick` to block the move.
 * @default children "Back"
 */
export const GuidedTourPrevious = createComponent<
  GuidedTourPreviousProps,
  HTMLButtonElement
>({
  displayName: "GuidedTour.Previous",
  __kui: { role: "action", groupSlot: "GuidedTour" },
  render: (
    { children = "Back", className, onClick, disabled, ...rest },
    ref,
  ) => {
    const { previous, status, isFirst } = useGuidedTour("GuidedTour.Previous");
    return (
      <button
        type="button"
        {...rest}
        ref={ref}
        disabled={disabled || status !== "running" || isFirst}
        data-part="previous"
        className={useGuidedTourRecipe("GuidedTourPrevious", className)}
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
 * Goes to the next step; on the last step it completes the tour. Disabled while the next target
 * is being found. Call `event.preventDefault()` in your own `onClick` to block the move, for
 * example until a form step is valid.
 * @default children "Next" (and "Done" on the last step)
 */
export const GuidedTourNext = createComponent<
  GuidedTourNextProps,
  HTMLButtonElement
>({
  displayName: "GuidedTour.Next",
  __kui: { role: "action", groupSlot: "GuidedTour" },
  render: ({ className, children, onClick, disabled, ...rest }, ref) => {
    const { next, status, isLast } = useGuidedTour("GuidedTour.Next");
    return (
      <button
        type="button"
        {...rest}
        ref={ref}
        disabled={disabled || status !== "running"}
        data-part="next"
        className={useGuidedTourRecipe("GuidedTourNext", className)}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) next();
        }}
      >
        {children ?? (isLast ? "Done" : "Next")}
      </button>
    );
  },
});

/**
 * Ends the tour early (status becomes `"dismissed"`). Call `event.preventDefault()` in your own
 * `onClick` to keep it running.
 * @default children "Skip"
 */
export const GuidedTourClose = createComponent<
  GuidedTourCloseProps,
  HTMLButtonElement
>({
  displayName: "GuidedTour.Close",
  __kui: { role: "action", groupSlot: "GuidedTour" },
  render: ({ className, children = "Skip", onClick, ...rest }, ref) => {
    const { dismiss } = useGuidedTour("GuidedTour.Close");
    return (
      <button
        type="button"
        {...rest}
        ref={ref}
        data-part="close"
        className={useGuidedTourRecipe("GuidedTourClose", className)}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) dismiss();
        }}
      >
        {children}
      </button>
    );
  },
});
