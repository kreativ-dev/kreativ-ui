"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { useControllableState } from "@/hooks";

import { DialogContext } from "./Dialog.context";
import type {
  DialogContextValue,
  DialogStepsState,
  DialogVariant,
} from "./Dialog.context";
import { useDialogState } from "./DialogProvider";

/**
 * Escape events a Root has already acted on. Several open dialogs each listen on `document`,
 * so this guarantees one Escape press closes at most one dialog, whatever order the
 * listeners run in.
 */
const handledEscapes = new WeakSet<Event>();

export interface DialogRootProps {
  /** The Dialog parts: `Dialog.Trigger`, `Dialog.Portal`, and so on. */
  children?: ReactNode;

  /**
   * Controlled open state. When set, the dialog only opens or closes when you change this value;
   * pair it with `onOpenChange`.
   */
  open?: boolean;

  /** Initial open state for uncontrolled use. @default false */
  defaultOpen?: boolean;

  /** Called whenever the dialog asks to open or close (trigger click, Escape, Close button, ...). */
  onOpenChange?: (open: boolean) => void;

  /**
   * Presentation variant. `"modal"` is centered on desktop and a bottom sheet on small screens;
   * `"drawer"` docks to an edge. Prefer `<Dialog.Modal>` / `<Dialog.Drawer>` for a fixed variant.
   * @default "modal"
   */
  variant?: DialogVariant;

  /**
   * Where the dialog sits on screen (for example `"center"`, `"bottom"`, `"left"`).
   * Leave unset to use the variant's own default. A value you set applies at every screen size.
   */
  placement?: string;

  /**
   * Controlled current step for `Dialog.Steps` (0-based). Pair with `onStepChange`.
   */
  step?: number;

  /** Initial step for uncontrolled use (0-based). @default 0 */
  defaultStep?: number;

  /** Called when the step changes (Back/Next, `useDialogSteps().setStep`, ...). */
  onStepChange?: (step: number) => void;
}

/**
 * Owns a dialog's open state and its place in the dialog stack. Renders no DOM of its own.
 *
 * An Escape press that something else already handled (`event.preventDefault()`, for example an
 * active guided tour) is left alone.
 *
 * Opening a dialog while another is open leaves the first one mounted but suspended, and the
 * newest dialog becomes topmost. Escape closes the topmost dialog only.
 *
 * Works with or without a surrounding `DialogProvider`; without one, all dialogs on the page
 * share a single stack.
 *
 * @example Uncontrolled
 * ```tsx
 * <Dialog.Root>
 *   <Dialog.Trigger>Open</Dialog.Trigger>
 *   <Dialog.Portal>
 *     <Dialog.Overlay />
 *     <Dialog.Content>
 *       <Dialog.Title>Hello</Dialog.Title>
 *       <Dialog.Close>Close</Dialog.Close>
 *     </Dialog.Content>
 *   </Dialog.Portal>
 * </Dialog.Root>
 * ```
 *
 * @example Controlled
 * ```tsx
 * const [open, setOpen] = useState(false);
 * <Dialog.Root open={open} onOpenChange={setOpen}>...</Dialog.Root>
 * ```
 */
export function DialogRoot({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  variant = "modal",
  placement,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
}: DialogRootProps) {
  const id = useId();
  const contentId = `${id}-content`;
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const { stack, isTopmost, isSuspended } = useDialogState(id);

  // Register while open. Layout effect so the dialog is already topmost on the first
  // painted frame, not one frame late. Cleanup covers close and unmount alike.
  useLayoutEffect(() => {
    if (!open) return;
    stack.register(id);
    return () => stack.unregister(id);
  }, [open, id, stack]);

  // Escape is owned here, not by Content. Topmost is checked at event time against the live
  // stack, so a dialog that was topmost a moment ago cannot act on a stale render value.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing || event.defaultPrevented)
        return;
      if (handledEscapes.has(event)) return;
      if (!stack.isTopmost(id)) return;
      handledEscapes.add(event);
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, id, stack, setOpen]);

  // Title/Description announce themselves so Content only wires aria attributes to ids that
  // exist. A counter (not a boolean) survives two parts mounting and one unmounting.
  const [titleCount, setTitleCount] = useState(0);
  const [descriptionCount, setDescriptionCount] = useState(0);

  const registerTitle = useCallback(() => {
    setTitleCount((n) => n + 1);
    return () => setTitleCount((n) => n - 1);
  }, []);
  const registerDescription = useCallback(() => {
    setDescriptionCount((n) => n + 1);
    return () => setDescriptionCount((n) => n - 1);
  }, []);

  // Step state lives here (not in Steps) because StepIndicator/Back/Next are siblings of Steps.
  // It is not reset when the dialog closes; use controlled mode or a `key` to reset.
  const [rawStep, setRawStep] = useControllableState<number>({
    value: stepProp,
    defaultValue: defaultStep,
    onChange: onStepChange,
  });
  const [stepCount, setStepCount] = useState(0);
  const lastIndex = Math.max(stepCount - 1, 0);
  const step =
    stepCount > 0
      ? Math.min(Math.max(rawStep, 0), lastIndex)
      : Math.max(rawStep, 0);

  const setStep = useCallback(
    (next: number) =>
      setRawStep(
        stepCount > 0
          ? Math.min(Math.max(next, 0), lastIndex)
          : Math.max(next, 0),
      ),
    [setRawStep, stepCount, lastIndex],
  );
  const steps = useMemo<DialogStepsState>(
    () => ({
      step,
      count: stepCount,
      setStep,
      next: () => step < lastIndex && setStep(step + 1),
      back: () => step > 0 && setStep(step - 1),
      isFirst: step === 0,
      isLast: stepCount === 0 || step === lastIndex,
      registerCount: setStepCount,
    }),
    [step, stepCount, lastIndex, setStep],
  );

  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);
  const overlayRef = useRef<HTMLElement | null>(null);

  const value = useMemo<DialogContextValue>(
    () => ({
      id,
      open,
      setOpen,
      variant,
      placement,
      isTopmost: open && isTopmost,
      isSuspended: open && isSuspended,
      contentId,
      titleId,
      descriptionId,
      hasTitle: titleCount > 0,
      hasDescription: descriptionCount > 0,
      registerTitle,
      registerDescription,
      steps,
      triggerRef,
      contentRef,
      overlayRef,
    }),
    [
      id,
      open,
      setOpen,
      variant,
      placement,
      isTopmost,
      isSuspended,
      contentId,
      titleId,
      descriptionId,
      titleCount,
      descriptionCount,
      registerTitle,
      registerDescription,
      steps,
    ],
  );

  return (
    <DialogContext.Provider value={value}>{children}</DialogContext.Provider>
  );
}

DialogRoot.displayName = "Dialog.Root";
