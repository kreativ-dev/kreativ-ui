"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { composeRefs } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { useDialogContext } from "./Dialog.context";
import { composeOntoChild } from "./Dialog.asChild";

export interface DialogTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Render your own element (a `Button`, a router `Link`, ...) instead of a `<button>`.
   * The trigger's props and behavior are merged onto that single child.
   * @default false
   */
  asChild?: boolean;
  children?: ReactNode;
}

/**
 * The control that opens (and, if clicked again, closes) its `Dialog.Root`.
 *
 * Sets `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` (while open), and remembers
 * itself so focus can return here when the dialog closes. Call `event.preventDefault()` in your own
 * `onClick` to stop it from toggling.
 *
 * @example
 * ```tsx
 * <Dialog.Trigger asChild><Button>Edit profile</Button></Dialog.Trigger>
 * ```
 */
export const DialogTrigger = createComponent<DialogTriggerProps, HTMLButtonElement>({
  displayName: "Dialog.Trigger",
  __kui: { role: "overlay", groupSlot: "Dialog" },
  render: ({ asChild = false, children, onClick, ...rest }, ref) => {
    const ctx = useDialogContext("Dialog.Trigger");
    const state = ctx.open ? "open" : "closed";

    const injected = {
      "aria-haspopup": "dialog" as const,
      "aria-expanded": ctx.open,
      "aria-controls": ctx.open ? ctx.contentId : undefined,
      "data-state": state,
      "data-part": "trigger",
    };
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) ctx.setOpen(!ctx.open);
    };

    if (asChild) {
      return composeOntoChild(children, { ...rest, ...injected, onClick: handleClick as never }, [ref, ctx.triggerRef], "Dialog.Trigger");
    }
    return (
      <button type="button" {...rest} {...injected} onClick={handleClick} ref={composeRefs<HTMLButtonElement>(ref, ctx.triggerRef as never)}>
        {children}
      </button>
    );
  },
});