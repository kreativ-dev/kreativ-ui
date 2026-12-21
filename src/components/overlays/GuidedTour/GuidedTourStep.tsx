"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { HTMLAttributes, ReactNode } from "react";
import type { Placement } from "@floating-ui/react";
import { composeRefs } from "@splenddev/kreativ-core";
import { createComponent } from "@splenddev/kreativ-core/utils";

import { OVERLAY_Z_INDEX } from "../overlay";
// Swap for the repo's shared Slot/asChild helper if there is one.
import { composeOntoChild } from "../Dialog/Dialog.asChild";
import { useGuidedTour } from "./GuidedTour.context";

export interface GuidedTourStepProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title" | "content"
> {
  /**
   * Stable identity of this step. The tour tracks the active step by it, so steps appearing or
   * disappearing never move the user to a different one.
   * @default generated
   */
  id?: string;
  /** Heading shown by `GuidedTour.Title`. */
  title?: ReactNode;
  /** Body text shown by `GuidedTour.Description`. */
  content?: ReactNode;
  /** Where the popover sits relative to this section. @default "bottom" */
  placement?: Placement;
  /**
   * Raise this real element above the backdrop while it is active, instead of cutting a hole in
   * the backdrop. Lets you style and interact with the section itself.
   *
   * Only works when no ancestor of the section creates its own stacking context (`transform`,
   * `filter`, `opacity < 1`, `isolation`, or a `z-index` on a positioned ancestor); otherwise the
   * section stays trapped below the backdrop. The default hole needs none of that.
   * @default false
   */
  lift?: boolean;
  /**
   * Render your own element instead of a `<div>`; the step's props and ref are merged onto that
   * single child. Use it so the step does not add a wrapper to your layout.
   * @default false
   */
  asChild?: boolean;
  /** The section being explained. */
  children?: ReactNode;
}

interface StepState {
  /** `true` while this is the step being shown. */
  active: boolean;
}

const StepStateContext = createContext<StepState | null>(null);

/**
 * Whether the enclosing `GuidedTour.Step` is the one being shown, for styling the section from
 * inside it.
 *
 * @example
 * ```tsx
 * function Card() {
 *   const { active } = useGuidedTourStep();
 *   return <div className={active ? "ring-2" : undefined}>...</div>;
 * }
 * ```
 */
export function useGuidedTourStep(): StepState {
  const state = useContext(StepStateContext);
  if (!state)
    throw new Error("useGuidedTourStep must be used inside <GuidedTour.Step>.");
  return state;
}

/**
 * Wraps one section of the page as one step of the tour. The section's element is the step's
 * target, so there is no selector or ref to manage. Steps run in document order.
 *
 * It must render a real element (a `div`, or your own via `asChild`), because the spotlight
 * measures it; never wrap with `display: contents`. Exposes `data-state` (`active` / `inactive`)
 * for styling the section while the tour is on it.
 *
 * A step that is not mounted (a closed tab, a conditional section) is not part of the tour until
 * it mounts. To tour sections that may not be mounted, use the flat `steps` prop with selectors.
 */
export const GuidedTourStep = createComponent<
  GuidedTourStepProps,
  HTMLDivElement
>({
  displayName: "GuidedTour.Step",
  __kui: { role: "layout", groupSlot: "GuidedTour" },
  render: (
    {
      id: idProp,
      title,
      content,
      placement,
      lift = false,
      asChild = false,
      children,
      style,
      ...rest
    },
    ref,
  ) => {
    const tour = useGuidedTour("GuidedTour.Step");
    const autoId = useId();
    const id = idProp ?? autoId;
    // A ref, not state: state would delay registration by a render, and the root decides things
    // (autoStart) in the commit the Steps mount in.
    const elementRef = useRef<HTMLElement | null>(null);
    const setElementRef = useCallback((node: HTMLElement | null) => {
      elementRef.current = node;
    }, []);

    // The registration reads live props through a ref, so editing a step's text never
    // unregisters it (which would flicker the tour into "resolving").
    const live = useRef({ title, content, placement, lift });
    live.current = { title, content, placement, lift };

    // Registered in a layout effect: refs are attached before it runs, so the root already knows
    // about this step by the time its own effects run in the same commit.
    const { registerStep, touchStep } = tour;
    useLayoutEffect(() => {
      const element = elementRef.current;
      if (!element) return;
      return registerStep({ id, element, read: () => live.current });
    }, [id, registerStep]);
    useLayoutEffect(() => {
      touchStep();
    }, [title, content, placement, lift, touchStep]);

    const active = tour.status === "running" && tour.activeStep?.id === id;

    // `z-index` does nothing on a static element, so lift also sets `position: relative`, but only when needed.
    const [needsPosition, setNeedsPosition] = useState(false);
    const lifted = active && lift;
    useLayoutEffect(() => {
      const element = elementRef.current;
      if (lifted && element)
        setNeedsPosition(getComputedStyle(element).position === "static");
    }, [lifted]);

    const injected = {
      "data-part": "step",
      "data-state": active ? "active" : "inactive",
      "data-guided-tour-step": id,
      // Lift wins over the consumer's own position/z-index, since it only works with both set.
      style: lifted
        ? {
            ...style,
            ...(needsPosition ? { position: "relative" as const } : null),
            zIndex: OVERLAY_Z_INDEX.popover + 1,
          }
        : style,
    };

    if (asChild) {
      // Merge onto the consumer's element itself; the state context wraps the result, not the child.
      return (
        <StepStateContext.Provider value={{ active }}>
          {composeOntoChild(
            children,
            { ...rest, ...injected },
            [ref, setElementRef],
            "GuidedTour.Step",
          )}
        </StepStateContext.Provider>
      );
    }
    return (
      <div
        {...rest}
        {...injected}
        ref={composeRefs<HTMLDivElement>(ref, setElementRef)}
      >
        <StepStateContext.Provider value={{ active }}>
          {children}
        </StepStateContext.Provider>
      </div>
    );
  },
});
