"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import { useDialogContext } from "./Dialog.context";

export interface DialogStepIndicatorProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Replace the default dots with your own rendering. Receives the 0-based `step` and the `count`.
   * The wrapper (with its `progressbar` semantics) is kept.
   */
  children?: (info: { step: number; count: number }) => ReactNode;
}

/**
 * Progress through the dialog's steps. Place it yourself, anywhere inside `Dialog.Content`;
 * `Dialog.Steps` does not render it for you.
 *
 * By default renders one dot per step with `data-state` of `complete`, `active` or `upcoming`.
 * Announced to assistive tech as a progress bar ("Step 2 of 4").
 */
export const DialogStepIndicator = createComponent<DialogStepIndicatorProps, HTMLDivElement>({
  displayName: "Dialog.StepIndicator",
  __kui: { role: "display", groupSlot: "Dialog" },
  render: ({ children, className, ...props }, ref) => {
    const { steps } = useDialogContext("Dialog.StepIndicator");
    const { theme } = useTheme();
    const { step, count } = steps;
    return (
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={Math.max(count, 1)}
        aria-valuenow={step + 1}
        aria-valuetext={`Step ${step + 1} of ${count}`}
        {...props}
        className={cn(resolveRecipe(theme.recipes.DialogStepIndicator), className)}
        ref={ref}
        data-part="step-indicator"
      >
        {children
          ? children({ step, count })
          : Array.from({ length: count }, (_, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={resolveRecipe(theme.recipes.DialogStepDot, { state: i < step ? "complete" : i === step ? "active" : "upcoming" })}
                data-part="step-dot"
                data-state={i < step ? "complete" : i === step ? "active" : "upcoming"}
              />
            ))}
      </div>
    );
  },
});
