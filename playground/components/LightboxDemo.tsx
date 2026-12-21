"use client";

import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/action";
import { Container, FormField, Input, LightBox } from "@/components";
import type { LightBoxItem } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";

const ITEMS: LightBoxItem[] = [
  {
    src: "https://picsum.photos/id/1018/1200/800",
    alt: "Mountain landscape",
    caption: "Mountain landscape at sunrise",
    thumbnail: "https://picsum.photos/id/1018/200/133",
  },
  {
    src: "https://picsum.photos/id/1015/1200/800",
    alt: "River through valley",
    caption: "Alpine river",
    thumbnail: "https://picsum.photos/id/1015/200/133",
  },
  {
    src: "https://picsum.photos/id/1019/1200/800",
    alt: "Forest path",
    thumbnail: "https://picsum.photos/id/1019/200/133",
  },
  {
    src: "https://picsum.photos/id/1016/1200/800",
    alt: "Canyon walls",
    caption: "Sunlit canyon",
    thumbnail: "https://picsum.photos/id/1016/200/133",
  },
];

export function LightBoxDemo() {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("Image viewer");
  const [maxZoom, setMaxZoom] = useState(4);
  const [zoomStep, setZoomStep] = useState(0.5);
  const [showControls, setShowControls] = useState(true);
  const [showCounter, setShowCounter] = useState(true);
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [showCaption, setShowCaption] = useState(true);

  const code = useMemo(() => {
    const lines: string[] = [];
    lines.push(`<LightBox`);
    lines.push(`  items={items}`);
    lines.push(`  open={open}`);
    lines.push(`  onOpenChange={setOpen}`);
    if (label && label !== "Image viewer") {
      lines.push(`  label=${JSON.stringify(label)}`);
    }
    lines.push(`>`);

    const mediaProps: string[] = [];
    if (maxZoom !== 4) mediaProps.push(`maxZoom={${maxZoom}}`);
    if (zoomStep !== 0.5) mediaProps.push(`zoomStep={${zoomStep}}`);
    lines.push(
      mediaProps.length
        ? `  <LightBox.Media ${mediaProps.join(" ")} />`
        : `  <LightBox.Media />`,
    );

    if (showControls) {
      lines.push(`  <LightBox.Controls>`);
      lines.push(`    <LightBox.Previous />`);
      lines.push(`    <LightBox.Next />`);
      lines.push(`    <LightBox.Close />`);
      lines.push(`  </LightBox.Controls>`);
    }
    if (showCounter) lines.push(`  <LightBox.Counter />`);
    if (showThumbnails) lines.push(`  <LightBox.ThumbnailStrip />`);
    if (showCaption) lines.push(`  <LightBox.Caption />`);
    lines.push(`</LightBox>`);
    return lines.join("\n");
  }, [
    label,
    maxZoom,
    zoomStep,
    showControls,
    showCounter,
    showThumbnails,
    showCaption,
  ]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, ["data-state", "aria-label", "type"]),
    [],
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-3">
        <FormField
          as={Input}
          label="label"
          controlProps={{
            size: "sm",
            placeholder: "Image viewer",
            value: label,
            onChange: (e) => setLabel(e.target.value),
          }}
        />

        <FormField
          as={Input}
          label="maxZoom"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "4",
            value: maxZoom || "",
            onChange: (e) => setMaxZoom(Number(e.target.value) || 4),
          }}
        />

        <FormField
          as={Input}
          label="zoomStep"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "0.5",
            value: zoomStep || "",
            onChange: (e) => setZoomStep(Number(e.target.value) || 0.5),
          }}
        />

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={showControls}
            onChange={(e) => setShowControls(e.target.checked)}
            className="accent-kui-brand"
          />
          <span className="text-kui-text-muted">show controls</span>
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={showCounter}
            onChange={(e) => setShowCounter(e.target.checked)}
            className="accent-kui-brand"
          />
          <span className="text-kui-text-muted">show counter</span>
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={showThumbnails}
            onChange={(e) => setShowThumbnails(e.target.checked)}
            className="accent-kui-brand"
          />
          <span className="text-kui-text-muted">show thumbnails</span>
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={showCaption}
            onChange={(e) => setShowCaption(e.target.checked)}
            className="accent-kui-brand"
          />
          <span className="text-kui-text-muted">show caption</span>
        </label>
      </div>
    </Container>
  );

  const preview = (
    <div className="flex min-h-28 w-full items-center justify-center">
      <Button
        size="sm"
        onClick={() => setOpen(true)}
        data-state={open ? "open" : "closed"}
      >
        Open LightBox
      </Button>

      <LightBox
        items={ITEMS}
        open={open}
        onOpenChange={setOpen}
        label={label || "Image viewer"}
      >
        <LightBox.Media maxZoom={maxZoom} zoomStep={zoomStep} />

        {showControls && (
          <LightBox.Controls>
            <LightBox.Previous />
            <LightBox.Next />
            <LightBox.Close />
          </LightBox.Controls>
        )}

        {showCounter && <LightBox.Counter />}
        {showThumbnails && <LightBox.ThumbnailStrip />}
        {showCaption && <LightBox.Caption />}
      </LightBox>
    </div>
  );

  return (
    <Playground
      title="LightBox"
      description="A fullscreen media viewer built on Dialog. Arrow keys / Home / End navigate; LightBox.Media adds zoom (+ / - / 0, wheel, double-click) and pan (drag while zoomed)."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="button"
    />
  );
}