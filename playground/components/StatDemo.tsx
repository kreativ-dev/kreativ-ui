"use client";

import { useCallback, useMemo, useState } from "react";

import {
  Checkbox,
  Container,
  FormField,
  Input,
  Select,
  Stat,
} from "@/components";
import type { StatChartPoint, StatChartType, StatTrend } from "@/components";
import { getAttrs } from "./shared/getAttributes";
import { Playground } from "./shared/Playground";

const TRENDS = ["none", "up", "down", "neutral"] as const;
const CHART_TYPES = ["none", "bar", "line"] as const;

type DemoTrend = (typeof TRENDS)[number];
type DemoChartType = (typeof CHART_TYPES)[number];

/** Parse a single number, defaulting to 0 for anything non-finite. */
function parseNum(s: string): number {
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Parse the chart data field. Accepts plain numbers ("12, 18, 15") or
 * labeled entries ("Mon: 12, Tue: 18"). If any entry carries a label the
 * whole array is treated as `StatChartPoint[]`; otherwise it's `number[]`.
 */
function parseChartData(input: string): number[] | StatChartPoint[] {
  const entries = input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((p) => {
      const colonIdx = p.indexOf(":");
      if (colonIdx > 0) {
        return {
          label: p.slice(0, colonIdx).trim(),
          value: parseNum(p.slice(colonIdx + 1).trim()),
        };
      }
      return { value: parseNum(p) };
    });

  if (entries.some((e) => "label" in e)) return entries as StatChartPoint[];
  return entries.map((e) => e.value);
}

export function StatDemo() {
  const [label, setLabel] = useState("Monthly revenue");
  const [value, setValue] = useState("$48,120");
  const [helpText, setHelpText] = useState("vs. $42,300 last month");
  const [trend, setTrend] = useState<DemoTrend>("up");
  const [trendValue, setTrendValue] = useState("+13.7%");
  const [chartType, setChartType] = useState<DemoChartType>("bar");
  const [chartData, setChartData] = useState(
    "Mon: 12, Tue: 18, Wed: 15, Thu: 22, Fri: 28, Sat: 24, Sun: 32",
  );
  const [highlight, setHighlight] = useState("6");
  const [compound, setCompound] = useState(false);

  const parsedData = useMemo(() => parseChartData(chartData), [chartData]);
  const highlightIdx =
    highlight === ""
      ? undefined
      : Number.isInteger(Number(highlight))
        ? Number(highlight)
        : undefined;

  const code = useMemo(() => {
    const lines: string[] = [];
    const hasChart = chartType !== "none";
    const hasTrend = trend !== "none";
    const hasHighlight = highlightIdx !== undefined;

    const chartLines: string[] = [];
    if (hasChart) {
      chartLines.push(`  <Stat.Chart`);
      chartLines.push(`    type="${chartType}"`);
      chartLines.push(`    data={[${chartData}]}`);
      if (hasHighlight) {
        chartLines.push(`    highlightIndex={${highlightIdx}}`);
      }
      chartLines.push(`  />`);
    }

    if (compound) {
      lines.push(`<Stat.Root>`);
      if (label) lines.push(`  <Stat.Label>${label}</Stat.Label>`);
      if (value) lines.push(`  <Stat.Value>${value}</Stat.Value>`);
      if (hasTrend) {
        lines.push(
          `  <Stat.Indicator trend="${trend}">${trendValue}</Stat.Indicator>`,
        );
      }
      if (helpText) {
        lines.push(`  <Stat.HelpText>${helpText}</Stat.HelpText>`);
      }
      lines.push(...chartLines);
      lines.push(`</Stat.Root>`);
    } else {
      lines.push(`<Stat`);
      if (label) lines.push(`  label="${label}"`);
      if (value) lines.push(`  value="${value}"`);
      if (helpText) lines.push(`  helpText="${helpText}"`);
      if (hasTrend) {
        lines.push(`  trend="${trend}"`);
        if (trendValue) lines.push(`  trendValue="${trendValue}"`);
      }
      if (!hasChart) {
        lines.push(`/>`);
      } else {
        lines.push(`>`);
        lines.push(...chartLines);
        lines.push(`</Stat>`);
      }
    }

    return lines.join("\n");
  }, [
    compound,
    label,
    value,
    helpText,
    trend,
    trendValue,
    chartType,
    chartData,
    highlightIdx,
  ]);

  const getAttributes = useCallback(
    (el: HTMLElement | null) => getAttrs(el, ["data-trend"]),
    [],
  );

  const chart =
    chartType !== "none" ? (
      <Stat.Chart
        type={chartType as StatChartType}
        data={parsedData}
        highlightIndex={highlightIdx}
      />
    ) : null;

  const preview = (
    <div className="flex w-full flex-col gap-3">
      {compound ? (
        <Stat>
          {label && <Stat.Label>{label}</Stat.Label>}
          {value && <Stat.Value>{value}</Stat.Value>}
          {trend !== "none" && (
            <Stat.Indicator trend={trend as StatTrend}>
              {trendValue || undefined}
            </Stat.Indicator>
          )}
          {helpText && <Stat.HelpText>{helpText}</Stat.HelpText>}
          {chart}
        </Stat>
      ) : (
        <Stat
          label={label || undefined}
          value={value || undefined}
          helpText={helpText || undefined}
          trend={trend !== "none" ? (trend as StatTrend) : undefined}
          trendValue={trend !== "none" && trendValue ? trendValue : undefined}
        >
          {chart}
        </Stat>
      )}
    </div>
  );

  const controls = (
    <Container>
      <div className="flex flex-col gap-3">
        <Checkbox
          label="compound API (Stat.Label, …)"
          checked={compound}
          onChange={(e) => setCompound(e.target.checked)}
          size="xs"
        />

        <FormField
          as={Input}
          label="label"
          controlProps={{
            size: "sm",
            placeholder: "Monthly revenue",
            value: label,
            onChange: (e) => setLabel(e.target.value),
          }}
        />

        <FormField
          as={Input}
          label="value"
          controlProps={{
            size: "sm",
            placeholder: "$48,120",
            value: value,
            onChange: (e) => setValue(e.target.value),
          }}
        />

        <FormField
          as={Input}
          label="helpText"
          controlProps={{
            size: "sm",
            placeholder: "vs. $42,300 last month",
            value: helpText,
            onChange: (e) => setHelpText(e.target.value),
          }}
        />

        <Select
          value={trend}
          onValueChange={(v) => setTrend(v as DemoTrend)}
          size="sm"
          options={TRENDS.map((t) => ({ label: t, value: t }))}
          label="trend"
        />

        {trend !== "none" && (
          <FormField
            as={Input}
            label="trendValue"
            controlProps={{
              size: "sm",
              placeholder: "+13.7%",
              value: trendValue,
              onChange: (e) => setTrendValue(e.target.value),
            }}
          />
        )}

        <Select
          value={chartType}
          onValueChange={(v) => setChartType(v as DemoChartType)}
          size="sm"
          options={CHART_TYPES.map((c) => ({ label: c, value: c }))}
          label="chart type"
        />

        {chartType !== "none" && (
          <>
            <FormField
              as={Input}
              label="chart data"
              controlProps={{
                size: "sm",
                placeholder: "12, 18, 15, 22",
                value: chartData,
                onChange: (e) => setChartData(e.target.value),
              }}
            />

            <FormField
              as={Input}
              label="highlightIndex"
              controlProps={{
                size: "sm",
                kind: "number",
                placeholder: "6",
                value: highlight,
                onChange: (e) => setHighlight(e.target.value),
              }}
            />
          </>
        )}
      </div>
    </Container>
  );

  return (
    <Playground
      title="Stat"
      description="A single metric card — label, value, help text, trend indicator and optional bar/line chart. Flat props (label, value, helpText, trend, trendValue) resolve into the compound parts (Stat.Label, Stat.Value, Stat.HelpText, Stat.Indicator); explicit children win over matching flat props. Stat.Group lays out multiple Stats in a responsive grid. Stat.Chart takes a number[] or a StatChartPoint[] (labeled) array, with an optional highlightIndex."
      controls={controls}
      preview={preview}
      code={code}
      getAttributes={getAttributes}
      attributeSelector="[data-trend]"
    />
  );
}
