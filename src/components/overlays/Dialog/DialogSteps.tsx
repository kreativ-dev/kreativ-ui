"use client";

import { Children, createContext, isValidElement, useContext, useLayoutEffect } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useDialogContext } from "./Dialog.context";
import type { DialogStepsState } from "./Dialog.context";

const StepIndexContext = createContext<number | null>(null);

export type DialogStepProps = HTMLAttributes<HTMLDivElement>;

/**
 * One step of a `Dialog.Steps`. Its index is its position among the Steps' children.
 *
 * Inactive steps stay mounted and are hidden with the `hidden` attribute, so form state and scroll
 * position survive navigating back and forth. Exposes `data-state` (`active`/`inactive`) and
 * `data-step-index`.
 */
export const DialogStep = createComponent<DialogStepProps, HTMLDivElement>({
  displayName: "Dialog.Step",
  __kui: { role: "display", groupSlot: "Dialog" },
  render: (props, ref) => {
    const index = useContext(StepIndexContext);
    const { steps } = useDialogContext("Dialog.Step");
    if (index === null) throw new Error("<Dialog.Step> must be a direct child of <Dialog.Steps>.");
    const active = steps.step === index;
    return (
      <div
        role="group"
        {...props}
        ref={ref}
        hidden={!active}
        data-part="step"
        data-state={active ? "active" : "inactive"}
        data-step-index={index}
      />
    );
  },
});

export interface DialogStepsProps extends HTMLAttributes<HTMLDivElement> {
  /** `Dialog.Step` elements. Each must be a direct child (not wrapped in a fragment or component). */
  children?: ReactNode;
}

/**
 * Container for a dialog's steps. Counts its `Dialog.Step` children and reports that to the
 * dialog, so `Dialog.StepIndicator`, `Dialog.Back` and `Dialog.Next` know how many steps exist.
 *
 * The current step is controlled on `Dialog.Root` with `step` / `defaultStep` / `onStepChange`.
 *
 * @example
 * ```tsx
 * <Dialog.Steps>
 *   <Dialog.Step>Account</Dialog.Step>
 *   <Dialog.Step>Profile</Dialog.Step>
 * </Dialog.Steps>
 * ```
 */
export const DialogSteps = createComponent<DialogStepsProps, HTMLDivElement>({
  displayName: "Dialog.Steps",
  __kui: { role: "layout", groupSlot: "Dialog" },
  render: ({ children, ...props }, ref) => {
    const { steps } = useDialogContext("Dialog.Steps");
    const { registerCount } = steps;

    // Synchronous walk during render, same approach as Timeline: type identity by reference.
    const stepChildren = Children.toArray(children).filter(
      (child) => isValidElement(child) && child.type === DialogStep,
    );
    const count = stepChildren.length;

    useLayoutEffect(() => {
      registerCount(count);
      return () => registerCount(0);
    }, [count, registerCount]);

    return (
      <div {...props} ref={ref} data-part="steps">
        {stepChildren.map((child, index) => (
          <StepIndexContext.Provider key={(child as { key?: string }).key ?? index} value={index}>
            {child}
          </StepIndexContext.Provider>
        ))}
      </div>
    );
  },
});

/**
 * Read and drive the dialog's step state from anywhere inside `Dialog.Root`: custom navigation,
 * a submit button that only shows on the last step, and so on.
 *
 * @example
 * ```tsx
 * const { isLast } = useDialogSteps();
 * return isLast ? <Button type="submit">Finish</Button> : <Dialog.Next />;
 * ```
 */
export function useDialogSteps(): DialogStepsState {
  return useDialogContext("useDialogSteps").steps;
}
