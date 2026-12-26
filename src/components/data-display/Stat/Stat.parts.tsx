"use client";
import { createComponent } from "@splenddev/kreativ-core";
import type {
  StatGroupProps,
  StatHelpTextProps,
  StatIndicatorProps,
  StatLabelProps,
  StatValueProps,
} from "./Stat.types";
import { useStatRecipe } from "./Stat.recipe";

export const StatGroup = createComponent<StatGroupProps, HTMLDivElement>({
  displayName: "Stat.Group",
  __kui: { role: "layout", skeleton: "preserve" },
  render: ({ className, children, ...rest }, ref) => (
    <div ref={ref} className={useStatRecipe("StatGroup", className)} {...rest}>
      {children}
    </div>
  ),
});

export const StatLabel = createComponent<StatLabelProps, HTMLDivElement>({
  displayName: "Stat.Label",
  __kui: { groupSlot: "Stat", role: "display", skeleton: "text" },
  render: ({ className, children, ...rest }, ref) => (
    <div ref={ref} className={useStatRecipe("StatLabel", className)} {...rest}>
      {children}
    </div>
  ),
});

export const StatValue = createComponent<StatValueProps, HTMLDivElement>({
  displayName: "Stat.Value",
  __kui: { groupSlot: "Stat", role: "display", skeleton: "text" },
  render: ({ className, children, ...rest }, ref) => (
    <div ref={ref} className={useStatRecipe("StatValue", className)} {...rest}>
      {children}
    </div>
  ),
});

export const StatHelpText = createComponent<StatHelpTextProps, HTMLDivElement>({
  displayName: "Stat.HelpText",
  __kui: { groupSlot: "Stat", role: "display", skeleton: "text" },
  render: ({ className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={useStatRecipe("StatHelpText", className)}
      {...rest}
    >
      {children}
    </div>
  ),
});

const TREND_SYMBOL: Record<NonNullable<StatIndicatorProps["trend"]>, string> = {
  up: "↑",
  down: "↓",
  neutral: "→",
};

export const StatIndicator = createComponent<
  StatIndicatorProps,
  HTMLSpanElement
>({
  displayName: "Stat.Indicator",
  __kui: { groupSlot: "Stat", role: "display", skeleton: "text" },
  render: ({ trend, className, children, ...rest }, ref) => (
    <span
      ref={ref}
      data-trend={trend}
      className={useStatRecipe("StatIndicator", className)}
      {...rest}
    >
      {children ?? (trend ? TREND_SYMBOL[trend] : null)}
    </span>
  ),
});
