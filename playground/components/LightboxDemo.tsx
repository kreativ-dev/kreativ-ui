"use client";

import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/action";
import { Checkbox, Container, FormField, Input, LightBox } from "@/components";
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
    caption: "Alpine river flowing through the valley",
    thumbnail: "https://picsum.photos/id/1015/200/133",
  },
  {
    src: "https://picsum.photos/id/1019/1200/800",
    alt: "Forest path",
    caption: "A quiet forest path",
    thumbnail: "https://picsum.photos/id/1019/200/133",
  },
  {
    src: "https://picsum.photos/id/1016/1200/800",
    alt: "Canyon walls",
    caption: "Sunlit canyon walls",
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
    const lines: string[] = [
      "<LightBox",
      "  items={items}",
      "  open={open}",
      "  onOpenChange={setOpen}",
    ];

    if (label && label !== "Image viewer") {
      lines.push(`  label=${JSON.stringify(label)}`);
    }

    lines.push(">");

    const mediaProps: string[] = [];

    if (maxZoom !== 4) {
      mediaProps.push(`maxZoom={${maxZoom}}`);
    }

    if (zoomStep !== 0.5) {
      mediaProps.push(`zoomStep={${zoomStep}}`);
    }

    lines.push(
      mediaProps.length
        ? `  <LightBox.Media ${mediaProps.join(" ")} />`
        : "  <LightBox.Media />",
    );

    if (showControls) {
      lines.push(
        "  <LightBox.Controls>",
        "    <LightBox.Previous />",
        "    <LightBox.Next />",
        "    <LightBox.Close />",
        "  </LightBox.Controls>",
      );
    }

    if (showCounter) lines.push("  <LightBox.Counter />");
    if (showCaption) lines.push("  <LightBox.Caption />");

    if (showThumbnails) {
      lines.push("  <LightBox.ThumbnailStrip />");
    }

    lines.push("</LightBox>");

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
      <div className="flex flex-col gap-5">
        {/* General */}
        <section className="flex flex-col gap-3">
          <p className="text-sm font-semibold">General</p>

          <FormField
            as={Input}
            label="Accessible label"
            controlProps={{
              size: "sm",
              placeholder: "Image viewer",
              value: label,
              onChange: (e) => setLabel(e.target.value),
            }}
          />
        </section>

        {/* Zoom */}
        <section className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Zoom configuration</p>

          <FormField
            as={Input}
            label="Maximum zoom"
            controlProps={{
              size: "sm",
              kind: "number",
              value: maxZoom,
              min: 1,
              max: 10,
              onChange: (e) =>
                setMaxZoom(
                  Math.min(10, Math.max(1, Number(e.target.value) || 1)),
                ),
            }}
          />

          <FormField
            as={Input}
            label="Zoom step"
            controlProps={{
              size: "sm",
              kind: "number",
              value: zoomStep,
              min: 0.1,
              max: 2,
              step: 0.1,
              onChange: (e) =>
                setZoomStep(
                  Math.min(2, Math.max(0.1, Number(e.target.value) || 0.1)),
                ),
            }}
          />
        </section>

        {/* Visibility */}
        <section className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Visible elements</p>

          <Checkbox
            size="xs"
            checked={showControls}
            onChange={(e) => setShowControls(e.target.checked)}
            label="Navigation controls"
          />

          <Checkbox
            size="xs"
            checked={showCounter}
            onChange={(e) => setShowCounter(e.target.checked)}
            label="Image counter"
          />

          <Checkbox
            size="xs"
            checked={showCaption}
            onChange={(e) => setShowCaption(e.target.checked)}
            label="Image caption"
          />

          <Checkbox
            size="xs"
            checked={showThumbnails}
            onChange={(e) => setShowThumbnails(e.target.checked)}
            label="Thumbnail strip"
          />
        </section>
      </div>
    </Container>
  );

  const preview = (
    <div className="flex min-h-32 items-center justify-center">
      <Button size="sm" onClick={() => setOpen(true)}>
        Open LightBox
      </Button>

      <LightBox
        items={ITEMS}
        open={open}
        onOpenChange={setOpen}
        label={label.trim() || "Image viewer"}
      >
        <LightBox.Media maxZoom={maxZoom} zoomStep={zoomStep}>
          {showControls && (
            <LightBox.Controls>
              <LightBox.Previous />
              <LightBox.Next />
              <LightBox.Close />
            </LightBox.Controls>
          )}
        </LightBox.Media>

        {showCounter && <LightBox.Counter />}
        {showCaption && <LightBox.Caption />}
        {showThumbnails && <LightBox.ThumbnailStrip />}
      </LightBox>
    </div>
  );

  return (
    <Playground
      title="LightBox"
      description="A fullscreen media viewer with image navigation, zooming, panning, captions and thumbnails. Use arrow keys to navigate, + / - to zoom, 0 to reset, and drag to pan when zoomed."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="button"
    />
  );
}
