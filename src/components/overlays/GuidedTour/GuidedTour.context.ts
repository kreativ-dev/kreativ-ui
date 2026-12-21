"use client";

import { createContext, useContext } from "react";
import type { ReactNode, RefObject } from "react";
import type { Placement } from "@floating-ui/react";

/**
 * Where the tour is in its life.
 *
 * - `"idle"` — not started.
 * - `"running"` — a step is showing (spotlight and popover visible).
 * - `"resolving"` — a step is active but its target is not on the page yet (or went away). The
 *   spotlight and popover are hidden, Next/Previous are disabled, Escape still ends the tour.
 * - `"completed"` — the user went past the last step.
 * - `"dismissed"` — the user (or Escape) ended the tour early.
 */
export type GuidedTourStatus =
  | "idle"
  | "running"
  | "resolving"
  | "completed"
  | "dismissed";

/**
 * What a step points at: a ref, or a CSS selector. Prefer the ref; use a selector for elements
 * you do not control or cannot reach with a ref.
 */
export type GuidedTourTarget = RefObject<HTMLElement | null> | string;

/**
 * One step of the flat `steps` prop. (For the compound form, use `GuidedTour.Step` instead.)
 */
export interface GuidedTourStepData {
  /** Stable identity of the step. @default `step-${index}` */
  id?: string;
  /** What to highlight. */
  target: GuidedTourTarget;
  /** Heading shown by `GuidedTour.Title`. */
  title?: ReactNode;
  /** Body text shown by `GuidedTour.Description`. */
  content?: ReactNode;
  /** Where the popover sits relative to the target. @default "bottom" */
  placement?: Placement;
}

/** A step as the tour sees it, whichever form it came from. */
export interface GuidedTourStepEntry {
  id: string;
  /** A ref or selector (flat steps) or the registered element (compound steps). */
  target: GuidedTourTarget | HTMLElement;
  title?: ReactNode;
  content?: ReactNode;
  placement?: Placement;
  /** Compound steps only: raise the real element above the backdrop instead of cutting a hole. */
  lift: boolean;
}

/** Fields a `GuidedTour.Step` reports to the root. @internal */
export interface GuidedTourStepRegistration {
  id: string;
  element: HTMLElement;
  read: () => Pick<
    GuidedTourStepEntry,
    "title" | "content" | "placement" | "lift"
  >;
}

/**
 * What every GuidedTour part reads from its root. Use {@link useGuidedTour} to read it from your
 * own parts.
 */
export interface GuidedTourContextValue {
  /** Index of the active step, or `-1` when no step is active. */
  activeStepIndex: number;
  /**
   * The resolved DOM element of the active step, or `null` while idle, resolving or finished.
   * Resolved once per step by the root; the spotlight and popover both read it from here.
   */
  activeTarget: HTMLElement | null;
  /** Where the tour is in its life. */
  status: GuidedTourStatus;
  /** The active step's data, or `null`. */
  activeStep: GuidedTourStepEntry | null;
  /** Number of steps. */
  total: number;
  /** `true` on the first step. */
  isFirst: boolean;
  /** `true` on the last step. */
  isLast: boolean;
  /** Go to the next step; past the last step this completes the tour. Only while `running`. */
  next: () => void;
  /** Go to the previous step. Only while `running`. */
  previous: () => void;
  /** Go to the step at `index` (clamped). Works while `running` or `resolving`. */
  goTo: (index: number) => void;
  /** Start (or restart) the tour at `index`. @default 0 */
  start: (index?: number) => void;
  /** End the tour early. Same as the Close button. */
  dismiss: () => void;
  /** @internal */
  registerStep: (registration: GuidedTourStepRegistration) => () => void;
  /** @internal Tell the root a registered step's props changed. */
  touchStep: () => void;
}

export const GuidedTourContext = createContext<GuidedTourContextValue | null>(
  null,
);

/**
 * Read and drive the nearest `GuidedTour`: start it, move through steps, or build your own UI
 * from `status`, `activeStep` and `total`.
 *
 * @param part Name of the calling part, used only in the error message.
 * @throws When called outside a `GuidedTour`.
 *
 * @example
 * ```tsx
 * const { start, status } = useGuidedTour();
 * <button onClick={() => start()} disabled={status === "running"}>Take the tour</button>
 * ```
 */
export function useGuidedTour(part = "useGuidedTour"): GuidedTourContextValue {
  const ctx = useContext(GuidedTourContext);
  if (!ctx) throw new Error(`<${part}> must be rendered inside <GuidedTour>.`);
  return ctx;
}
