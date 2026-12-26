"use client";

import { useRecipe } from "@/hooks/useRecipe";
import { RecipeProps } from "@/theme/recipes/resolveRecipe";
import { defineRecipe } from "@splenddev/kreativ-core";

export const statGroupRecipe = defineRecipe({
  base: ["grid w-full gap-3", "sm:grid-cols-2 lg:grid-cols-4"].join(" "),
});

export const statRootRecipe = defineRecipe({
  base: [
    "relative flex flex-col gap-1",
    "rounded-xl border border-kui-border bg-kui-surface",
    "p-5",
    "shadow-sm transition-all duration-200",
    "hover:shadow-md hover:-translate-y-px",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kui-brand",
    "focus-visible:ring-offset-2 focus-visible:ring-offset-kui-surface",
  ].join(" "),
});

export const statLabelRecipe = defineRecipe({
  base: [
    "text-xs font-medium uppercase tracking-wider",
    "text-kui-text-muted",
    "leading-none",
  ].join(" "),
});

export const statValueRecipe = defineRecipe({
  base: [
    "text-3xl font-semibold leading-none tracking-tight",
    "text-kui-text",
    "tabular-nums",
  ].join(" "),
});

export const statHelpTextRecipe = defineRecipe({
  base: ["text-xs leading-snug", "text-kui-text-muted"].join(" "),
});

export const statIndicatorRecipe = defineRecipe({
  base: [
    "inline-flex items-center gap-1",
    "text-xs font-medium",
    "text-kui-text-muted",
    "data-[trend=up]:text-kui-success",
    "data-[trend=down]:text-kui-destructive",
    "data-[trend=neutral]:text-kui-text-muted",
  ].join(" "),
});

export const statChartRecipe = defineRecipe({
  base: "w-full h-8 overflow-hidden",
});

export const statChartBarRecipe = defineRecipe({
  base: [
    "fill-kui-text-muted/40",
    "transition-colors duration-150",
    "data-[highlighted]:fill-kui-brand",
  ].join(" "),
});

export const statChartLineRecipe = defineRecipe({
  base: ["fill-none", "stroke-kui-brand", "stroke-[1.5]"].join(" "),
});

export const statChartPointRecipe = defineRecipe({
  base: [
    "pointer-events-none absolute z-10",
    "-translate-x-1/2 -translate-y-1/2",
    "size-2.5 rounded-full", 
    "bg-kui-brand",
    "ring-2 ring-kui-surface",
  ].join(" "),
});

export const statRecipes = {
  StatGroup: statGroupRecipe,
  StatRoot: statRootRecipe,
  StatLabel: statLabelRecipe,
  StatValue: statValueRecipe,
  StatHelpText: statHelpTextRecipe,
  StatIndicator: statIndicatorRecipe,
  StatChart: statChartRecipe,
  StatChartBar: statChartBarRecipe,
  StatChartLine: statChartLineRecipe,
  StatChartPoint: statChartPointRecipe,
} as const;

type StatRecipeName = keyof typeof statRecipes;

export function useStatRecipe(
  name: StatRecipeName,
  className?: string,
  props: RecipeProps = {},
  recipeProps?: Record<string, string>,
) {
  return useRecipe(name, className, props, recipeProps);
}
