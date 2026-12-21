"use client";

import type { HTMLAttributes, RefObject } from "react";
import { FloatingFocusManager, useDismiss, useFloating, useInteractions } from "@floating-ui/react";
import { composeRefs, useTheme } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { cn } from "@/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";

import { useOverlayContainer } from "../overlay/overlay.context";
import { useDialogContext } from "./Dialog.context";
import type { DialogSize } from "./Dialog.recipe";

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * What receives focus when the dialog opens: an index into the dialog's tabbable elements, or a
   * ref to a specific element. By default the first tabbable element (often a close button).
   * @default 0
   */
  initialFocus?: number | RefObject<HTMLElement | null>;

  /**
   * How wide the dialog is: the maximum width of a centered dialog, or the width of a left/right
   * drawer. Sheets (`top`, `bottom`) and `fullscreen` span the screen, so it has no effect there.
   * @default "md"
   */
  size?: DialogSize;
}

/**
 * The dialog panel. Must be rendered inside `Dialog.Portal`.
 *
 * - Traps focus while it is the topmost dialog, and returns focus to the trigger on close.
 * - Pressing outside the panel (including on `Dialog.Overlay`) requests a close. The trigger itself
 *   is excluded, so clicking it toggles once instead of closing and instantly reopening. So is
 *   anything in the popover and toast overlay layers (menus, guided tours, toasts), which sit above
 *   the dialog and handle their own presses.
 * - Escape is handled by `Dialog.Root`, not here.
 * - When another dialog opens above this one, this one stays mounted but is hidden from assistive
 *   tech and ignores pointer input until it is topmost again.
 *
 * Popovers, menus, tooltips and toasts rendered in their own overlay layers stay visible to
 * assistive tech while this dialog is open.
 *
 * Gets `role="dialog"`, `aria-modal`, and `aria-labelledby` / `aria-describedby` automatically
 * when a `Dialog.Title` / `Dialog.Description` is present. Style it through `className` or the
 * theme (`DialogContent` recipe); it exposes `data-state`, `data-variant`, `data-placement` (the
 * placement in effect, including the variant's default), and `data-suspended`.
 */
export const DialogContent = createComponent<DialogContentProps, HTMLDivElement>({
  displayName: "Dialog.Content",
  __kui: { role: "overlay", groupSlot: "Dialog" },
  render: ({ initialFocus = 0, size = "md", className, style, ...rest }, ref) => {
    const ctx = useDialogContext("Dialog.Content");
    const { theme } = useTheme();
    // Where the panel sits: an explicit `placement` wins at every screen size; otherwise the
    // variant's own default (a drawer docks right, a modal is a bottom sheet that centers from `sm`).
    const placement = ctx.placement ?? (ctx.variant === "drawer" ? "right" : "responsive");
    // A modal focus manager hides everything outside the dialog from assistive tech. Popovers,
    // menus, tooltips and toasts live in their own overlay layers, so exempt those layers or a
    // menu opened from inside the dialog (or a toast shown over it) would go unannounced.
    const popoverLayer = useOverlayContainer("popover");
    const toastLayer = useOverlayContainer("toast");

    const { refs, context } = useFloating({
      open: ctx.open,
      onOpenChange: (next) => ctx.setOpen(next),
    });

    const dismiss = useDismiss(context, {
      enabled: ctx.isTopmost,
      escapeKey: false, // owned by Dialog.Root, gated on isTopmost
      outsidePress: (event) => {
        const target = event.target;
        if (!(target instanceof Node)) return true;
        // Not dismissals: the trigger (it toggles on its own), and anything in the popover or toast
        // layers (menus, tours, toasts). Those sit above the dialog and handle their own presses;
        // they are only "inside" this dialog when they happen to be React descendants of it.
        const ignored = [ctx.triggerRef.current, popoverLayer, toastLayer];
        return !ignored.some((el) => el?.contains(target));
      },
      outsidePressEvent: "pointerdown",
    });
    const { getFloatingProps } = useInteractions([dismiss]);

    return (
      <FloatingFocusManager
        context={context}
        modal
        disabled={!ctx.isTopmost}
        initialFocus={initialFocus}
        returnFocus
        getInsideElements={() => [popoverLayer, toastLayer].filter((el): el is HTMLElement => el !== null)}
      >
        <div
          tabIndex={-1}
          {...getFloatingProps(rest)}
          className={cn(resolveRecipe(theme.recipes.DialogContent, { placement, size }), className)}
          ref={composeRefs<HTMLDivElement>(ref, ctx.contentRef as never, refs.setFloating)}
          id={ctx.contentId}
          role="dialog"
          aria-modal={ctx.isTopmost ? true : undefined}
          aria-hidden={ctx.isSuspended ? true : undefined}
          aria-labelledby={ctx.hasTitle ? ctx.titleId : undefined}
          aria-describedby={ctx.hasDescription ? ctx.descriptionId : undefined}
          style={ctx.isSuspended ? { ...style, pointerEvents: "none" } : style}
          data-part="content"
          data-state={ctx.open ? "open" : "closed"}
          data-variant={ctx.variant}
          data-placement={placement}
          data-suspended={ctx.isSuspended ? "" : undefined}
        />
      </FloatingFocusManager>
    );
  },
});
