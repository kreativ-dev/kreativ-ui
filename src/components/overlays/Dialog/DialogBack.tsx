"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useDialogContext } from "./Dialog.context";
import { composeOntoChild } from "./Dialog.asChild";

export interface DialogBackProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render your own element instead of a `<button>`. @default false */
  asChild?: boolean;
  /** Button content. @default "Back" */
  children?: ReactNode;
}

/**
 * Goes to the previous step. Disabled on the first step. Call `event.preventDefault()` in your
 * own `onClick` to block the move.
 */
export const DialogBack = createComponent<DialogBackProps, HTMLButtonElement>({
  displayName: "Dialog.Back",
  __kui: { role: "action", groupSlot: "Dialog" },
  render: ({ asChild = false, children = "Back", onClick, disabled, ...rest }, ref) => {
    const { steps } = useDialogContext("Dialog.Back");
    const isDisabled = disabled || steps.isFirst;
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) steps.back();
    };
    const injected = { ...rest, disabled: isDisabled, "data-part": "back", onClick: handleClick as never };

    if (asChild) return composeOntoChild(children, injected, [ref], "Dialog.Back");
    return (
      <button type="button" {...injected} ref={ref}>
        {children}
      </button>
    );
  },
});
