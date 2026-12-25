import { useRecipe } from "@/hooks/useRecipe";
import { RecipeProps } from "@/theme/recipes/resolveRecipe";
import { defineRecipe } from "@splenddev/kreativ-core";

/**
 * GuidedTour recipes: pure style data, one flat recipe per part, registered by PascalCase key.
 *
 * Add these keys to kreativ-core's `DefaultRecipeCollection` (and `defaultRecipes`), or spread
 * {@link guidedTourRecipes} into the default recipes:
 *
 * ```ts
 * GuidedTourSpotlight, GuidedTourContent, GuidedTourTitle, GuidedTourDescription,
 * GuidedTourControls, GuidedTourPrevious, GuidedTourNext, GuidedTourClose, GuidedTourStep
 * ```
 *
 * The spotlight's tint, blur and hole are set inline from its props (`color`, `opacity`, `blur`,
 * `padding`, `radius`), so its recipe only adds the classes around that. Every Tailwind class is
 * written out in full so Tailwind's static scan finds it.
 */

/**
 * `GuidedTour.Spotlight` backdrop. Keeps the dimmed area receiving pointer events, so it swallows
 * presses meant for the page behind it. (The hole cut around the target passes none; a separate
 * blocker covers it.)
 */
export const guidedTourSpotlightRecipe = defineRecipe({
  base: [
    "fixed inset-0",
    "pointer-events-auto cursor-default",
    "bg-[color-mix(in_srgb,var(--kui-tour-color)_calc(var(--kui-tour-opacity)*100%),transparent)]",
    "data-[lifted]:[clip-path:none]",
  ].join(" "),
});

/**
 * `GuidedTour.Content`: the popover beside the target. Position comes from the floating layout;
 * this sets size, surface and spacing. Focus is moved here programmatically, so the outline is
 * removed.
 */
export const guidedTourContentRecipe = defineRecipe({
  base: [
    "relative z-10",
    "flex w-80 max-w-[calc(100vw-1rem)] flex-col gap-3",
    "rounded-xl border border-kui-border",
    "bg-kui-surface-raised p-4 text-kui-text",
    "shadow-xl outline-none",

    "after:absolute after:z-10 after:content-['']",
    "after:bg-kui-surface-raised",

    "data-[arrow-side=top]:after:left-[calc(var(--kui-tour-arrow-x)-2px)]",
    "data-[arrow-side=top]:after:top-[-1px]",
    "data-[arrow-side=top]:after:h-[2px]",
    "data-[arrow-side=top]:after:w-[14px]",

    "data-[arrow-side=bottom]:after:left-[calc(var(--kui-tour-arrow-x)-2px)]",
    "data-[arrow-side=bottom]:after:bottom-[-1px]",
    "data-[arrow-side=bottom]:after:h-[2px]",
    "data-[arrow-side=bottom]:after:w-[14px]",

    "data-[arrow-side=left]:after:left-[-1px]",
    "data-[arrow-side=left]:after:top-[calc(var(--kui-tour-arrow-y)-2px)]",
    "data-[arrow-side=left]:after:h-[14px]",
    "data-[arrow-side=left]:after:w-[2px]",

    "data-[arrow-side=right]:after:right-[-1px]",
    "data-[arrow-side=right]:after:top-[calc(var(--kui-tour-arrow-y)-2px)]",
    "data-[arrow-side=right]:after:h-[14px]",
    "data-[arrow-side=right]:after:w-[2px]",
  ].join(" "),
});

/** `GuidedTour.Title`. */
export const guidedTourTitleRecipe = defineRecipe({
  base: "text-base font-semibold leading-snug text-kui-text",
});

/** `GuidedTour.Description`. */
export const guidedTourDescriptionRecipe = defineRecipe({
  base: "text-sm text-kui-text-muted",
});

/**
 * `GuidedTour.Controls`: Skip on the far left, Back and Next together on the right, whatever
 * order the buttons are written in.
 */
export const guidedTourControlsRecipe = defineRecipe({
  base: "mt-1 flex items-center gap-2 [&>[data-part=close]]:order-first [&>[data-part=close]]:mr-auto",
});

/** Shared shape of the three buttons. */
const tourButton =
  "inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kui-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50";

/** `GuidedTour.Previous`: an outlined button. */
export const guidedTourPreviousRecipe = defineRecipe({
  base: `${tourButton} border border-kui-border text-kui-text hover:bg-kui-surface-sunken`,
});

/** `GuidedTour.Next`: the solid, primary button. */
export const guidedTourNextRecipe = defineRecipe({
  base: `${tourButton} bg-kui-brand text-kui-brand-fg hover:bg-kui-brand-hover`,
});

/** `GuidedTour.Close` (Skip): a quiet text button. */
export const guidedTourCloseRecipe = defineRecipe({
  base: `${tourButton} text-kui-text-muted hover:text-kui-text`,
});

/**
 * `GuidedTour.Step`: styles the section itself while the tour is on it. `state` follows the
 * step's `data-state` (`active` / `inactive`). The active section gets a soft ring (a
 * `box-shadow`, so it never shifts the layout); the transition is there for when it is added and
 * removed.
 */
export const guidedTourStepRecipe = defineRecipe({
  base: [
    "transition-shadow duration-200",
    "data-[state=active]:rounded-[inherit]",
    "data-[state=active]:ring-2",
    "data-[state=active]:ring-kui-brand/40",
  ].join(" "),
});

/**
 * GuidedTour.Arrow
 */
export const guidedTourArrowRecipe = defineRecipe({
  base: [
    "absolute z-0 size-2.5 rotate-45",
    "border border-kui-border",
    "bg-kui-surface-raised",
    "shadow-sm",
    "pointer-events-none",
    "data-[hide]:hidden",

    "data-[side=top]:border-r-0",
    "data-[side=top]:border-b-0",

    "data-[side=bottom]:border-l-0",
    "data-[side=bottom]:border-t-0",

    "data-[side=left]:border-r-0",
    "data-[side=left]:border-t-0",

    "data-[side=right]:border-l-0",
    "data-[side=right]:border-b-0",
  ].join(" "),
});

/** All GuidedTour recipes by their `theme.recipes` key, for registering in one go. */
export const guidedTourRecipes = {
  GuidedTourSpotlight: guidedTourSpotlightRecipe,
  GuidedTourContent: guidedTourContentRecipe,
  GuidedTourTitle: guidedTourTitleRecipe,
  GuidedTourDescription: guidedTourDescriptionRecipe,
  GuidedTourControls: guidedTourControlsRecipe,
  GuidedTourPrevious: guidedTourPreviousRecipe,
  GuidedTourNext: guidedTourNextRecipe,
  GuidedTourClose: guidedTourCloseRecipe,
  GuidedTourStep: guidedTourStepRecipe,
  GuidedTourArrow: guidedTourArrowRecipe,
} as const;

type GuidedTourRecipeName = keyof typeof guidedTourRecipes;

export function useGuidedTourRecipe(
  name: GuidedTourRecipeName,
  className?: string,
  props: RecipeProps = {},
  recipeProps?: Record<string, string>,
) {
  return useRecipe(name, className, props, recipeProps);
}
