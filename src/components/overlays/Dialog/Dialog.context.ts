"use client";

import { createContext, useContext } from "react";
import type { RefObject } from "react";

/**
 * Presentation variant of a Dialog.
 *
 * - `"modal"` — centered on desktop, bottom sheet on small screens (built-in default).
 * - `"drawer"` — docked to an edge.
 *
 * The type is open (`string & {}`) so themes can add their own variants via `mergeTheme`.
 */
export type DialogVariant = "modal" | "drawer" | (string & {});

/**
 * Step state for `Dialog.Steps`, shared with `Dialog.StepIndicator`, `Dialog.Back` and
 * `Dialog.Next`. Steps are 0-based internally.
 */
export interface DialogStepsState {
  /** Current step (0-based), clamped to the number of registered steps. */
  step: number;
  /** Number of `Dialog.Step` children currently registered by `Dialog.Steps`. 0 if none. */
  count: number;
  /** Go to a step. Clamped to `0..count-1`. In controlled mode this only calls `onStepChange`. */
  setStep: (step: number) => void;
  /** Go to the next step (no-op on the last step). */
  next: () => void;
  /** Go to the previous step (no-op on the first step). */
  back: () => void;
  /** `true` on the first step (or when there are no steps). */
  isFirst: boolean;
  /** `true` on the last step (or when there are no steps). */
  isLast: boolean;
  /** Called by `Dialog.Steps` to report how many steps it renders. @internal */
  registerCount: (count: number) => void;
}

/**
 * Everything a Dialog part (`Trigger`, `Overlay`, `Content`, `Title`, `Description`, `Close`)
 * needs from its owning `Dialog.Root`.
 *
 * You normally never read this directly. Build custom Dialog parts with
 * {@link useDialogContext} instead.
 */
export interface DialogContextValue {
  /** Stable id of this dialog. Also its key in the surrounding `DialogStack`. */
  id: string;

  /** Whether the dialog is currently open. */
  open: boolean;

  /**
   * Request an open/close change. In controlled mode this only calls `onOpenChange`;
   * the dialog changes when you feed the new `open` value back.
   */
  setOpen: (open: boolean) => void;

  /** Resolved presentation variant. Defaults to `"modal"`. */
  variant: DialogVariant;

  /**
   * Explicit placement string, or `undefined` when the variant's own default applies.
   * A set value wins at every screen size.
   */
  placement: string | undefined;

  /** `true` while this dialog is the topmost entry of its stack. */
  isTopmost: boolean;

  /**
   * `true` while the dialog is open but another dialog sits above it. A suspended dialog stays
   * mounted (its state is preserved) but must not take focus or dismiss on outside press.
   */
  isSuspended: boolean;

  /** Id for the Content element (target of the Trigger's `aria-controls`). */
  contentId: string;
  /** Id for the Title element (used as the Content's `aria-labelledby`). */
  titleId: string;
  /** Id for the Description element (used as the Content's `aria-describedby`). */
  descriptionId: string;

  /**
   * `true` while a `Dialog.Title` is mounted. Content only sets `aria-labelledby` when this is
   * `true`, so it never points at an id that does not exist.
   */
  hasTitle: boolean;
  /** `true` while a `Dialog.Description` is mounted. See {@link DialogContextValue.hasTitle}. */
  hasDescription: boolean;

  /**
   * Called by `Dialog.Title` from an effect to announce itself.
   * Returns a cleanup function that un-announces it.
   */
  registerTitle: () => () => void;
  /** Called by `Dialog.Description` from an effect. See {@link DialogContextValue.registerTitle}. */
  registerDescription: () => () => void;

  /** State for `Dialog.Steps` and its companions. Inert (count 0) when no `Dialog.Steps` is used. */
  steps: DialogStepsState;

  /** The element that opens the dialog. Used to return focus when the dialog closes. */
  triggerRef: RefObject<HTMLElement | null>;
  /** The Content element. Shared between Content's focus trap and dismissal logic. */
  contentRef: RefObject<HTMLElement | null>;
  /**
   * The Overlay element. Lets Content tell an overlay click apart from any other outside
   * press so the two never both fire a dismissal.
   */
  overlayRef: RefObject<HTMLElement | null>;
}

export const DialogContext = createContext<DialogContextValue | null>(null);

/**
 * Read the state of the nearest `Dialog.Root`.
 *
 * @param part Name of the calling part, used only in the error message.
 * @throws When called outside a `Dialog.Root`.
 *
 * @example
 * ```tsx
 * function MyCloseButton() {
 *   const { setOpen } = useDialogContext("MyCloseButton");
 *   return <button onClick={() => setOpen(false)}>Done</button>;
 * }
 * ```
 */
export function useDialogContext(part = "Dialog part"): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error(`<${part}> must be rendered inside <Dialog.Root>.`);
  }
  return ctx;
}
