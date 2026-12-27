"use client";

import * as React from "react";
import { createComponent } from "@splenddev/kreativ-core/utils";
import {
  SegmentedControlsRoot,
  SegmentedControlsItem,
} from "./SegmentedControls.base";
import type { SegmentedControlsProps } from "./SegmentedControls.types";

/**
 * Flat sugar over the compound `SegmentedControls.Root`/`.Item` structure.
 *
 * ```tsx
 * <SegmentedControls
 *   value={view}
 *   onValueChange={setView}
 *   options={[
 *     { label: "Day", value: "day" },
 *     { label: "Week", value: "week" },
 *     { label: "Month", value: "month" },
 *   ]}
 * />
 * ```
 *
 * Equivalent compound form, for custom per-item content:
 *
 * ```tsx
 * <SegmentedControls.Root value={view} onValueChange={setView}>
 *   <SegmentedControls.Item value="day">Day</SegmentedControls.Item>
 *   <SegmentedControls.Item value="week">Week</SegmentedControls.Item>
 *   <SegmentedControls.Item value="month">Month</SegmentedControls.Item>
 * </SegmentedControls.Root>
 * ```
 */
function renderSegmentedControls(
  props: SegmentedControlsProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const { options, ...rootProps } = props;

  return (
    <SegmentedControlsRoot ref={ref} {...rootProps}>
      {options.map((option) => (
        <SegmentedControlsItem
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          icon={option.icon}
        >
          {option.label}
        </SegmentedControlsItem>
      ))}
    </SegmentedControlsRoot>
  );
}

const SegmentedControlsFlat = createComponent<
  SegmentedControlsProps,
  HTMLDivElement
>({
  displayName: "SegmentedControls",
  __kui: {
    role: "formControl",
    formControl: "single",
    supports: { disabled: true, invalid: true, required: false },
    editableProps: [
      { prop: "size", group: "Appearance", label: "Size" },
      { prop: "fullWidth", group: "Layout", label: "Full width" },
      { prop: "motion", group: "State", label: "Animate indicator" },
      { prop: "options", group: "Content", label: "Options" },
    ],
    sizeProp: { prop: "size" },
  },
  render: renderSegmentedControls,
});

export const SegmentedControls = Object.assign(SegmentedControlsFlat, {
  Root: SegmentedControlsRoot,
  Item: SegmentedControlsItem,
});

export type {
  SegmentedControlsProps,
  SegmentedControlsOption,
  SegmentedControlsRootProps,
  SegmentedControlsItemProps,
} from "./SegmentedControls.types";
