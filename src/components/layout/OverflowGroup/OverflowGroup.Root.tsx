"use client";

import * as React from "react";
import { createComponent, composeRefs } from "@splenddev/kreativ-core";
import {
  OverflowGroupContext,
  OverflowGroupContextValue,
  OverflowGroupOrientation,
} from "./OverflowGroup.context";
import { calculateFit, FitResult, MeasuredItem } from "./OverflowGroup.fit";
import { SpacingToken, resolveSpacing } from "@/theme/spacing";

export interface OverflowGroupRootProps {
  orientation?: OverflowGroupOrientation;
  /**
   * Gap between items along the measured axis — a semantic spacing token
   * ("sm", "md", ...) resolved through the theme, or a raw px number as an
   * escape hatch. Resolved to a single real px value ONCE per render and
   * reused for both the live CSS (`style.gap`) and the fit algorithm's own
   * math — this is deliberate: a consumer-supplied number that disagreed
   * with the real rendered gap was a known footgun in an earlier version of
   * this component; resolving once and feeding both consumers the same
   * number removes the possibility of the two disagreeing.
   */
  gap?: SpacingToken | number;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

interface ItemRegistration {
  node: HTMLElement;
  priority: number | undefined;
  index: number;
  label: React.ReactNode;
}

const EMPTY_FIT: FitResult = {
  visibleKeys: new Set(),
  hiddenKeys: new Set(),
  overflowing: false,
};

export const OverflowGroupRoot = createComponent<OverflowGroupRootProps, HTMLDivElement>({
  displayName: "OverflowGroup.Root",
  __kui: {
    role: "layout",
    skeleton: "preserve",
    editableProps: [
      { prop: "orientation", group: "Layout" },
      { prop: "gap", group: "Layout" },
      { prop: "children", group: "Content" },
    ],
  },
  render: (props, ref) => {
    const { orientation = "horizontal", gap: gapProp, children, className, style, ...rest } = props;
    const gap = resolveSpacing(gapProp);

    const rootNodeRef = React.useRef<HTMLDivElement | null>(null);
    const itemsRef = React.useRef<Map<string, ItemRegistration>>(new Map());
    const triggerNodeRef = React.useRef<HTMLElement | null>(null);
    const [fitResult, setFitResult] = React.useState<FitResult>(EMPTY_FIT);

    // Re-measures everything and recomputes fit. Deliberately reads live DOM
    // sizes on every call rather than caching per-item sizes in state —
    // state would require one setState per item just to record a
    // measurement, causing extra render passes; a single imperative read +
    // one setState for the final result is cheaper and avoids layout
    // thrashing from interleaved reads/writes.
    const recompute = React.useCallback(() => {
      const root = rootNodeRef.current;
      if (!root) return;

      const axis: "width" | "height" = orientation === "horizontal" ? "width" : "height";
      const availableSpace = root.getBoundingClientRect()[axis];

      const measured: MeasuredItem[] = [];
      itemsRef.current.forEach((reg, key) => {
        // Items currently hidden (visibility:hidden, not display:none / unmounted)
        // still report their real natural size here — this is the entire
        // reason hidden Items stay visibility:hidden rather than unmounting:
        // a future pass needs their real width back without re-measuring via
        // a second clone.
        const size = reg.node.getBoundingClientRect()[axis];
        measured.push({ key, size, priority: reg.priority, index: reg.index });
      });

      const triggerSize = triggerNodeRef.current
        ? triggerNodeRef.current.getBoundingClientRect()[axis]
        : 0;

      const result = calculateFit(measured, availableSpace, triggerSize, gap);
      setFitResult((prev) =>
        setsEqual(prev.visibleKeys, result.visibleKeys) && prev.overflowing === result.overflowing
          ? prev
          : result
      );
    }, [orientation, gap]);

    const observerRef = React.useRef<ResizeObserver | null>(null);
    const getObserver = React.useCallback(() => {
      if (!observerRef.current) {
        observerRef.current = new ResizeObserver(() => recompute());
      }
      return observerRef.current;
    }, [recompute]);

    React.useEffect(() => {
      const root = rootNodeRef.current;
      const observer = getObserver();
      if (root) observer.observe(root);
      recompute();
      return () => {
        observer.disconnect();
        observerRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orientation, gap]);

    const registerItem = React.useCallback<OverflowGroupContextValue["registerItem"]>(
      (key, node, priority, index, label) => {
        itemsRef.current.set(key, { node, priority, index, label });
        getObserver().observe(node);
        recompute();
      },
      [getObserver, recompute]
    );

    const unregisterItem = React.useCallback<OverflowGroupContextValue["unregisterItem"]>(
      (key) => {
        const reg = itemsRef.current.get(key);
        if (reg) observerRef.current?.unobserve(reg.node);
        itemsRef.current.delete(key);
        recompute();
      },
      [recompute]
    );

    const registerTrigger = React.useCallback<OverflowGroupContextValue["registerTrigger"]>(
      (node) => {
        if (triggerNodeRef.current) observerRef.current?.unobserve(triggerNodeRef.current);
        triggerNodeRef.current = node;
        if (node) getObserver().observe(node);
        recompute();
      },
      [getObserver, recompute]
    );

    const hiddenItems = React.useMemo(
      () =>
        Array.from(fitResult.hiddenKeys).map((key) => ({
          key,
          label: itemsRef.current.get(key)?.label,
        })),
      [fitResult.hiddenKeys]
    );

    const contextValue = React.useMemo<OverflowGroupContextValue>(
      () => ({
        orientation,
        registerItem,
        unregisterItem,
        fitResult,
        registerTrigger,
        hiddenItems,
      }),
      [orientation, registerItem, unregisterItem, fitResult, registerTrigger, hiddenItems]
    );

    return (
      <div
        ref={composeRefs(ref, rootNodeRef)}
        className={className}
        style={{
          display: "flex",
          flexDirection: orientation === "horizontal" ? "row" : "column",
          flexWrap: "nowrap",
          gap,
          ...style,
        }}
        {...rest}
      >
        <OverflowGroupContext.Provider value={contextValue}>
          {children}
        </OverflowGroupContext.Provider>
      </div>
    );
  },
});

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
}
