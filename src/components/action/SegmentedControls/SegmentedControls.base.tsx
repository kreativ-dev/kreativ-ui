"use client";

import * as React from "react";
import { composeRefs } from "@splenddev/kreativ-core";
import { useSizeStyle } from "@splenddev/kreativ-core/hooks";
import { createComponent } from "@splenddev/kreativ-core/utils";
import {
  SegmentedControlsContext,
  useSegmentedControlsContext,
} from "./SegmentedControls.context";
import { useSegmentedControlsRecipe } from "./SegmentedControls.recipe";
import type {
  SegmentedControlsItemProps,
  SegmentedControlsRootProps,
} from "./SegmentedControls.types";
import { useOptionalFormField } from "@/components/forms/FormField/FormField.context";
import { ScrollArea } from "@/components/layout/ScrollArea";

/**
 * Renders the group wrapper, owns controlled/uncontrolled selection state,
 * and hosts the sliding active-item indicator.
 *
 * Renders a single-row track internally via `ScrollArea` (`direction="horizontal"`)
 * so overflowing items scroll instead of wrapping — the locked v1 behavior.
 * The active item is scrolled into view on every selection change, whether
 * that change came from a click or an arrow-key move.
 */
function renderSegmentedControlsRoot(
  props: SegmentedControlsRootProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    disabled: disabledProp,
    size = "md",
    fullWidth,
    motion = true,
    name,
    className,
    children,
    ...rest
  } = props;

  const field = useOptionalFormField();

  const disabled = disabledProp ?? field?.disabled ?? false;

  const [value, setValueState] = React.useState<string | undefined>(
    valueProp ?? defaultValue,
  );
  const isControlled = valueProp !== undefined;
  const currentValue = isControlled ? valueProp : value;

  const itemRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const trackRef = React.useRef<HTMLDivElement>(null);
  const activeRef = React.useRef<HTMLDivElement>(null);
  const scrollIntoViewRef = React.useRef<((el: HTMLElement) => void) | null>(
    null,
  );

  const setValue = React.useCallback(
    (next: string) => {
      if (!isControlled) setValueState(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const registerItem = React.useCallback(
    (itemValue: string, el: HTMLButtonElement | null) => {
      if (el) itemRefs.current.set(itemValue, el);
      else itemRefs.current.delete(itemValue);
    },
    [],
  );

  // Position the sliding indicator off the active item's bounding box.
  // Indicator math stays 2D-free (left/width only) — every item is
  // guaranteed single-row by the ScrollArea composition below.
  const measureIndicator = React.useCallback(() => {
    const indicator = activeRef.current;
    const track = trackRef.current;
    if (!indicator || !track || currentValue === undefined) {
      if (indicator) indicator.style.opacity = "0";
      return;
    }
    const itemEl = itemRefs.current.get(currentValue);
    if (!itemEl) {
      indicator.style.opacity = "0";
      return;
    }
    const trackRect = track.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();
    indicator.style.opacity = "1";
    indicator.style.width = `${itemRect.width}px`;
    indicator.style.transform = `translateX(${itemRect.left - trackRect.left}px)`;

    scrollIntoViewRef.current?.(itemEl);
  }, [currentValue]);

  React.useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator, children]);

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(() => measureIndicator());
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureIndicator]);

  const { style: sizeStyle } = useSizeStyle(size, false, "segmented", {
    includeWidth: false,
  });

  const rootClassName = useSegmentedControlsRecipe(
    "SegmentedControlsRoot",
    className,
    { fullWidth, disabled, invalid: field?.invalid },
  );
  const trackClassName = useSegmentedControlsRecipe("SegmentedControlsTrack");
  const indicatorClassName = useSegmentedControlsRecipe(
    "SegmentedControlsIndicator",
    undefined,
    { motion },
  );

  return (
    <SegmentedControlsContext.Provider
      value={{
        value: currentValue,
        setValue,
        disabled,
        size,
        motion,
        name,
        registerItem,
        activeRef,
      }}
    >
      <div
        ref={ref}
        role="radiogroup"
        aria-label={props["aria-label"]}
        aria-disabled={disabled || undefined}
        className={rootClassName}
        style={sizeStyle}
        {...rest}
      >
        <ScrollArea direction="horizontal" className="w-full">
          <div ref={trackRef} className={trackClassName}>
            <div
              ref={activeRef}
              aria-hidden
              className={indicatorClassName}
              style={{ opacity: 0, willChange: "transform, width" }}
            />
            {children}
          </div>
        </ScrollArea>
      </div>
    </SegmentedControlsContext.Provider>
  );
}

/**
 * One selectable segment. Reads/writes selection through
 * `SegmentedControls.Root`'s context rather than owning any state itself.
 *
 * Keyboard model (open follow-up per the locked spec, not yet finalized):
 * Arrow keys currently move focus AND selection together (native-segmented
 * -control behavior). Revisit if a menu-like focus-only model is preferred.
 */
function renderSegmentedControlsItem(
  props: SegmentedControlsItemProps,
  ref: React.ForwardedRef<HTMLButtonElement>,
) {
  const {
    value,
    disabled: itemDisabled,
    icon,
    className,
    children,
    onKeyDown,
    ...rest
  } = props;
  const ctx = useSegmentedControlsContext("Item");

  const selected = ctx.value === value;
  const disabled = ctx.disabled || itemDisabled;

  const itemClassName = useSegmentedControlsRecipe(
    "SegmentedControlsItem",
    className,
    { selected },
  );

  const innerRef = React.useRef<HTMLButtonElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;

    const siblings = Array.from(
      e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
        "[data-kui-segmented-item]",
      ) ?? [],
    );
    const currentIndex = siblings.indexOf(e.currentTarget);
    if (currentIndex === -1) return;

    const dir = e.key === "ArrowRight" ? 1 : -1;
    let nextIndex = currentIndex;
    for (let i = 0; i < siblings.length; i++) {
      nextIndex = (nextIndex + dir + siblings.length) % siblings.length;
      if (!siblings[nextIndex].disabled) break;
    }
    const nextEl = siblings[nextIndex];
    const nextValue = nextEl?.dataset.kuiSegmentedValue;
    if (nextValue) {
      nextEl.focus();
      ctx.setValue(nextValue);
    }
    e.preventDefault();
  };

  return (
    <button
      ref={composeRefs(ref, innerRef, (el) => ctx.registerItem(value, el))}
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      data-kui-segmented-item
      data-kui-segmented-value={value}
      data-state={selected ? "active" : "inactive"}
      name={ctx.name}
      onClick={(e) => {
        rest.onClick?.(e);
        if (!disabled) ctx.setValue(value);
      }}
      onKeyDown={handleKeyDown}
      className={itemClassName}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export const SegmentedControlsRoot = createComponent<
  SegmentedControlsRootProps,
  HTMLDivElement
>({
  displayName: "SegmentedControls.Root",
  __kui: {
    role: "formControl",
    formControl: "single",
    supports: { disabled: true, invalid: true, required: false },
    editableProps: [
      { prop: "size", group: "Appearance", label: "Size" },
      { prop: "fullWidth", group: "Layout", label: "Full width" },
      { prop: "motion", group: "State", label: "Animate indicator" },
    ],
    sizeProp: { prop: "size" },
  },
  render: renderSegmentedControlsRoot,
});

export const SegmentedControlsItem = createComponent<
  SegmentedControlsItemProps,
  HTMLButtonElement
>({
  displayName: "SegmentedControls.Item",
  __kui: {
    groupSlot: "SegmentedControls",
  },
  render: renderSegmentedControlsItem,
});
