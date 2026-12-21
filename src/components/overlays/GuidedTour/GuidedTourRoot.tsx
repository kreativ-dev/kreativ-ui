"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { isDev } from "@/utils/env";

import { GuidedTourContext } from "./GuidedTour.context";
import type {
  GuidedTourContextValue,
  GuidedTourStatus,
  GuidedTourStepData,
  GuidedTourStepEntry,
  GuidedTourStepRegistration,
} from "./GuidedTour.context";
import { resolveTarget } from "./GuidedTour.utils";

export interface GuidedTourProps {
  /**
   * The steps, as data (the flat form). Leave it out and wrap each section in
   * `GuidedTour.Step` instead (the compound form). Using both is a mistake: the `GuidedTour.Step`
   * parts win and a warning is logged in development.
   */
  steps?: readonly GuidedTourStepData[];

  /** Start the tour as soon as it has steps. @default false */
  autoStart?: boolean;

  /**
   * How long (ms) to wait for a step's target to appear before skipping that step. Skips move in
   * the direction of travel; running out of steps going forward completes the tour. Use `Infinity`
   * to wait forever.
   * @default 5000
   */
  resolveTimeout?: number;

  /**
   * Scroll the target into view (centered) when its step becomes active. Pass options to customize.
   * @default true
   */
  scrollIntoView?: boolean | ScrollIntoViewOptions;

  /** Called when the user goes past the last step. */
  onComplete?: () => void;
  /** Called when the tour is ended early. Receives the index of the step that was showing. */
  onDismiss?: (stepIndex: number) => void;
  /** Called whenever a different step becomes active. */
  onStepChange?: (stepIndex: number, step: GuidedTourStepEntry) => void;

  /**
   * Your app, or the part of it being toured, plus the tour's own parts (`GuidedTour.Spotlight`,
   * `GuidedTour.Content`). The root renders no element of its own.
   */
  children?: ReactNode;
}

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

function byDocumentPosition(
  a: GuidedTourStepRegistration,
  b: GuidedTourStepRegistration,
) {
  if (a.element === b.element) return 0;
  return a.element.compareDocumentPosition(b.element) &
    Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1;
}

/**
 * Guided tour: walks the user through parts of a page one step at a time, dimming and blurring
 * everything except the current section and showing a popover beside it.
 *
 * Define the steps one of two ways:
 * - **Compound:** wrap the area in `<GuidedTour>` and each section in `<GuidedTour.Step>`. Steps run
 *   in document order.
 * - **Flat:** pass a `steps` array whose targets are refs or CSS selectors. Targets that are not on
 *   the page yet (lazy, behind a tab) are waited for.
 *
 * It never reads or writes storage; use `onComplete` / `onDismiss` to remember that a user has seen it.
 *
 * @example Compound
 * ```tsx
 * <GuidedTour autoStart onComplete={markSeen} onDismiss={markSeen}>
 *   <GuidedTour.Spotlight />
 *   <GuidedTour.Content />
 *
 *   <GuidedTour.Step title="Overview" content="Your key numbers.">
 *     <Overview />
 *   </GuidedTour.Step>
 *   <GuidedTour.Step title="Filters" content="Narrow the data." placement="bottom">
 *     <Filters />
 *   </GuidedTour.Step>
 * </GuidedTour>
 * ```
 */
