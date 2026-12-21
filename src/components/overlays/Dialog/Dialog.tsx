"use client";

import { DialogRoot } from "./DialogRoot";
import type { DialogRootProps } from "./DialogRoot";
import { DialogTrigger } from "./DialogTrigger";
import { DialogPortal } from "./DialogPortal";
import { DialogOverlay } from "./DialogOverlay";
import { DialogContent } from "./DialogContent";
import { DialogTitle } from "./DialogTitle";
import { DialogDescription } from "./DialogDescription";
import { DialogClose } from "./DialogClose";
import { DialogSteps, DialogStep } from "./DialogSteps";
import { DialogStepIndicator } from "./DialogStepIndicator";
import { DialogFooter } from "./DialogFooter";
import { DialogBack } from "./DialogBack";
import { DialogNext } from "./DialogNext";

/** Props for `Dialog.Modal` and `Dialog.Drawer`: everything `Dialog.Root` takes except `variant`. */
export type DialogVariantRootProps = Omit<DialogRootProps, "variant">;

/**
 * `<Dialog.Modal>` is `<Dialog.Root variant="modal">`.
 * Centered on desktop and a bottom sheet on small screens, unless you set `placement`.
 */
function DialogModal(props: DialogVariantRootProps) {
  return <DialogRoot {...props} variant="modal" />;
}
DialogModal.displayName = "Dialog.Modal";

/** `<Dialog.Drawer>` is `<Dialog.Root variant="drawer">`. Docked to an edge. */
function DialogDrawer(props: DialogVariantRootProps) {
  return <DialogRoot {...props} variant="drawer" />;
}
DialogDrawer.displayName = "Dialog.Drawer";

/**
 * A modal or drawer dialog.
 *
 * Use it directly with a `variant`, or through the aliases; all three resolve to the same parts.
 *
 * @example
 * ```tsx
 * <Dialog variant="drawer" placement="right">...</Dialog>
 * <Dialog.Modal>...</Dialog.Modal>
 * <Dialog.Drawer>...</Dialog.Drawer>
 * ```
 */
function DialogFlat(props: DialogRootProps) {
  return <DialogRoot {...props} />;
}
DialogFlat.displayName = "Dialog";

export const Dialog = Object.assign(DialogFlat, {
  Root: DialogRoot,
  Modal: DialogModal,
  Drawer: DialogDrawer,
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Overlay: DialogOverlay,
  Content: DialogContent,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
  Steps: DialogSteps,
  Step: DialogStep,
  StepIndicator: DialogStepIndicator,
  Footer: DialogFooter,
  Back: DialogBack,
  Next: DialogNext,
});
