"use client";
import * as React from "react";
import {
  normalizeStatChartData,
  resolveHighlightIndex,
} from "./Stat.chartData";
import type { StatChartProps } from "./Stat.types";
import { createComponent } from "@splenddev/kreativ-core";
import { useStatRecipe } from "./Stat.recipe";

const VIEWBOX_WIDTH = 100;
const VIEWBOX_HEIGHT = 32;

function renderBars(
  normalized: ReturnType<typeof normalizeStatChartData>,
  highlighted: number | null,
) {
  const barClassName = useStatRecipe("StatChartBar");
  const n = normalized.length;
  if (n === 0) return null;

  const max = Math.max(...normalized.map((d) => d.value), 0);
  const gap = 1;
  const barWidth = (VIEWBOX_WIDTH - gap * (n - 1)) / n;

  return normalized.map((d, i) => {
    const h = max > 0 ? (d.value / max) * VIEWBOX_HEIGHT : 0;
    const x = i * (barWidth + gap);
    const y = VIEWBOX_HEIGHT - h;
    const isHighlighted = i === highlighted;
    return (
      <rect
        key={i}
        x={x}
        y={y}
        width={barWidth}
        height={h}
        rx={0.5}
        data-highlighted={isHighlighted || undefined}
        className={barClassName}
      >
        {d.label ? <title>{`${d.label}: ${d.value}`}</title> : null}
      </rect>
    );
  });
}

function renderLine(
  normalized: ReturnType<typeof normalizeStatChartData>,
  highlighted: number | null,
) {
  const lineClassName = useStatRecipe("StatChartLine");
  const pointClassName = useStatRecipe("StatChartPoint");

  const n = normalized.length;
  if (n === 0) return null;

  const max = Math.max(...normalized.map((d) => d.value), 0);
  const min = Math.min(...normalized.map((d) => d.value), 0);
  const range = max - min || 1;

  const points = normalized.map((d, i) => {
    const x = n === 1 ? VIEWBOX_WIDTH / 2 : (i / (n - 1)) * VIEWBOX_WIDTH;
    const y = VIEWBOX_HEIGHT - ((d.value - min) / range) * VIEWBOX_HEIGHT;
    return { x, y, d };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");

  return (
    <>
      <path
        d={pathD}
        fill="none"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
        className={lineClassName}
      />
      {points.map((p, i) =>
        i === highlighted ? (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3}
            data-highlighted
            className={pointClassName}
          >
            {p.d.label ? <title>{`${p.d.label}: ${p.d.value}`}</title> : null}
          </circle>
        ) : null,
      )}
    </>
  );
}

export const StatChart = createComponent<StatChartProps, HTMLDivElement>({
  displayName: "Stat.Chart",
  __kui: {
    groupSlot: "Stat",
    role: "display",
    skeleton: "rect",
  },
  render: ({ type, data, highlightIndex, className, ...rest }, ref) => {
    const normalized = React.useMemo(
      () => normalizeStatChartData(data),
      [data],
    );
    const highlighted = React.useMemo(
      () => resolveHighlightIndex(normalized, highlightIndex),
      [normalized, highlightIndex],
    );

    return (
      <div ref={ref} className={useStatRecipe("StatChart")} {...rest}>
        <svg
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          role="img"
          aria-hidden={normalized.every((d) => !d.label) || undefined}
        >
          {type === "bar"
            ? renderBars(normalized, highlighted)
            : renderLine(normalized, highlighted)}
        </svg>
      </div>
    );
  },
});
