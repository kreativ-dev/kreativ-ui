"use client";

import { useRecipe } from "@/hooks/useRecipe";
import { RecipeProps } from "@/theme/recipes/resolveRecipe";
import { defineRecipe } from "@splenddev/kreativ-core";

export const segmentedControlsRootRecipe = defineRecipe({
  base: [
    "relative inline-flex items-center",
    "rounded-[var(--kui-segmented-radius)] border border-kui-border bg-kui-surface-sunken",
    "p-[var(--kui-segmented-padding-y)_var(--kui-segmented-padding-x)]",
  ].join(" "),
  variants: {
    fullWidth: {
      true: "w-full",
    },
    disabled: {
      true: "opacity-50 pointer-events-none",
    },
    invalid: {
      true: "border-kui-destructive",
    },
  },
});

export const segmentedControlsTrackRecipe = defineRecipe({
  base: "relative inline-flex w-full items-stretch gap-[var(--kui-segmented-gap)]",
});

export const segmentedControlsIndicatorRecipe = defineRecipe({
  base: [
    "pointer-events-none absolute left-0 top-0 z-0 h-full",
    "rounded-[var(--kui-segmented-radius)] bg-kui-surface-raised shadow-sm",
  ].join(" "),
  variants: {
    motion: {
      true: "transition-[transform,width] duration-200 ease-out",
    },
  },
});

export const segmentedControlsItemRecipe = defineRecipe({
  base: [
    "relative z-[1] inline-flex items-center justify-center",
    "gap-[var(--kui-segmented-gap)] rounded-[var(--kui-segmented-radius)]",
    "px-[var(--kui-segmented-padding-x)] h-[var(--kui-segmented-height)]",
    "text-kui-text-muted transition-colors",
    "disabled:opacity-50 disabled:pointer-events-none",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kui-brand",
    "focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
  ].join(" "),
  variants: {
    selected: {
      true: "text-kui-text",
    },
  },
});

export const segmentedControlsRecipes = {
  SegmentedControlsRoot: segmentedControlsRootRecipe,
  SegmentedControlsTrack: segmentedControlsTrackRecipe,
  SegmentedControlsIndicator: segmentedControlsIndicatorRecipe,
  SegmentedControlsItem: segmentedControlsItemRecipe,
} as const;

type SegmentedControlsRecipeName = keyof typeof segmentedControlsRecipes;

export function useSegmentedControlsRecipe(
  name: SegmentedControlsRecipeName,
  className?: string,
  props: RecipeProps = {},
  recipeProps?: Record<string, string>,
) {
  return useRecipe(name, className, props, recipeProps);
}
