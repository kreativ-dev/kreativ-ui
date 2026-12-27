"use client";

import { useCallback, useMemo, useState } from "react";

import { Container, Shape } from "@/components";
import type { ShapeInput, ShapePreset } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";
import { Chip } from "./shared/Chip";
import { cn } from "@/utils";

type PresetName =
  | "circle"
  | "ellipse"
  | "triangle"
  | "square"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "heptagon"
  | "octagon"
  | "star"
  | "blob";

type ShapeMode = PresetName | "custom-polygon" | "custom-star";
type Aspect = "square" | "wide" | "tall";
type Tier = "ellipse" | "clip-path" | "svg";

const MODES: { label: string; value: ShapeMode }[] = [
  { label: "circle", value: "circle" },
  { label: "ellipse", value: "ellipse" },
  { label: "square", value: "square" },
  { label: "diamond", value: "diamond" },
  { label: "triangle", value: "triangle" },
  { label: "pentagon", value: "pentagon" },
  { label: "hexagon", value: "hexagon" },
  { label: "heptagon", value: "heptagon" },
  { label: "octagon", value: "octagon" },
  { label: "star", value: "star" },
  { label: "blob", value: "blob" },
  { label: "custom polygon", value: "custom-polygon" },
  { label: "custom star", value: "custom-star" },
];

const BG_SWATCHES = [
  { label: "blue", value: "#3b82f6" },
  { label: "violet", value: "#8b5cf6" },
  { label: "pink", value: "#ec4899" },
  { label: "amber", value: "#f59e0b" },
  { label: "emerald", value: "#10b981" },
  { label: "slate", value: "#475569" },
];

const BORDER_SWATCHES = [
  { label: "slate", value: "#0f172a" },
  { label: "white", value: "#ffffff" },
  { label: "indigo", value: "#6366f1" },
  { label: "amber", value: "#f59e0b" },
  { label: "pink", value: "#ec4899" },
];

const ASPECTS: { label: string; value: Aspect }[] = [
  { label: "square", value: "square" },
  { label: "wide", value: "wide" },
  { label: "tall", value: "tall" },
];

const TIER_LABEL: Record<Tier, string> = {
  ellipse: "border-radius",
  "clip-path": "clip-path",
  svg: "SVG",
};

