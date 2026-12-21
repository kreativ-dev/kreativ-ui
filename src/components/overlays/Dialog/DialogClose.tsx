"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { composeRefs, useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import { useDialogContext } from "./Dialog.context";
import { composeOntoChild } from "./Dialog.asChild";

export interface DialogCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Render your own element instead of a `<button>`; the close behavior is merged onto that child.
   * @default false
   */
  asChild?: boolean;
  children?: ReactNode;
}

/**
 * Closes the dialog it is inside. Call `event.preventDefault()` in your own `onClick` to keep the
 * dialog open (for example, after a failed validation).
 *
 * @example
 * ```tsx
 * <Dialog.Close asChild><Button variant="ghost">Cancel</Button></Dialog.Close>
 * ```
 */
export const DialogClose = createComponent<DialogCloseProps, HTMLButtonElement>({
  displayName: "Dialog.Close",
  __kui: { role: "action", groupSlot: "Dialog" },
  render: ({ asChild = false, children, onClick, className, ...rest }, ref) => {
    const ctx = useDialogContext("Dialog.Close");
    const { theme } = useTheme();
    // With asChild the child keeps its own look: only a plain <button> gets the recipe.
    const recipeClass = asChild ? undefined : resolveRecipe(theme.recipes.DialogClose);
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) ctx.setOpen(false);
    };

    if (asChild) {
      return composeOntoChild(children, { ...rest, className, "data-part": "close", onClick: handleClick as never }, [ref], "Dialog.Close");
    }
    return (
      <button type="button" {...rest} className={cn(recipeClass, className)} data-part="close" onClick={handleClick} ref={composeRefs<HTMLButtonElement>(ref)}>
        {children}
      </button>
    );
  },
});
