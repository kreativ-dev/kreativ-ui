"use client";

import { useEffect } from "react";
import type { HTMLAttributes } from "react";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import { useDialogContext } from "./Dialog.context";

export type DialogTitleProps = HTMLAttributes<HTMLHeadingElement>;

/**
 * The dialog's accessible name, rendered as an `<h2>`. While mounted, `Dialog.Content` points its
 * `aria-labelledby` at it. Its `id` is owned by the dialog; a custom `id` is ignored.
 */
export const DialogTitle = createComponent<DialogTitleProps, HTMLHeadingElement>({
  displayName: "Dialog.Title",
  __kui: { role: "display", groupSlot: "Dialog" },
  render: ({ className, ...props }, ref) => {
    const { theme } = useTheme();
    const { titleId, registerTitle } = useDialogContext("Dialog.Title");
    useEffect(() => registerTitle(), [registerTitle]);
    return <h2 {...props} className={cn(resolveRecipe(theme.recipes.DialogTitle), className)} ref={ref} id={titleId} data-part="title" />;
  },
});
