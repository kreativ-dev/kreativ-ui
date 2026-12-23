"use client";

import type { HTMLAttributes } from "react";
import { composeRefs, useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import { useDialogContext } from "./Dialog.context";

export type DialogOverlayProps = HTMLAttributes<HTMLDivElement>;

/**
 * The dimmed backdrop behind the dialog. Purely visual: it never closes the dialog itself.
 * A press on the backdrop is an outside press, which `Dialog.Content` turns into a dismissal
 * (topmost dialog only), so a click can never dismiss twice.
 *
 * Hidden from assistive tech. Styled by the `DialogOverlay` recipe (a suspended dialog's backdrop is clear, so stacked dialogs do not double-dim); adjust it through `className` or the theme; it exposes
 * `data-state` (`open`/`closed`), `data-suspended`, and `data-variant`.
 */
export const DialogOverlay = createComponent<
  DialogOverlayProps,
  HTMLDivElement
>({
  displayName: "Dialog.Overlay",
  __kui: { role: "overlay", groupSlot: "Dialog" },
  render: ({ className, ...props }, ref) => {
    const ctx = useDialogContext("Dialog.Overlay");
    const { theme } = useTheme();
    return (
      <div
        aria-hidden="true"
        {...props}
        className={cn(
          resolveRecipe(theme.recipes.DialogOverlay, {
            stack: ctx.isSuspended ? "suspended" : "top",
          }),
          className,
        )}
        ref={composeRefs<HTMLDivElement>(ref, ctx.overlayRef as never)}
        data-part="overlay"
        data-state={ctx.open ? "open" : "closed"}
        data-suspended={ctx.isSuspended ? "" : undefined}
        data-variant={ctx.variant}
      />
    );
  },
});
