"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useDialogContext } from "./Dialog.context";
import { composeOntoChild } from "./Dialog.asChild";

export interface DialogNextProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render your own element instead of a `<button>`. @default false */
  asChild?: boolean;
  /** Button content. @default "Next" */
  children?: ReactNode;
}

/**
 * Goes to the next step. Disabled on the last step; use `useDialogSteps().isLast` to swap in your
 * own submit button there. Call `event.preventDefault()` in your own `onClick` to block the move,
 * for example while the current step is invalid.
 */
export const DialogNext = createComponent<DialogNextProps, HTMLButtonElement>({
  displayName: "Dialog.Next",
  __kui: { role: "action", groupSlot: "Dialog" },
  render: ({ asChild = false, children = "Next", onClick, disabled, ...rest }, ref) => {
    const { steps } = useDialogContext("Dialog.Next");
    const isDisabled = disabled || steps.isLast;
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) steps.next();
    };
    const injected = { ...rest, disabled: isDisabled, "data-part": "next", onClick: handleClick as never };

    if (asChild) return composeOntoChild(children, injected, [ref], "Dialog.Next");
    return (
      <button type="button" {...injected} ref={ref}>
        {children}
      </button>
    );
  },
});
