"use client";

import { useEffect } from "react";
import type { HTMLAttributes } from "react";
import { useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import { useDialogContext } from "./Dialog.context";

export type DialogDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

/**
 * Supporting text for the dialog, rendered as a `<p>`. While mounted, `Dialog.Content` points its
 * `aria-describedby` at it. Its `id` is owned by the dialog; a custom `id` is ignored.
 */
export const DialogDescription = createComponent<
  DialogDescriptionProps,
  HTMLParagraphElement
>({
  displayName: "Dialog.Description",
  __kui: { role: "display", groupSlot: "Dialog" },
  render: ({ className, ...props }, ref) => {
    const { theme } = useTheme();
    const { descriptionId, registerDescription } =
      useDialogContext("Dialog.Description");
    useEffect(() => registerDescription(), [registerDescription]);
    return (
      <p
        {...props}
        className={cn(
          resolveRecipe(theme.recipes.DialogDescription),
          className,
        )}
        ref={ref}
        id={descriptionId}
        data-part="description"
      />
    );
  },
});
