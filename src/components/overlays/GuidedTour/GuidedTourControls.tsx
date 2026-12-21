"use client";

import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  MouseEvent,
  ReactNode,
} from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useGuidedTour } from "./GuidedTour.context";

export type GuidedTourControlsProps = HTMLAttributes<HTMLDivElement>;

/** Groups the tour's buttons. Renders a plain `<div role="group">`. */
export const GuidedTourControls = createComponent<
  GuidedTourControlsProps,
  HTMLDivElement
>({
  displayName: "GuidedTour.Controls",
  __kui: { role: "layout", groupSlot: "GuidedTour" },
  render: (props, ref) => {
    useGuidedTour("GuidedTour.Controls");
    return (
      <div
        role="group"
        aria-label="Tour controls"
        {...props}
        ref={ref}
        data-part="controls"
      />
    );
  },
});

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}
export type GuidedTourPreviousProps = ButtonProps;
export type GuidedTourNextProps = ButtonProps;
export type GuidedTourCloseProps = ButtonProps;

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
  render: ({ children = "Back", onClick, disabled, ...rest }, ref) => {
    const { previous, status, isFirst } = useGuidedTour("GuidedTour.Previous");
    return (
      <button
        type="button"
        {...rest}
        ref={ref}
        disabled={disabled || status !== "running" || isFirst}
        data-part="previous"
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
  render: ({ children, onClick, disabled, ...rest }, ref) => {
    const { next, status, isLast } = useGuidedTour("GuidedTour.Next");
    return (
      <button
        type="button"
        {...rest}
        ref={ref}
        disabled={disabled || status !== "running"}
        data-part="next"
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
  render: ({ children = "Skip", onClick, ...rest }, ref) => {
    const { dismiss } = useGuidedTour("GuidedTour.Close");
    return (
      <button
        type="button"
        {...rest}
        ref={ref}
        data-part="close"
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
