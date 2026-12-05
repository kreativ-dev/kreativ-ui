"use client";

import * as React from "react";
import { composeRefs, useTheme } from "@splenddev/kreativ-core";
import { createComponent, useValidateChildren } from "@splenddev/kreativ-core/utils";
import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { useControllableState } from "@/hooks";
import {
  computeInitialSizes,
  isCollapsed,
  normalizeSizes,
  reconcileSizes,
  resolveDrag,
  resolveJump,
  resolveKeyboardStep,
  resolveToggleCollapse,
  sameSizes,
  validateConstraints,
  type PanelConstraintInput,
} from "./Resizable.math";
import {
  HandleIndexContext,
  PanelIndexContext,
  ResizableContext,
  panelDomId,
  useResizableContext,
  type ResizableContextValue,
} from "./Resizable.context";
import { warnOnce } from "./Resizable.warn";
import type {
  ResizableHandleProps,
  ResizablePanelProps,
  ResizableRootProps,
} from "./Resizable.types";

type PanelInput = PanelConstraintInput & { onCollapseChange?: (collapsed: boolean) => void };

/**
 * Walks Root's children once, in a single synchronous pass: reads each Panel's constraints,
 * counts Handles, and wraps both in an index context. Fragments are traversed. Deriving this
 * during render (not from effects) means sizes are correct on the very first paint.
 */
function collectParts(children: React.ReactNode) {
  const inputs: PanelInput[] = [];
  let handleCount = 0;

  const walk = (nodes: React.ReactNode): React.ReactNode =>
    React.Children.map(nodes, (child) => {
      if (!React.isValidElement(child)) return child;
      const el = child as React.ReactElement<Record<string, unknown>>;
      if (el.type === React.Fragment) {
        return <React.Fragment key={el.key}>{walk(el.props.children as React.ReactNode)}</React.Fragment>;
      }
      if (el.type === ResizablePanel) {
        const idx = inputs.length;
        const p = el.props as unknown as ResizablePanelProps;
        inputs.push({
          id: p.id,
          defaultSize: p.defaultSize,
          minSize: p.minSize,
          maxSize: p.maxSize,
          collapsible: p.collapsible,
          collapsedSize: p.collapsedSize,
          onCollapseChange: p.onCollapseChange,
        });
        return (
          <PanelIndexContext.Provider key={el.key ?? `panel-${idx}`} value={idx}>
            {el}
          </PanelIndexContext.Provider>
        );
      }
      if (el.type === ResizableHandle) {
        const idx = handleCount++;
        return (
          <HandleIndexContext.Provider key={el.key ?? `handle-${idx}`} value={idx}>
            {el}
          </HandleIndexContext.Provider>
        );
      }
      return child;
    });

  const decorated = walk(children);
  return { decorated, inputs, handleCount };
}

/**
 * Root of a resizable panel group (split view). Owns all size state, constraint validation and
 * the pointer/keyboard resize logic — no extra interaction library is needed.
 *
 * @example
 * ```tsx
 * <Resizable.Root direction="horizontal" onSizesCommit={save}>
 *   <Resizable.Panel id="nav" defaultSize={20} minSize={10} collapsible>…</Resizable.Panel>
 *   <Resizable.Handle />
 *   <Resizable.Panel id="main">…</Resizable.Panel>
 * </Resizable.Root>
 * ```
 */
