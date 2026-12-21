"use client";

import type { HTMLAttributes } from "react";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import { useDialogContext } from "./Dialog.context";

export type DialogFooterProps = HTMLAttributes<HTMLDivElement>;

/**
 * Layout slot for the dialog's actions (`Dialog.Back`, `Dialog.Next`, `Dialog.Close`, your own
 * buttons). Renders a plain `<div>`: stacked on small screens, a right-aligned row from `sm` up
 * (`DialogFooter` recipe); adjust it with `className` or the theme.
 */
export const DialogFooter = createComponent<DialogFooterProps, HTMLDivElement>({
  displayName: "Dialog.Footer",
  __kui: { role: "layout", groupSlot: "Dialog" },
  render: ({ className, ...props }, ref) => {
    useDialogContext("Dialog.Footer");
    const { theme } = useTheme();
    return <div {...props} className={cn(resolveRecipe(theme.recipes.DialogFooter), className)} ref={ref} data-part="footer" />;
  },
});
