"use client";

import { useCallback, useMemo } from "react";
import type { ReactNode } from "react";

import { useControllableState } from "@/hooks";

import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  useDialogContext,
} from "../Dialog";
import { LightBoxContext } from "./LightBox.context";
import type { LightBoxContextValue, LightBoxItem } from "./LightBox.context";
import { useLightBoxNavigationKeyboard } from "./LightBox.keyboard";

export interface LightBoxProps {
  /** The media to show. The array's order is the navigation order. */
  items: readonly LightBoxItem[];

  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /** Initial open state for uncontrolled use. @default false */
  defaultOpen?: boolean;
  /** Called when the LightBox asks to open or close (Close button, Escape, ...). */
  onOpenChange?: (open: boolean) => void;

  /** Controlled index of the displayed item. Pair with `onActiveIndexChange`. */
  activeIndex?: number;
  /** Initial index for uncontrolled use. @default 0 */
  defaultActiveIndex?: number;
  /** Called when navigation asks to show a different item. */
  onActiveIndexChange?: (index: number) => void;

  /**
   * Accessible name of the viewer, read by screen readers when it opens.
   * @default "Image viewer"
   */
  label?: string;

  /**
   * The LightBox parts: `LightBox.Media`, `LightBox.Controls` (with `Previous`, `Next`, `Close`),
   * `LightBox.Counter`, `LightBox.ThumbnailStrip`, `LightBox.Caption`.
   */
  children?: ReactNode;
}

/** Calls the navigation shortcut hook from inside the provider. */
function NavigationKeyboard() {
  useLightBoxNavigationKeyboard();
  return null;
}

function LightBoxInner({
  items,
  activeIndex: activeIndexProp,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  label = "Image viewer",
  children,
}: Omit<LightBoxProps, "open" | "defaultOpen" | "onOpenChange">) {
  const dialog = useDialogContext("LightBox");
  const count = items.length;

  const [rawIndex, setRawIndex] = useControllableState<number>({
    value: activeIndexProp,
    defaultValue: defaultActiveIndex,
    onChange: onActiveIndexChange,
  });
  const activeIndex =
    count > 0 ? Math.min(Math.max(rawIndex, 0), count - 1) : 0;

  const setActiveIndex = useCallback(
    (index: number) =>
      setRawIndex(count > 0 ? Math.min(Math.max(index, 0), count - 1) : 0),
    [setRawIndex, count],
  );

  const value = useMemo<LightBoxContextValue>(
    () => ({
      items,
      activeIndex,
      setActiveIndex,
      open: dialog.open,
      setOpen: dialog.setOpen,
      contentRef: dialog.contentRef,
      isTopmost: dialog.isTopmost,
    }),
    [
      items,
      activeIndex,
      setActiveIndex,
      dialog.open,
      dialog.setOpen,
      dialog.contentRef,
      dialog.isTopmost,
    ],
  );

  return (
    <LightBoxContext.Provider value={value}>
      <NavigationKeyboard />
      <DialogPortal>
        <DialogOverlay />
        {/* Focus the viewer itself on open, so arrow keys work at once and no button looks pre-pressed.
            (initialFocus={-1} would focus nothing, leaving the shortcuts without a target.) */}
        <DialogContent aria-label={label} initialFocus={dialog.contentRef}>
          {children}
        </DialogContent>
      </DialogPortal>
    </LightBoxContext.Provider>
  );
}

/**
 * A fullscreen media viewer.
 *
 * Built on `Dialog` (`placement="fullscreen"`), so it gets the dialog stack, focus trapping, focus
 * return and Escape-to-close for free; the dialog's Portal, Overlay and Content are handled for
 * you and not part of this API. Arrow keys / Home / End navigate; `LightBox.Media` adds zoom
 * shortcuts.
 *
 * Open it with `open`/`defaultOpen`, and start on a specific item with `activeIndex` or
 * `defaultActiveIndex`.
 *
 * @example
 * ```tsx
 * const [open, setOpen] = useState(false);
 * const [index, setIndex] = useState(0);
 *
 * <LightBox items={photos} open={open} onOpenChange={setOpen} activeIndex={index} onActiveIndexChange={setIndex}>
 *   <LightBox.Media />
 *   <LightBox.Controls>
 *     <LightBox.Previous />
 *     <LightBox.Next />
 *     <LightBox.Close />
 *   </LightBox.Controls>
 *   <LightBox.Counter />
 *   <LightBox.ThumbnailStrip />
 *   <LightBox.Caption />
 * </LightBox>
 * ```
 */
export function LightBoxRoot({
  open,
  defaultOpen,
  onOpenChange,
  ...rest
}: LightBoxProps) {
  return (
    <DialogRoot
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      variant="modal"
      placement="fullscreen"
    >
      <LightBoxInner {...rest} />
    </DialogRoot>
  );
}

LightBoxRoot.displayName = "LightBox";
