"use client";

import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/action";
import {
  Container,
  FormField,
  Input,
  GuidedTour,
  useGuidedTour,
} from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";

const PLACEMENTS = ["top", "right", "bottom", "left"] as const;
type DemoPlacement = (typeof PLACEMENTS)[number];

/**
 * Starts (or restarts) the tour via context, since the Button has to live inside
 * `<GuidedTour>` to reach the context. Shows a spinner-ish label while resolving / running.
 */
function StartButton() {
  const { start, status } = useGuidedTour();
  const busy = status === "running" || status === "resolving";
  return (
    <Button
      size="sm"
      onClick={() => start()}
      disabled={busy}
      data-state={status}
    >
      {busy
        ? "Tour running…"
        : status === "idle"
          ? "Start tour"
          : "Restart tour"}
    </Button>
  );
}

export function GuidedTourDemo() {
  // --- Content controls -------------------------------------------------------
  const [contentOffset, setContentOffset] = useState(12);
  const [resolveTimeout, setResolveTimeout] = useState(5000);
  const [scrollIntoView, setScrollIntoView] = useState(true);
  const [secondPlacement, setSecondPlacement] =
    useState<DemoPlacement>("bottom");

  // --- Spotlight controls -----------------------------------------------------
  const [spotlightColor, setSpotlightColor] = useState("#000000");
  const [spotlightOpacity, setSpotlightOpacity] = useState(0.5);
  const [spotlightBlur, setSpotlightBlur] = useState(0);
  const [spotlightPadding, setSpotlightPadding] = useState(8);
  const [spotlightRadius, setSpotlightRadius] = useState(8);

  // --- Lifecycle log ----------------------------------------------------------
  const [lastEvent, setLastEvent] = useState("—");

  const code = useMemo(() => {
    const lines: string[] = [];

    lines.push(`<GuidedTour`);
    if (resolveTimeout !== 5000) {
      lines.push(`  resolveTimeout={${resolveTimeout}}`);
    }
    if (!scrollIntoView) {
      lines.push(`  scrollIntoView={false}`);
    }
    lines.push(`  onComplete={() => setLastEvent("completed")}`);
    lines.push(
      `  onDismiss={(i) => setLastEvent(\`dismissed at step \${i + 1}\`)}`,
    );
    lines.push(
      `  onStepChange={(i, step) => setLastEvent(\`step \${i + 1}: \${step.title ?? ""}\`)}`,
    );
    lines.push(`>`);

    // Spotlight
    const spotlightProps: string[] = [];
    if (spotlightColor !== "#000000") {
      spotlightProps.push(`color=${JSON.stringify(spotlightColor)}`);
    }
    if (spotlightOpacity !== 0.5) {
      spotlightProps.push(`opacity={${spotlightOpacity}}`);
    }
    if (spotlightBlur !== 0) {
      spotlightProps.push(`blur={${spotlightBlur}}`);
    }
    if (spotlightPadding !== 8) {
      spotlightProps.push(`padding={${spotlightPadding}}`);
    }
    if (spotlightRadius !== 8) {
      spotlightProps.push(`radius={${spotlightRadius}}`);
    }
    lines.push(
      spotlightProps.length
        ? `  <GuidedTour.Spotlight ${spotlightProps.join(" ")} />`
        : `  <GuidedTour.Spotlight />`,
    );

    // Content
    lines.push(
      contentOffset !== 12
        ? `  <GuidedTour.Content offset={${contentOffset}} />`
        : `  <GuidedTour.Content />`,
    );

    lines.push("");
    lines.push("  <StartButton />");
    lines.push("");

    // Steps
    lines.push(
      `  <GuidedTour.Step title="Profile" content="Your account info.">`,
    );
    lines.push(`    <ProfileCard />`);
    lines.push(`  </GuidedTour.Step>`);
    lines.push(
      secondPlacement !== "bottom"
        ? `  <GuidedTour.Step title="Filters" content="Narrow down the data." placement=${JSON.stringify(secondPlacement)}>`
        : `  <GuidedTour.Step title="Filters" content="Narrow down the data.">`,
    );
    lines.push(`    <Filters />`);
    lines.push(`  </GuidedTour.Step>`);
    lines.push(
      `  <GuidedTour.Step title="Results" content="The matching items." placement="top">`,
    );
    lines.push(`    <Results />`);
    lines.push(`  </GuidedTour.Step>`);
    lines.push(`</GuidedTour>`);

    return lines.join("\n");
  }, [
    spotlightColor,
    spotlightOpacity,
    spotlightBlur,
    spotlightPadding,
    spotlightRadius,
    contentOffset,
    resolveTimeout,
    scrollIntoView,
    secondPlacement,
  ]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, ["data-state", "data-guided-tour-step"]),
    [],
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-3">
        <FormField
          as={Input}
          label="resolveTimeout (ms)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "5000",
            value: resolveTimeout || "",
            onChange: (e) => setResolveTimeout(Number(e.target.value) || 0),
          }}
        />

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={scrollIntoView}
            onChange={(e) => setScrollIntoView(e.target.checked)}
            className="accent-kui-brand"
          />
          <span className="text-kui-text-muted">scrollIntoView</span>
        </label>

        <FormField
          as={Input}
          label="content offset (px)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "12",
            value: contentOffset || "",
            onChange: (e) => setContentOffset(Number(e.target.value) || 0),
          }}
        />

        <label className="flex flex-col gap-1 text-xs">
          <span className="text-kui-text-muted">2nd step placement</span>
          <select
            value={secondPlacement}
            onChange={(e) =>
              setSecondPlacement(e.target.value as DemoPlacement)
            }
            className="rounded-md border border-kui-border bg-kui-surface px-2 py-1.5 text-xs text-kui-text focus:outline-none focus:ring-1 focus:ring-kui-brand"
          >
            {PLACEMENTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <p className="mt-2 font-mono text-[11px] text-kui-text-muted">
          spotlight
        </p>

        <FormField
          as={Input}
          label="color"
          controlProps={{
            size: "sm",
            placeholder: "#000000",
            value: spotlightColor,
            onChange: (e) => setSpotlightColor(e.target.value),
          }}
        />

        <FormField
          as={Input}
          label="opacity (0–1)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "0.5",
            value: spotlightOpacity || "",
            onChange: (e) =>
              setSpotlightOpacity(
                Math.max(0, Math.min(1, Number(e.target.value) || 0)),
              ),
          }}
        />

        <FormField
          as={Input}
          label="blur (px)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "0",
            value: spotlightBlur || "",
            onChange: (e) => setSpotlightBlur(Number(e.target.value) || 0),
          }}
        />

        <FormField
          as={Input}
          label="padding (px)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "8",
            value: spotlightPadding || "",
            onChange: (e) => setSpotlightPadding(Number(e.target.value) || 0),
          }}
        />

        <FormField
          as={Input}
          label="radius (px)"
          controlProps={{
            size: "sm",
            kind: "number",
            placeholder: "8",
            value: spotlightRadius || "",
            onChange: (e) => setSpotlightRadius(Number(e.target.value) || 0),
          }}
        />
      </div>
    </Container>
  );

  const preview = (
    <GuidedTour
      resolveTimeout={resolveTimeout}
      scrollIntoView={scrollIntoView}
      onComplete={() => setLastEvent("completed")}
      onDismiss={(i) => setLastEvent(`dismissed at step ${i + 1}`)}
      onStepChange={(i, step) => {
        const title = typeof step.title === "string" ? step.title : "";
        setLastEvent(`step ${i + 1}${title ? `: ${title}` : ""}`);
      }}
    >
      <GuidedTour.Spotlight
        color={spotlightColor}
        opacity={spotlightOpacity}
        blur={spotlightBlur}
        padding={spotlightPadding}
        radius={spotlightRadius}
      />
      <GuidedTour.Content offset={contentOffset} showArrow />

      <div className="flex w-full flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <StartButton />
          <span
            className="max-w-40 truncate font-mono text-[11px] text-kui-text-muted"
            title={lastEvent}
          >
            {lastEvent}
          </span>
        </div>

        <GuidedTour.Step title="Profile" content="Your account info.">
          <div className="rounded-md border border-kui-border bg-kui-surface p-3 text-xs text-kui-text">
            Profile section
          </div>
        </GuidedTour.Step>

        <GuidedTour.Step
          title="Filters"
          content="Narrow down the data."
          placement={secondPlacement}
        >
          <div className="rounded-md border border-kui-border bg-kui-surface p-3 text-xs text-kui-text">
            Filters section
          </div>
        </GuidedTour.Step>

        <GuidedTour.Step
          title="Results"
          content="The matching items."
          placement="top"
        >
          <div className="rounded-md border border-kui-border bg-kui-surface p-3 text-xs text-kui-text">
            Results section
          </div>
        </GuidedTour.Step>
      </div>
    </GuidedTour>
  );

  return (
    <Playground
      title="GuidedTour"
      description="A step-by-step tour that spotlights one section at a time. Wrap sections in GuidedTour.Step (compound form) or pass a steps array (flat form). The spotlight dims and blurs everything else; the popover anchors beside each target, flips to stay on screen, and moves focus on each step."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[data-part='step'][data-state='active']"
    />
  );
}