export function ShapeDemo() {
  // ── Configuration ─────────────────────────────────────────────
  const [mode, setMode] = useState<ShapeMode>("hexagon");
  const [points, setPoints] = useState(5);
  const [innerRadius, setInnerRadius] = useState(25);
  const [outerRadius, setOuterRadius] = useState(50);
  const [cornerRadius, setCornerRadius] = useState(0);
  const [bg, setBg] = useState("#3b82f6");
  const [borderWidth, setBorderWidth] = useState(0);
  const [borderColor, setBorderColor] = useState("#0f172a");
  const [size, setSize] = useState(160);
  const [aspect, setAspect] = useState<Aspect>("square");
  const [showContent, setShowContent] = useState(false);
  const [accessibleName, setAccessibleName] = useState(false);

  // ── Derived flags ─────────────────────────────────────────────
  const isEllipse = mode === "circle" || mode === "ellipse";
  const isStar = mode === "star" || mode === "custom-star";
  const isCustom = mode === "custom-polygon" || mode === "custom-star";
  const isPolygonFamily =
    mode === "triangle" ||
    mode === "square" ||
    mode === "diamond" ||
    mode === "pentagon" ||
    mode === "hexagon" ||
    mode === "heptagon" ||
    mode === "octagon" ||
    mode === "custom-polygon";

  const tier: Tier = isEllipse
    ? "ellipse"
    : mode === "blob"
      ? "svg"
      : isPolygonFamily || isStar
        ? cornerRadius > 0
          ? "svg"
          : "clip-path"
        : "svg";

  const modeLabel = isCustom
    ? mode === "custom-star"
      ? "star"
      : "polygon"
    : mode;

  // ── Resolve Shape props ──────────────────────────────────────
  const shapeProp: ShapeInput = useMemo(() => {
    if (mode === "custom-polygon") return { type: "polygon", points };
    if (mode === "custom-star")
      return { type: "star", points, innerRadius, outerRadius };
    return mode as ShapePreset;
  }, [mode, points, innerRadius, outerRadius]);

  const starOverrides =
    isStar && !isCustom ? { points, innerRadius, outerRadius } : {};

  const sizeProps =
    aspect === "square"
      ? { size }
      : aspect === "wide"
        ? { width: size, height: Math.round(size * 0.66) }
        : { width: Math.round(size * 0.66), height: size };

  const boxWidth = aspect === "tall" ? Math.round(size * 0.66) : size;
  const boxHeight = aspect === "wide" ? Math.round(size * 0.66) : size;

  // ── Attribute inspector ──────────────────────────────────────
  const getAttributes = useCallback((el: HTMLElement | null) => {
    const base = getAttrs(el, ["role", "aria-label", "class"], [], undefined, [
      "width",
      "height",
      "border-radius",
      "clip-path",
      "transform",
      "background-color",
      "border-width",
      "border-color",
      "border-style",
    ]);

    // For SVG-tier shapes, surface the inner <path> too — that's where the fill and
    // stroke actually live, and it makes the "SVG tier" badge verifiable.
    const svgPath = el?.querySelector("svg > path");
    if (!svgPath) return base;

    const d = svgPath.getAttribute("d");
    return {
      ...base,
      "svg-fill": svgPath.getAttribute("fill"),
      "svg-stroke": svgPath.getAttribute("stroke"),
      "svg-stroke-width": svgPath.getAttribute("stroke-width"),
      "svg-d": d && d.length > 64 ? `${d.slice(0, 64)}…` : d,
    };
  }, []);

  // ── Code generation ──────────────────────────────────────────
  const code = useMemo(() => {
    const lines: string[] = [];

    lines.push(`<Shape`);

    if (isCustom) {
      const geom =
        mode === "custom-polygon"
          ? `{ type: "polygon", points: ${points} }`
          : `{ type: "star", points: ${points}, innerRadius: ${innerRadius}, outerRadius: ${outerRadius} }`;
      lines.push(`  shape={${geom}}`);
    } else {
      lines.push(`  shape="${mode}"`);
      if (isStar) {
        lines.push(`  points={${points}}`);
        lines.push(`  innerRadius={${innerRadius}}`);
        lines.push(`  outerRadius={${outerRadius}}`);
      }
    }

    if (cornerRadius > 0) lines.push(`  cornerRadius={${cornerRadius}}`);

    if (aspect === "square") lines.push(`  size={${size}}`);
    else if (aspect === "wide") {
      lines.push(`  width={${size}}`);
      lines.push(`  height={${Math.round(size * 0.66)}}`);
    } else {
      lines.push(`  width={${Math.round(size * 0.66)}}`);
      lines.push(`  height={${size}}`);
    }

    lines.push(`  bg="${bg}"`);
    if (borderWidth > 0) {
      lines.push(`  border="${borderWidth}px solid"`);
      lines.push(`  borderColor="${borderColor}"`);
    }
    if (accessibleName) lines.push(`  aria-label="A ${modeLabel} shape"`);

    if (showContent) {
      lines.push(`>`);
      lines.push(`  <span>Aa</span>`);
      lines.push(`</Shape>`);
    } else {
      lines.push(`/>`);
    }

    return lines.join("\n");
  }, [
    mode,
    points,
    innerRadius,
    outerRadius,
    cornerRadius,
    aspect,
    size,
    bg,
    borderWidth,
    borderColor,
    accessibleName,
    showContent,
    isCustom,
    isStar,
    modeLabel,
  ]);

  // ── Preview ───────────────────────────────────────────────────
  const preview = (
    <div className="relative flex min-h-100 w-full items-center justify-center overflow-hidden rounded-xl border border-kui-border bg-kui-surface-muted/40 p-6">
      {/* Dot-grid backdrop so shape silhouettes read clearly */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgb(var(--color-border) / 0.35) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      <Shape
        // id="shape-preview"
        shape={shapeProp}
        cornerRadius={
          mode === "star"
            ? { inner: cornerRadius, outer: cornerRadius }
            : cornerRadius
        }
        {...starOverrides}
        {...sizeProps}
        bg={bg}
        border={borderWidth > 0 ? `${borderWidth}px solid` : undefined}
        borderColor={borderWidth > 0 ? borderColor : undefined}
        aria-label={accessibleName ? `A ${modeLabel} shape` : undefined}
      >
        {showContent && (
          <div className="flex h-full w-full items-center justify-center text-lg font-bold text-white drop-shadow">
            Aa
          </div>
        )}
      </Shape>

      <div className="absolute right-3 top-3 rounded-full border border-kui-border bg-kui-surface px-2 py-0.5 text-[10px] text-kui-text-muted">
        {TIER_LABEL[tier]} tier
      </div>

      <div className="absolute bottom-2 left-3 text-[10px] text-kui-text-muted">
        Interactive preview
      </div>

      <div className="absolute bottom-2 right-3 flex items-center gap-1.5 text-[10px] text-kui-text-muted">
        <span className="size-1.5 rounded-full bg-kui-success" />
        Live
      </div>
    </div>
  );

  // ── Controls ─────────────────────────────────────────────────
  const controls = (
    <Container>
      <div className="space-y-5">
        {/* Shape */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Shape</p>
            <p className="text-xs text-kui-text-muted">
              Pick a preset, or build a custom polygon or star.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <Chip
                key={m.value}
                active={mode === m.value}
                onClick={() => setMode(m.value)}
              >
                {m.label}
              </Chip>
            ))}
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Geometry — star / custom only */}
        {(isStar || isCustom) && (
          <>
            <section className="space-y-3">
              <div>
                <p className="text-sm font-medium text-kui-text">Geometry</p>
                <p className="text-xs text-kui-text-muted">
                  Vertex count and inner/outer radius (viewBox units, 0–50).
                </p>
              </div>
              <SliderRow
                label="points"
                value={points}
                min={3}
                max={12}
                step={1}
                onChange={setPoints}
              />
              {isStar && (
                <>
                  <SliderRow
                    label="inner radius"
                    value={innerRadius}
                    min={1}
                    max={50}
                    step={1}
                    onChange={setInnerRadius}
                    suffix="u"
                  />
                  <SliderRow
                    label="outer radius"
                    value={outerRadius}
                    min={1}
                    max={50}
                    step={1}
                    onChange={setOuterRadius}
                    suffix="u"
                  />
                </>
              )}
            </section>
            <div className="h-px bg-kui-border" />
          </>
        )}

        {/* Corner radius */}
        {!isEllipse && (
          <>
            <section className="space-y-3">
              <div>
                <p className="text-sm font-medium text-kui-text">
                  Corner radius
                </p>
                <p className="text-xs text-kui-text-muted">
                  0 keeps the clip-path tier; anything above switches to the SVG
                  tier with arc geometry.
                </p>
              </div>
              <SliderRow
                label="radius"
                value={cornerRadius}
                min={0}
                max={40}
                step={1}
                onChange={setCornerRadius}
                suffix="px"
              />
            </section>
            <div className="h-px bg-kui-border" />
          </>
        )}

        {/* Appearance */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Appearance</p>
            <p className="text-xs text-kui-text-muted">
              Background and border. Border accepts any CSS border shorthand
              without a color.
            </p>
          </div>
          <Swatches
            label="bg"
            options={BG_SWATCHES}
            value={bg}
            onChange={setBg}
          />
          <SliderRow
            label="border width"
            value={borderWidth}
            min={0}
            max={8}
            step={1}
            onChange={setBorderWidth}
            suffix="px"
          />
          {borderWidth > 0 && (
            <Swatches
              label="border color"
              options={BORDER_SWATCHES}
              value={borderColor}
              onChange={setBorderColor}
            />
          )}
        </section>

        <div className="h-px bg-kui-border" />

        {/* Size */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Size</p>
            <p className="text-xs text-kui-text-muted">
              Dimensions in px — square, wide, or tall.
            </p>
          </div>
          <SliderRow
            label="size"
            value={size}
            min={80}
            max={260}
            step={2}
            onChange={setSize}
            suffix="px"
          />
          <div className="flex flex-wrap gap-2">
            {ASPECTS.map((a) => (
              <Chip
                key={a.value}
                active={aspect === a.value}
                onClick={() => setAspect(a.value)}
              >
                {a.label}
              </Chip>
            ))}
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Content + a11y */}
        <section className="space-y-3">
          <div>
            <p className="text-sm font-medium text-kui-text">Content</p>
            <p className="text-xs text-kui-text-muted">
              Children (clipped to the shape) and the accessible name.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip
              active={showContent}
              onClick={() => setShowContent((v) => !v)}
            >
              show content
            </Chip>
            <Chip
              active={accessibleName}
              onClick={() => setAccessibleName((v) => !v)}
            >
              aria-label
            </Chip>
          </div>
        </section>

        <div className="h-px bg-kui-border" />

        {/* Preview state */}
        <section className="space-y-2">
          <div>
            <p className="text-sm font-medium text-kui-text">Preview state</p>
            <p className="text-xs text-kui-text-muted">
              Current renderer and resolved box.
            </p>
          </div>
          <p className="text-xs text-kui-text-muted">
            Renderer:{" "}
            <span className="font-mono text-kui-text">{TIER_LABEL[tier]}</span>
          </p>
          <p className="text-xs text-kui-text-muted">
            Box:{" "}
            <span className="font-mono text-kui-text">
              {boxWidth} × {boxHeight} px
            </span>
          </p>
        </section>
      </div>
    </Container>
  );

  return (
    <Playground
      title="Shape"
      description="Render boxes as circles, polygons, stars, or authored paths — and clip their children to the same geometry, using the cheapest renderer available."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="#shape-preview"
    />
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-kui-text-muted">{label}</span>
        <span className="font-mono text-kui-text">
          {value}
          {suffix ?? ""}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-kui-border accent-kui-brand"
      />
    </label>
  );
}

function Swatches({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs text-kui-text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            title={opt.label}
            aria-label={opt.label}
            className={cn(
              "size-7 rounded-full border-2 transition-transform",
              value === opt.value
                ? "scale-110 border-kui-text"
                : "border-kui-border hover:scale-105",
            )}
            style={{ backgroundColor: opt.value }}
          />
        ))}
      </div>
    </div>
  );
}