const ResizableRoot = createComponent<ResizableRootProps, HTMLDivElement>({
  displayName: "Resizable.Root",
  __kui: { role: "layout", skeleton: "preserve" },
  render: (
    {
      direction = "horizontal",
      sizes: sizesProp,
      defaultSizes,
      onSizesChange,
      onSizesCommit,
      disabled = false,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const groupId = React.useId();
    const rootRef = React.useRef<HTMLDivElement>(null);
    useValidateChildren("Resizable", children);

    const { decorated, inputs, handleCount } = collectParts(children);
    const { panels, warnings } = validateConstraints(inputs);
    const ids = panels.map((p) => p.id);

    const [rawSizes, setRawSizes] = useControllableState<number[]>({
      value: sizesProp,
      defaultValue: computeInitialSizes(panels, inputs, defaultSizes),
      onChange: onSizesChange,
    });

    // Effective sizes: always valid, always totalling 100, remapped by id when panels change.
    const prevIdsRef = React.useRef<string[] | null>(null);
    const prevIds = prevIdsRef.current;
    const sameIds = prevIds === null || (prevIds.length === ids.length && prevIds.every((id, i) => id === ids[i]));
    let sizes: number[];
    if (rawSizes.length === panels.length && sameIds) sizes = normalizeSizes(rawSizes, panels);
    else if (prevIds && rawSizes.length === prevIds.length) sizes = reconcileSizes(rawSizes, prevIds, panels, inputs);
    else sizes = computeInitialSizes(panels, inputs, undefined);

    const latestRef = React.useRef(sizes);
    latestRef.current = sizes;
    const startRef = React.useRef(sizes);
    const lastExpandedRef = React.useRef<Record<string, number>>({});
    const correctionRef = React.useRef("");
    const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);

    // Push repaired sizes back out once per distinct correction.
    React.useEffect(() => {
      prevIdsRef.current = ids;
      if (sameSizes(rawSizes, sizes)) return;
      const key = sizes.join(",");
      if (correctionRef.current === key) return;
      correctionRef.current = key;
      setRawSizes(sizes);
    });

    const extraWarnings = [...warnings];
    if (new Set(ids).size !== ids.length) extraWarnings.push("Panel ids must be unique within a group.");
    if (panels.length > 0 && handleCount !== panels.length - 1) {
      extraWarnings.push(`Expected ${panels.length - 1} Resizable.Handle element(s) for ${panels.length} panels, found ${handleCount}.`);
    }
    const warningKey = extraWarnings.join("\n");
    React.useEffect(() => {
      for (const w of extraWarnings) warnOnce(w);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [warningKey]);

    const applySizes = (next: number[]) => {
      const prev = latestRef.current;
      if (sameSizes(prev, next)) return;
      panels.forEach((p, i) => {
        const was = isCollapsed(p, prev[i]);
        const now = isCollapsed(p, next[i]);
        if (!was && now) lastExpandedRef.current[p.id] = prev[i];
        if (was !== now) inputs[i]?.onCollapseChange?.(now);
      });
      latestRef.current = next;
      setRawSizes(next);
    };

    const isRtl = () =>
      direction === "horizontal" && !!rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";

    const measure = () => {
      const el = rootRef.current;
      if (!el) return 0;
      const horizontal = direction === "horizontal";
      const rect = el.getBoundingClientRect();
      let total = horizontal ? rect.width : rect.height;
      for (const child of Array.from(el.children)) {
        if (!child.hasAttribute("data-resizable-handle")) continue;
        const r = child.getBoundingClientRect();
        total -= horizontal ? r.width : r.height;
      }
      return total;
    };

    const ctx: ResizableContextValue = {
      direction,
      disabled,
      groupId,
      panels,
      sizes,
      draggingIndex,
      isRtl,
      beginDrag: (i) => {
        startRef.current = latestRef.current;
        setDraggingIndex(i);
      },
      dragBy: (i, deltaPx) => {
        const total = measure();
        if (total <= 0) return;
        let delta = (deltaPx / total) * 100;
        if (isRtl()) delta = -delta;
        applySizes(resolveDrag(i, startRef.current, delta, panels));
      },
      endDrag: () => {
        setDraggingIndex(null);
        onSizesCommit?.(latestRef.current);
      },
      keyboardStep: (i, dir, amount) => applySizes(resolveKeyboardStep(i, latestRef.current, panels, dir, amount)),
      jumpToBound: (i, to) => applySizes(resolveJump(i, latestRef.current, panels, to)),
      toggleCollapse: (i) => {
        const before = latestRef.current;
        applySizes(resolveToggleCollapse(i, before, panels, lastExpandedRef.current));
        if (!sameSizes(before, latestRef.current)) onSizesCommit?.(latestRef.current);
      },
      commit: () => onSizesCommit?.(latestRef.current),
    };

    return (
      <ResizableContext.Provider value={ctx}>
        <div
          ref={composeRefs(ref, rootRef)}
          data-direction={direction}
          data-dragging={draggingIndex !== null ? "true" : undefined}
          data-disabled={disabled ? "true" : undefined}
          className={resolveRecipe(theme.recipes.ResizableRoot, { direction }, className)}
          {...rest}
        >
          {decorated}
        </div>
      </ResizableContext.Provider>
    );
  },
});

/**
 * One pane of a `Resizable.Root`. Its size is driven by the group (`flex-grow` in percent), so
 * give it content that can shrink (`min-width: 0` is applied). Exposes `data-state`
 * (`"expanded" | "collapsed"`) and `data-size` for styling.
 *
 * Panels stay mounted while collapsed, so inner state is preserved.
 */
const ResizablePanel = createComponent<ResizablePanelProps, HTMLDivElement>({
  displayName: "Resizable.Panel",
  __kui: { groupSlot: "Resizable" },
  render: (
    {
      id,
      // Read by Root while collecting constraints; not used by the element itself.
      defaultSize,
      minSize,
      maxSize,
      collapsible,
      collapsedSize,
      onCollapseChange,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const ctx = useResizableContext("Resizable.Panel");
    const index = React.useContext(PanelIndexContext);
    const size = ctx.sizes[index] ?? 0;
    const panel = ctx.panels[index];
    const collapsed = panel ? isCollapsed(panel, size) : false;

    return (
      <div
        ref={ref}
        id={panelDomId(ctx.groupId, id)}
        data-panel-id={id}
        data-state={collapsed ? "collapsed" : "expanded"}
        data-size={size}
        className={resolveRecipe(theme.recipes.ResizablePanel, {}, className)}
        style={{ flexGrow: size, flexShrink: 1, flexBasis: 0, ...style }}
        {...rest}
      >
        {children}
      </div>
    );
  },
});

/**
 * Draggable divider between two panels. Pointer drag and keyboard resizing are built in:
 * Arrow keys along the axis (`step`), Shift+Arrow (`largeStep`), Home/End (left panel to
 * min/max), Enter or double-click (toggle collapse of an adjacent collapsible panel).
 *
 * Renders `role="separator"` with `aria-valuenow/min/max` for the panel before it.
 */
const ResizableHandle = createComponent<ResizableHandleProps, HTMLDivElement>({
  displayName: "Resizable.Handle",
  __kui: { groupSlot: "Resizable" },
  render: (
    {
      disabled: disabledProp,
      step = 1,
      largeStep = 10,
      className,
      style,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onKeyDown,
      onKeyUp,
      onDoubleClick,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();
    const ctx = useResizableContext("Resizable.Handle");
    const index = React.useContext(HandleIndexContext);
    const startPos = React.useRef<number | null>(null);
    const keyDirty = React.useRef(false);

    const horizontal = ctx.direction === "horizontal";
    const disabled = ctx.disabled || !!disabledProp;
    const left = ctx.panels[index];
    const right = ctx.panels[index + 1];
    const size = ctx.sizes[index] ?? 0;
    const dragging = ctx.draggingIndex === index;
    const canCollapse = !!(left?.collapsible || right?.collapsible);

    const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
      if (startPos.current === null) return;
      startPos.current = null;
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      ctx.endDrag();
    };

    return (
      <div
        ref={ref}
        role="separator"
        data-resizable-handle=""
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(size * 100) / 100}
        aria-valuemin={left ? (left.collapsible ? left.collapsedSize : left.minSize) : undefined}
        aria-valuemax={left?.maxSize}
        aria-controls={left ? panelDomId(ctx.groupId, left.id) : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        data-direction={ctx.direction}
        data-dragging={dragging ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        className={resolveRecipe(theme.recipes.ResizableHandle, { direction: ctx.direction }, className)}
        style={{ touchAction: horizontal ? "pan-y" : "pan-x", ...style }}
        onPointerDown={(e) => {
          onPointerDown?.(e);
          if (e.defaultPrevented || disabled || e.button !== 0 || !right) return;
          e.preventDefault();
          e.currentTarget.focus();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          startPos.current = horizontal ? e.clientX : e.clientY;
          ctx.beginDrag(index);
        }}
        onPointerMove={(e) => {
          onPointerMove?.(e);
          if (startPos.current === null) return;
          ctx.dragBy(index, (horizontal ? e.clientX : e.clientY) - startPos.current);
        }}
        onPointerUp={(e) => {
          onPointerUp?.(e);
          finishDrag(e);
        }}
        onPointerCancel={(e) => {
          onPointerCancel?.(e);
          finishDrag(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || disabled) return;
          const rtl = ctx.isRtl();
          const forward = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
          const back = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
          const amount = e.shiftKey ? largeStep : step;
          if (e.key === forward) ctx.keyboardStep(index, 1, amount);
          else if (e.key === back) ctx.keyboardStep(index, -1, amount);
          else if (e.key === "Home") ctx.jumpToBound(index, "min");
          else if (e.key === "End") ctx.jumpToBound(index, "max");
          else if (e.key === "Enter" && canCollapse) {
            e.preventDefault();
            ctx.toggleCollapse(index);
            return;
          } else return;
          e.preventDefault();
          keyDirty.current = true;
        }}
        onKeyUp={(e) => {
          onKeyUp?.(e);
          if (!keyDirty.current) return;
          keyDirty.current = false;
          ctx.commit();
        }}
        onDoubleClick={(e) => {
          onDoubleClick?.(e);
          if (e.defaultPrevented || disabled || !canCollapse) return;
          ctx.toggleCollapse(index);
        }}
        {...rest}
      />
    );
  },
});

export { ResizableRoot, ResizablePanel, ResizableHandle };
