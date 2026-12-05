"use client";

import { Fragment, useCallback, useMemo, useState } from "react";
import { GripVertical } from "lucide-react";

import { Container, Resizable } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";
import { Chip } from "./shared/Chip";

type Mode = "group" | "box";
type Direction = "horizontal" | "vertical";
type Edge = "top" | "right" | "bottom" | "left";

const ALL_EDGES: Edge[] = ["top", "right", "bottom", "left"];
const PANEL_NAMES = ["Sidebar", "Main", "Details"];
const PANEL_HINTS = ["drag →", "drag ↔", "drag ←"];

export function ResizableDemo() {
  // ── Configuration ─────────────────────────────────────────────
  const [mode, setMode] = useState<Mode>("group");
  const [direction, setDirection] = useState<Direction>("horizontal");
  const [panelCount, setPanelCount] = useState(2);
  const [collapsible, setCollapsible] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [edges, setEdges] = useState<Edge[]>(["right", "bottom"]);

  // ── Preview readings ──────────────────────────────────────────
  const [liveSizes, setLiveSizes] = useState<number[] | null>(null);
  const [liveBoxSize, setLiveBoxSize] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const changePanelCount = (n: number) => {
    if (n === panelCount) return;
    setPanelCount(n);
    setLiveSizes(null);
  };

  const toggleEdge = (e: Edge) =>
    setEdges((prev) =>
      prev.includes(e) ? prev.filter((x) => x !== e) : [...prev, e],
    );

  // ── Attribute inspector ───────────────────────────────────────
  const getAttributes = useCallback(
    (el: HTMLElement | null) =>
      getAttrs(
        el,
        [
          "role",
          "data-resizable-handle",
          "data-resizable-box-handle",
          "data-direction",
          "data-dragging",
          "data-resizing",
          "data-disabled",
          "aria-orientation",
          "aria-valuenow",
          "aria-valuemin",
          "aria-valuemax",
          "aria-controls",
          "aria-label",
          "aria-disabled",
          "tabindex",
        ],
        [],
        undefined,
        ["cursor", "touch-action"],
      ),
    [],
  );

  // ── Code generation ───────────────────────────────────────────
  const code = useMemo(() => {
    const lines: string[] = [];

    if (mode === "group") {
      lines.push(
        `<Resizable.Root direction="${direction}"${disabled ? " disabled" : ""}>`,
      );
      for (let i = 0; i < panelCount; i++) {
        const id = String.fromCharCode(97 + i);
        const attrs = [
          `id="${id}"`,
          `minSize={${collapsible ? 15 : 5}}`,
          collapsible ? "collapsible" : null,
        ]
          .filter(Boolean)
          .join(" ");
        lines.push(`  <Resizable.Panel ${attrs}>`);
        lines.push(`    {/* ${PANEL_NAMES[i]} */}`);
        lines.push(`  </Resizable.Panel>`);
        if (i < panelCount - 1) lines.push(`  <Resizable.Handle />`);
      }
      lines.push(`</Resizable.Root>`);
    } else {
      lines.push(`<Resizable.Box`);
      lines.push(`  defaultSize={{ width: 320, height: 200 }}`);
      lines.push(`  minWidth={160}`);
      lines.push(`  minHeight={120}`);
      lines.push(`  edges={[${edges.map((e) => `"${e}"`).join(", ")}]}`);
      if (disabled) lines.push(`  disabled`);
      lines.push(`>`);
      lines.push(`  {/* content */}`);
      lines.push(`</Resizable.Box>`);
    }

    return lines.join("\n");
  }, [mode, direction, panelCount, collapsible, disabled, edges]);

  // ── Preview ───────────────────────────────────────────────────
  const preview = (
    <div className="relative flex min-h-90 w-full flex-col items-stretch justify-center overflow-hidden rounded-xl border border-kui-border bg-kui-surface-muted/40 p-4">
      {mode === "group" ? (
        <div className="h-72 w-full overflow-hidden rounded-lg border border-kui-border bg-kui-surface">
          <Resizable.Root
            key={`group-${panelCount}`}
            direction={direction}
            disabled={disabled}
            onSizesChange={setLiveSizes}
            className="h-full"
          >
            {Array.from({ length: panelCount }).map((_, i) => (
              <Fragment key={i}>
                {i > 0 && <Resizable.Handle />}
                <Resizable.Panel
                  id={String.fromCharCode(97 + i)}
                  minSize={collapsible ? 15 : 5}
                  collapsible={collapsible}
                  collapsedSize={0}
                >
                  <PanelFace name={PANEL_NAMES[i]} hint={PANEL_HINTS[i]} />
                </Resizable.Panel>
              </Fragment>
            ))}
          </Resizable.Root>
        </div>
      ) : (
        <div className="flex h-72 items-center justify-center">
          <Resizable.Box
            defaultSize={{ width: 320, height: 200 }}
            minWidth={160}
            minHeight={120}
            maxWidth={560}
            maxHeight={400}
            edges={edges}
            disabled={disabled}
            onResize={setLiveBoxSize}
            className="rounded-lg border-2 border-dashed border-kui-brand/40 bg-kui-surface shadow-sm"
          >
            <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-xs text-kui-text-muted">
              <GripVertical className="size-5 text-kui-brand/60" />
              <span>Drag an edge or corner to resize</span>
              <span className="font-mono text-[10px] text-kui-text-muted/70">
                {liveBoxSize
                  ? `${Math.round(liveBoxSize.width)} × ${Math.round(liveBoxSize.height)} px`
                  : "320 × 200 px"}
              </span>
            </div>
          </Resizable.Box>
        </div>
      )}

      <div className="absolute bottom-2 left-3 text-[10px] text-kui-text-muted">
        Interactive preview
        {mode === "group" && liveSizes && (
          <span className="ml-2 font-mono">
            [{liveSizes.map((s) => s.toFixed(1)).join(", ")}]
          </span>
        )}
      </div>
      <div className="absolute bottom-2 right-3 flex items-center gap-1.5 text-[10px] text-kui-text-muted">
        <span className="size-1.5 rounded-full bg-kui-success" />
        Live
      </div>
    </div>
  );

  // ── Controls ──────────────────────────────────────────────────
  const controls = (
    <Container>
      <div className="space-y-5">
        {/* Mode */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Mode</p>
            <p className="text-xs text-kui-text-muted">
              Switch between a panel group and a single resizable box.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip active={mode === "group"} onClick={() => setMode("group")}>
              panel group
            </Chip>
            <Chip active={mode === "box"} onClick={() => setMode("box")}>
              resizable box
            </Chip>
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Mode-specific options */}
        {mode === "group" ? (
          <section className="space-y-3">
            <div>
              <p className="text-sm font-medium text-kui-text">Group options</p>
              <p className="text-xs text-kui-text-muted">
                Direction, panel count, and collapsing behavior.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-kui-text-muted">Direction</p>
              <div className="flex flex-wrap gap-2">
                <Chip
                  active={direction === "horizontal"}
                  onClick={() => setDirection("horizontal")}
                >
                  horizontal
                </Chip>
                <Chip
                  active={direction === "vertical"}
                  onClick={() => setDirection("vertical")}
                >
                  vertical
                </Chip>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-kui-text-muted">Panel count</p>
              <div className="flex flex-wrap gap-2">
                <Chip
                  active={panelCount === 2}
                  onClick={() => changePanelCount(2)}
                >
                  2 panels
                </Chip>
                <Chip
                  active={panelCount === 3}
                  onClick={() => changePanelCount(3)}
                >
                  3 panels
                </Chip>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Chip
                active={collapsible}
                onClick={() => setCollapsible((v) => !v)}
              >
                collapsible
              </Chip>
            </div>
          </section>
        ) : (
          <section className="space-y-3">
            <div>
              <p className="text-sm font-medium text-kui-text">Box options</p>
              <p className="text-xs text-kui-text-muted">
                Pick which edges get a drag handle. Corners are added
                automatically.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-kui-text-muted">Edges</p>
              <div className="flex flex-wrap gap-2">
                {ALL_EDGES.map((e) => (
                  <Chip
                    key={e}
                    active={edges.includes(e)}
                    onClick={() => toggleEdge(e)}
                  >
                    {e}
                  </Chip>
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="h-px bg-kui-border" />

        {/* Interaction */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Interaction</p>
            <p className="text-xs text-kui-text-muted">
              Disable pointer and keyboard resizing.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip active={disabled} onClick={() => setDisabled((v) => !v)}>
              disabled
            </Chip>
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Preview state */}
        <section className="space-y-2">
          <div>
            <p className="text-sm font-medium text-kui-text">Preview state</p>
            <p className="text-xs text-kui-text-muted">
              Live readings from the interactive preview.
            </p>
          </div>
          {mode === "group" ? (
            <p className="text-xs text-kui-text-muted">
              Sizes:{" "}
              {liveSizes ? (
                <span className="font-mono text-kui-text">
                  [{liveSizes.map((s) => s.toFixed(1)).join(", ")}]%
                </span>
              ) : (
                <span>drag a handle</span>
              )}
            </p>
          ) : (
            <p className="text-xs text-kui-text-muted">
              Size:{" "}
              {liveBoxSize ? (
                <span className="font-mono text-kui-text">
                  {Math.round(liveBoxSize.width)} ×{" "}
                  {Math.round(liveBoxSize.height)} px
                </span>
              ) : (
                <span>drag an edge</span>
              )}
            </p>
          )}
        </section>
      </div>
    </Container>
  );

  return (
    <Playground
      title="Resizable"
      description="Split layouts and single-element resizing with pointer and keyboard support — no extra interaction library required."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector={
        mode === "group" ? "[role='separator']" : "[data-resizable-box-handle]"
      }
    />
  );
}

function PanelFace({ name, hint }: { name: string; hint: string }) {
  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-kui-text">{name}</p>
        <span className="size-1.5 rounded-full bg-kui-success" />
      </div>
      <p className="text-[10px] text-kui-text-muted">{hint}</p>
      <div className="flex-1 space-y-2 pt-1">
        <div className="h-2 w-3/4 rounded bg-kui-border/60" />
        <div className="h-2 w-1/2 rounded bg-kui-border/60" />
        <div className="h-2 w-5/6 rounded bg-kui-border/60" />
        <div className="h-2 w-2/3 rounded bg-kui-border/60" />
      </div>
    </div>
  );
}
