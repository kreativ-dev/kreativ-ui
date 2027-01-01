"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import {
  Checkbox,
  Container,
  FormField,
  Select,
  BreakpointGate,
} from "@/components";

import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";
import { BaseBreakpoint } from "@splenddev/kreativ-core";
import { breakpointOrder } from "@/theme/breakpoints";

type ConditionMode = "only" | "above" | "below" | "matches";

export function BreakpointGateDemo() {
  const [mode, setMode] = useState<ConditionMode>("matches");
  const [onlyValue, setOnlyValue] = useState<BaseBreakpoint>("md");
  const [aboveValue, setAboveValue] = useState<BaseBreakpoint>("md");
  const [belowValue, setBelowValue] = useState<BaseBreakpoint>("md");

  const [matchesBase, setMatchesBase] = useState(false);
  const [matchesMd, setMatchesMd] = useState(true);

  const [frameWidth, setFrameWidth] = useState(600);
  const dragStateRef = useRef<{ startX: number; startWidth: number } | null>(
    null,
  );

  const onDragStart = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      dragStateRef.current = { startX: e.clientX, startWidth: frameWidth };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [frameWidth],
  );

  const onDragMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    const delta = e.clientX - dragStateRef.current.startX;
    const next = Math.min(
      1280,
      Math.max(240, dragStateRef.current.startWidth + delta),
    );
    setFrameWidth(next);
  }, []);

  const onDragEnd = useCallback(() => {
    dragStateRef.current = null;
  }, []);

  const conditionProps = useMemo(() => {
    switch (mode) {
      case "only":
        return { only: onlyValue };
      case "above":
        return { above: aboveValue };
      case "below":
        return { below: belowValue };
      case "matches":
        return { matches: { base: matchesBase, md: matchesMd } };
    }
  }, [mode, onlyValue, aboveValue, belowValue, matchesBase, matchesMd]);

  const code = useMemo(() => {
    const propsStr =
      mode === "only"
        ? `only="${onlyValue}"`
        : mode === "above"
          ? `above="${aboveValue}"`
          : mode === "below"
            ? `below="${belowValue}"`
            : `matches={{ base: ${matchesBase}, md: ${matchesMd} }}`;

    return [
      "<BreakpointGate.Root>",
      `  <BreakpointGate.When ${propsStr}>`,
      "    <YourContent />",
      "  </BreakpointGate.When>",
      "</BreakpointGate.Root>",
    ].join("\n");
  }, [mode, onlyValue, aboveValue, belowValue, matchesBase, matchesMd]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(el, [], [], undefined, ["display", "visibility"]),
    [],
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Condition</p>

          <div className="flex flex-col gap-1.5">
            {(["only", "above", "below", "matches"] as const).map((m) => (
              <label key={m} className="flex items-center gap-2 text-xs">
                <input
                  type="radio"
                  name="bpgate-mode"
                  checked={mode === m}
                  onChange={() => setMode(m)}
                />
                <span className="font-mono">{m}</span>
              </label>
            ))}
          </div>

          {mode === "only" && (
            <FormField label="Breakpoint">
              <FormField.Control>
                <Select
                  value={onlyValue as BaseBreakpoint}
                  onValueChange={(value) =>
                    setOnlyValue(value as BaseBreakpoint)
                  }
                  options={breakpointOrder}
                />
              </FormField.Control>
            </FormField>
          )}

          {mode === "above" && (
            <FormField label="Above (inclusive)">
              <FormField.Control>
                <Select
                  value={aboveValue as BaseBreakpoint}
                  onValueChange={(value) =>
                    setAboveValue(value as BaseBreakpoint)
                  }
                  options={breakpointOrder}
                />
              </FormField.Control>
            </FormField>
          )}

          {mode === "below" && (
            <FormField label="Below (exclusive)">
              <FormField.Control>
                <Select
                  value={belowValue as BaseBreakpoint}
                  onValueChange={(value) =>
                    setBelowValue(value as BaseBreakpoint)
                  }
                  options={breakpointOrder}
                />
              </FormField.Control>
            </FormField>
          )}

          {mode === "matches" && (
            <div className="flex flex-col gap-2">
              <Checkbox
                size="xs"
                checked={matchesBase}
                onChange={(e) => setMatchesBase(e.target.checked)}
                label="Visible at base"
              />
              <Checkbox
                size="xs"
                checked={matchesMd}
                onChange={(e) => setMatchesMd(e.target.checked)}
                label="Visible at md+"
              />
            </div>
          )}
        </section>

        <section className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Preview frame</p>
          <p className="text-xs text-kui-text-muted">
            Drag the preview's right edge to simulate a real viewport resize —
            BreakpointGate reacts to this via its own generated CSS media
            queries, not JavaScript, so there is no re-render when you drag.
          </p>
          <p className="font-mono text-xs text-kui-brand">{frameWidth}px</p>
        </section>
      </div>
    </Container>
  );

  const preview = (
    <div className="flex justify-center">
      <div
        style={{ width: frameWidth }}
        className="relative rounded-lg border border-dashed border-kui-border bg-kui-surface-sunken p-6 transition-[width] duration-75"
      >
        <BreakpointGate.Root>
          <BreakpointGate.When {...conditionProps}>
            <div className="rounded-md bg-kui-brand px-4 py-3 text-center text-sm font-medium text-kui-brand-fg">
              Visible at this width
            </div>
          </BreakpointGate.When>
        </BreakpointGate.Root>

        <div
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          className="absolute -right-1.5 top-1/2 h-10 w-3 -translate-y-1/2 cursor-ew-resize rounded-full bg-kui-border"
          aria-hidden
        />
      </div>
    </div>
  );

  return (
    <Playground
      title="BreakpointGate"
      description="Shows or hides content at specific breakpoints using generated CSS media queries — no resize listeners, no re-renders, no hydration mismatch. Drag the preview frame to see it react."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[class*='bpgate']"
    />
  );
}