export function GuidedTourRoot({
  steps: flatSteps,
  autoStart = false,
  resolveTimeout = 5000,
  scrollIntoView = true,
  onComplete,
  onDismiss,
  onStepChange,
  children,
}: GuidedTourProps) {
  // --- Step collection -------------------------------------------------------------------------
  const registry = useRef(new Map<string, GuidedTourStepRegistration>());
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);

  const registerStep = useCallback(
    (reg: GuidedTourStepRegistration) => {
      registry.current.set(reg.id, reg);
      bump();
      return () => {
        if (registry.current.get(reg.id) === reg) {
          registry.current.delete(reg.id);
          bump();
        }
      };
    },
    [bump],
  );

  /** The current steps. Read fresh (not from render) wherever a decision depends on them. */
  const readEntries = useCallback((): GuidedTourStepEntry[] => {
    const registered = [...registry.current.values()].sort(byDocumentPosition);
    if (registered.length > 0) {
      return registered.map((r) => ({
        id: r.id,
        target: r.element,
        ...r.read(),
      }));
    }
    return (flatSteps ?? []).map((s, i) => ({
      id: s.id ?? `step-${i}`,
      target: s.target,
      title: s.title,
      content: s.content,
      placement: s.placement,
      lift: false,
    }));
  }, [flatSteps]);

  // `version` is the registry's change signal.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const entries = useMemo(() => readEntries(), [readEntries, version]);

  const warnedBoth = useRef(false);
  useEffect(() => {
    if (
      isDev() &&
      !warnedBoth.current &&
      registry.current.size > 0 &&
      flatSteps &&
      flatSteps.length > 0
    ) {
      warnedBoth.current = true;
      console.warn(
        "[kreativ-ui/GuidedTour] Both a `steps` prop and <GuidedTour.Step> parts were given; the parts win and `steps` is ignored.",
      );
    }
  }, [flatSteps, version]);

  // --- State -----------------------------------------------------------------------------------
  const [status, setStatus] = useState<GuidedTourStatus>("idle");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTarget, setActiveTarget] = useState<HTMLElement | null>(null);
  const [nonce, setNonce] = useState(0);

  const direction = useRef<"forward" | "backward">("forward");
  const generation = useRef(0);
  const lastIndex = useRef(0);

  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const callbacks = useRef({ onComplete, onDismiss, onStepChange });
  callbacks.current = { onComplete, onDismiss, onStepChange };

  const activeStepIndex =
    activeId === null ? -1 : entries.findIndex((e) => e.id === activeId);
  const activeStep = activeStepIndex >= 0 ? entries[activeStepIndex] : null;
  if (activeStepIndex >= 0) lastIndex.current = activeStepIndex;
  const isActive = status === "running" || status === "resolving";

  // --- Controls (the only things that change the step or status) --------------------------------
  const go = useCallback((id: string, dir: "forward" | "backward") => {
    direction.current = dir;
    setActiveId(id);
    setActiveTarget(null);
    setStatus("resolving");
  }, []);

  const finish = useCallback((to: "completed" | "dismissed", index: number) => {
    generation.current++;
    setStatus(to);
    setActiveTarget(null);
    if (to === "completed") callbacks.current.onComplete?.();
    else callbacks.current.onDismiss?.(index);
  }, []);

  const start = useCallback(
    (index = 0) => {
      const list = readEntries();
      if (list.length === 0) return;
      go(list[clamp(index, 0, list.length - 1)].id, "forward");
    },
    [go, readEntries],
  );

  const next = useCallback(() => {
    if (status !== "running" || activeStepIndex < 0) return;
    if (activeStepIndex >= entries.length - 1)
      finish("completed", activeStepIndex);
    else go(entries[activeStepIndex + 1].id, "forward");
  }, [status, activeStepIndex, entries, go, finish]);

  const previous = useCallback(() => {
    if (status !== "running" || activeStepIndex <= 0) return;
    go(entries[activeStepIndex - 1].id, "backward");
  }, [status, activeStepIndex, entries, go]);

  const goTo = useCallback(
    (index: number) => {
      if (!isActive || entries.length === 0) return;
      const target = clamp(index, 0, entries.length - 1);
      go(
        entries[target].id,
        target >= Math.max(activeStepIndex, 0) ? "forward" : "backward",
      );
    },
    [isActive, entries, activeStepIndex, go],
  );

  const dismiss = useCallback(() => {
    if (!isActive) return;
    finish("dismissed", Math.max(activeStepIndex, lastIndex.current));
  }, [isActive, activeStepIndex, finish]);

  // --- Target resolution: once per step, generation-scoped --------------------------------------
  // Keyed on the active step's identity and what it points at, so unrelated step-list changes
  // (another Step mounting, props changing) never restart resolution.
  const targetToken = activeStep ? activeStep.target : null;

  useLayoutEffect(() => {
    if (!isActive) return;
    const gen = ++generation.current;
    setActiveTarget(null);
    setStatus((s) => (s === "running" ? "resolving" : s));

    let observer: MutationObserver | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const teardown = () => {
      observer?.disconnect();
      observer = null;
      if (timer !== undefined) clearTimeout(timer);
    };

    /** Nothing to show for this step: move on in the direction of travel. */
    const skip = () => {
      if (generation.current !== gen) return;
      teardown();
      const list = entriesRef.current;
      const dir = direction.current;
      const present = activeStep !== null;
      const from = lastIndex.current;
      // A present-but-unresolved step is skipped past; a vanished step's slot already holds its successor.
      const toIndex =
        dir === "forward" ? (present ? from + 1 : from) : from - 1;
      if (toIndex >= 0 && toIndex < list.length) go(list[toIndex].id, dir);
      else finish(dir === "forward" ? "completed" : "dismissed", from);
    };

    const commit = (el: HTMLElement) => {
      if (generation.current !== gen) return;
      teardown();
      setActiveTarget(el);
      setStatus("running");
      if (scrollIntoView) {
        const options: ScrollIntoViewOptions =
          typeof scrollIntoView === "object"
            ? scrollIntoView
            : {
                block: "center",
                inline: "nearest",
                behavior: window.matchMedia?.(
                  "(prefers-reduced-motion: reduce)",
                ).matches
                  ? "auto"
                  : "smooth",
              };
        el.scrollIntoView?.(options);
      }
    };

    const attempt = () =>
      activeStep ? resolveTarget(activeStep.target) : null;
    const found = attempt();
    if (found) {
      commit(found);
    } else {
      if (activeStep) {
        observer = new MutationObserver(() => {
          const el = attempt();
          if (el) commit(el);
        });
        observer.observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
        });
      }
      if (Number.isFinite(resolveTimeout))
        timer = setTimeout(skip, resolveTimeout);
    }

    return () => {
      generation.current++; // any in-flight callback from this run is now stale
      teardown();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, activeId, targetToken, nonce]);

  // While running, notice the target being removed and go back to resolving.
  useEffect(() => {
    if (status !== "running" || !activeTarget) return;
    const observer = new MutationObserver(() => {
      if (!activeTarget.isConnected) setNonce((n) => n + 1);
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [status, activeTarget]);

  // Escape ends the tour, and wins over anything underneath (a Dialog's own Escape checks defaultPrevented).
  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing || event.defaultPrevented)
        return;
      event.preventDefault();
      dismiss();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [isActive, dismiss]);

  // onStepChange fires when a different step becomes active.
  const reportedId = useRef<string | null>(null);
  useEffect(() => {
    if (!isActive || !activeStep || reportedId.current === activeStep.id)
      return;
    reportedId.current = activeStep.id;
    callbacks.current.onStepChange?.(activeStepIndex, activeStep);
  }, [isActive, activeStep, activeStepIndex]);
  useEffect(() => {
    if (status === "idle" || status === "completed" || status === "dismissed")
      reportedId.current = null;
  }, [status]);

  // autoStart: once, as soon as there is something to show.
  const autoStarted = useRef(false);
  useEffect(() => {
    // `start` reads the registry directly, so Step parts that registered in this same commit
    // (children's effects run before this one) are seen even though `entries` is from render.
    if (
      autoStart &&
      !autoStarted.current &&
      (entries.length > 0 || registry.current.size > 0)
    ) {
      autoStarted.current = true;
      start(0);
    }
  }, [autoStart, entries.length, start]);

  const value = useMemo<GuidedTourContextValue>(
    () => ({
      activeStepIndex,
      activeTarget,
      status,
      activeStep,
      total: entries.length,
      isFirst: activeStepIndex <= 0,
      isLast: activeStepIndex === entries.length - 1,
      next,
      previous,
      goTo,
      start,
      dismiss,
      registerStep,
      touchStep: bump,
    }),
    [
      activeStepIndex,
      activeTarget,
      status,
      activeStep,
      entries.length,
      next,
      previous,
      goTo,
      start,
      dismiss,
      registerStep,
      bump,
    ],
  );

  return (
    <GuidedTourContext.Provider value={value}>
      {children}
    </GuidedTourContext.Provider>
  );
}

GuidedTourRoot.displayName = "GuidedTour";
