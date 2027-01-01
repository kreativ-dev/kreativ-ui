"use client";

import { useCallback, useMemo, useState } from "react";

import { Checkbox, Container, FormField, Input, Marquee } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";

const ITEMS = [
  { label: "Design", className: "bg-kui-brand/15 text-kui-brand" },
  { label: "Engineering", className: "bg-kui-info/15 text-kui-info" },
  { label: "Product", className: "bg-kui-success/15 text-kui-success" },
  { label: "Research", className: "bg-kui-warning/15 text-kui-warning" },
  {
    label: "Marketing",
    className: "bg-kui-destructive/15 text-kui-destructive",
  },
];

export function MarqueeDemo() {
  const [vertical, setVertical] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [speed, setSpeed] = useState(40);
  const [repeat, setRepeat] = useState(2);
  const [pauseOnHover, setPauseOnHover] = useState(true);
  const [gap, setGap] = useState(16);
  const [fade, setFade] = useState(true);

  const code = useMemo(() => {
    const lines: string[] = [];
    lines.push(`<Marquee`);
    if (vertical) lines.push(`  vertical`);
    if (reverse) lines.push(`  reverse`);
    if (speed !== 40) lines.push(`  speed={${speed}}`);
    if (repeat !== 2) lines.push(`  repeat={${repeat}}`);
    if (!pauseOnHover) lines.push(`  pauseOnHover={false}`);
    if (gap !== 16) lines.push(`  gap={${gap}}`);
    if (!fade) lines.push(`  fade={false}`);
    lines.push(`>`);
    lines.push(`  <Pill>Design</Pill>`);
    lines.push(`  <Pill>Engineering</Pill>`);
    lines.push(`  <Pill>Product</Pill>`);
    lines.push(`</Marquee>`);
    return lines.join("\n");
  }, [vertical, reverse, speed, repeat, pauseOnHover, gap, fade]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, ["data-vertical", "data-pause-on-hover", "data-fade"]),
    [],
  );

  const content = ITEMS.map((item, i) => (
    <span
      key={i}
      className={`inline-flex shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-medium ${item.className}`}
    >
      {item.label}
    </span>
  ));

  const preview = (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-kui-text-muted">speed</span>
        <span className="font-mono text-[11px] text-kui-brand">
          {speed}px/s
        </span>
      </div>

      <Marquee
        vertical={vertical}
        reverse={reverse}
        speed={speed}
        repeat={repeat}
        pauseOnHover={pauseOnHover}
        gap={gap}
        fade={fade}
        className={`rounded-md border border-kui-border${vertical ? " h-40" : ""}`}
      >
        {content}
      </Marquee>
    </div>
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-3">
        <Checkbox
          label="vertical"
          checked={vertical}
          onChange={(e) => setVertical(e.target.checked)}
          size="xs"
        />

        <Checkbox
          label="reverse"
          checked={reverse}
          onChange={(e) => setReverse(e.target.checked)}
          size="xs"
        />

        <FormField
          as={Input}
          label="speed (px/s)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "40",
            value: speed || "",
            onChange: (e) =>
              setSpeed(Math.max(1, Number(e.target.value) || 40)),
          }}
        />

        <FormField
          as={Input}
          label="repeat"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "2",
            value: repeat || "",
            onChange: (e) =>
              setRepeat(Math.max(2, Number(e.target.value) || 2)),
          }}
        />

        <Checkbox
          label="pauseOnHover"
          checked={pauseOnHover}
          onChange={(e) => setPauseOnHover(e.target.checked)}
          size="xs"
        />

        <FormField
          as={Input}
          label="gap (px)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "16",
            value: gap || "",
            onChange: (e) => setGap(Number(e.target.value) || 16),
          }}
        />

        <Checkbox
          label="fade"
          checked={fade}
          onChange={(e) => setFade(e.target.checked)}
          size="xs"
        />
      </div>
    </Container>
  );

  return (
    <Playground
      title="Marquee"
      description="Scrolls its children continuously along one axis for a ticker or logo-wall effect. Content is duplicated internally (repeat) to form a seamless loop and duplicated copies are hidden from assistive tech. Speed is expressed in px/s and converted to a CSS animation duration from the measured segment size. Hovering pauses the scroll when pauseOnHover is on."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[data-kui-marquee]"
    />
  );
}
