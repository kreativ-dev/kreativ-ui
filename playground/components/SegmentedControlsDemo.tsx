"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, Heart, Star } from "lucide-react";

import {
  Checkbox,
  Container,
  FormField,
  Input,
  SegmentedControls,
  Select,
} from "@/components";
import type { SegmentedControlsOption } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";

const SIZES = ["sm", "md", "lg"] as const;
type DemoSize = (typeof SIZES)[number];

// Decorative icons cycled across options when "show icons" is on. Kept
// abstract so they don't imply specific meanings as users rename options.
const ICONS = [
  <Star size={14} key="star" aria-hidden="true" />,
  <Heart size={14} key="heart" aria-hidden="true" />,
  <Bell size={14} key="bell" aria-hidden="true" />,
];

function parseOptions(
  input: string,
  showIcons: boolean,
): SegmentedControlsOption[] {
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((label, i) => ({
      label,
      value: label.toLowerCase().replace(/\s+/g, "-"),
      icon: showIcons ? ICONS[i % ICONS.length] : undefined,
    }));
}

export function SegmentedControlsDemo() {
  const [optionsInput, setOptionsInput] = useState("Day, Week, Month");
  const [label, setLabel] = useState("Time range");
  const [size, setSize] = useState<DemoSize>("md");
  const [fullWidth, setFullWidth] = useState(false);
  const [motion, setMotion] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [showIcons, setShowIcons] = useState(false);
  const [compound, setCompound] = useState(false);

  const parsedOptions = useMemo(
    () => parseOptions(optionsInput, showIcons),
    [optionsInput, showIcons],
  );

  const [value, setValue] = useState("day");

  // Keep the controlled value valid when options change underneath it.
  useEffect(() => {
    if (
      parsedOptions.length > 0 &&
      !parsedOptions.some((o) => o.value === value)
    ) {
      setValue(parsedOptions[0].value);
    }
  }, [parsedOptions, value]);

  const code = useMemo(() => {
    const lines: string[] = [];

    const rootProps = (indent: string): string[] => {
      const props: string[] = [];
      if (size !== "md") props.push(`${indent}size="${size}"`);
      if (fullWidth) props.push(`${indent}fullWidth`);
      if (!motion) props.push(`${indent}motion={false}`);
      if (disabled) props.push(`${indent}disabled`);
      if (label) props.push(`${indent}aria-label="${label}"`);
      props.push(`${indent}value={value}`);
      props.push(`${indent}onValueChange={setValue}`);
      return props;
    };

    if (compound) {
      lines.push(`<SegmentedControls.Root`);
      lines.push(...rootProps("  "));
      lines.push(`>`);
      parsedOptions.forEach((opt) => {
        const itemProps = [`value="${opt.value}"`];
        if (opt.icon) itemProps.push(`icon={<… />}`);
        lines.push(`  <SegmentedControls.Item ${itemProps.join(" ")}>`);
        lines.push(`    ${opt.label}`);
        lines.push(`  </SegmentedControls.Item>`);
      });
      lines.push(`</SegmentedControls.Root>`);
    } else {
      lines.push(`<SegmentedControls`);
      lines.push(`  options={[`);
      parsedOptions.forEach((opt, i) => {
        const comma = i < parsedOptions.length - 1 ? "," : "";
        const parts = [`label: "${opt.label}"`, `value: "${opt.value}"`];
        if (opt.icon) parts.push(`icon: <… />`);
        lines.push(`    { ${parts.join(", ")} }${comma}`);
      });
      lines.push(`  ]}`);
      lines.push(...rootProps("  "));
      lines.push(`/>`);
    }

    return lines.join("\n");
  }, [
    parsedOptions,
    size,
    fullWidth,
    motion,
    disabled,
    compound,
    label,
    value,
  ]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, [
        "role",
        "aria-checked",
        "data-state",
        "data-kui-segmented-value",
      ]),
    [],
  );

  const preview = (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-kui-text-muted">value</span>
        <span className="font-mono text-[11px] text-kui-brand">{value}</span>
      </div>

      {compound ? (
        <SegmentedControls.Root
          value={value}
          onValueChange={setValue}
          size={size}
          fullWidth={fullWidth}
          motion={motion}
          disabled={disabled}
          aria-label={label || undefined}
        >
          {parsedOptions.map((opt) => (
            <SegmentedControls.Item
              key={opt.value}
              value={opt.value}
              icon={opt.icon}
            >
              {opt.label}
            </SegmentedControls.Item>
          ))}
        </SegmentedControls.Root>
      ) : (
        <SegmentedControls
          options={parsedOptions}
          value={value}
          onValueChange={setValue}
          size={size}
          fullWidth={fullWidth}
          motion={motion}
          disabled={disabled}
          aria-label={label || undefined}
        />
      )}
    </div>
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-3">
        <FormField
          as={Input}
          label="options (comma-separated)"
          controlProps={{
            size: "sm",
            placeholder: "Day, Week, Month",
            value: optionsInput,
            onChange: (e) => setOptionsInput(e.target.value),
          }}
        />

        <FormField
          as={Input}
          label="aria-label"
          controlProps={{
            size: "sm",
            placeholder: "Time range",
            value: label,
            onChange: (e) => setLabel(e.target.value),
          }}
        />

        <Select
          value={size}
          onValueChange={(v) => setSize(v as DemoSize)}
          size="sm"
          options={SIZES.map((s) => ({ label: s, value: s }))}
          label="size"
        />

        <Checkbox
          label="fullWidth"
          checked={fullWidth}
          onChange={(e) => setFullWidth(e.target.checked)}
          size="xs"
        />

        <Checkbox
          label="motion"
          checked={motion}
          onChange={(e) => setMotion(e.target.checked)}
          size="xs"
        />

        <Checkbox
          label="disabled"
          checked={disabled}
          onChange={(e) => setDisabled(e.target.checked)}
          size="xs"
        />

        <Checkbox
          label="show icons"
          checked={showIcons}
          onChange={(e) => setShowIcons(e.target.checked)}
          size="xs"
        />

        <Checkbox
          label="compound API (Root + Items)"
          checked={compound}
          onChange={(e) => setCompound(e.target.checked)}
          size="xs"
        />
      </div>
    </Container>
  );

  return (
    <Playground
      title="SegmentedControls"
      description="A single-select control with a sliding active-item indicator. Flat API takes an options array; the compound form (SegmentedControls.Root + .Item) lets you supply custom per-item content such as icons. Arrow keys move focus and selection together; the active item scrolls into view and items never wrap — the track scrolls horizontally when they overflow."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[data-kui-segmented-item][aria-checked='true']"
    />
  );
}
