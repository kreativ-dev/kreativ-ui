import { useRecipe } from "@/hooks/useRecipe";
import { RecipeProps, resolveRecipe } from "@/theme/recipes/resolveRecipe";
import { defineRecipe, useTheme } from "@splenddev/kreativ-core";

/**
 * Fullscreen LightBox root.
 * Provides the viewport layout for media, captions and thumbnails.
 */
export const lightBoxRecipe = defineRecipe({
  base: [
    "fixed inset-0 z-kui-modal",
    "flex h-dvh w-full flex-col",
    "overflow-hidden gap-0",
    "bg-kui-black text-kui-white",
  ].join(" "),
});

/** Media area. Takes up all remaining vertical space. */
export const lightBoxMediaRecipe = defineRecipe({
  base: [
    "relative flex min-h-0 min-w-0 flex-1",
    "items-center justify-center",
    "overflow-hidden",
  ].join(" "),
});

/**
 * Navigation controls container.
 *
 * overlay: Positioned over the media viewport (also the positioning context for the buttons).
 * inline:  Participates in normal layout.
 */
export const lightBoxControlsRecipe = defineRecipe({
  base: "pointer-events-none",
  variants: {
    placement: {
      inline: "static",
      overlay: "absolute inset-0",
    },
  },
  defaultVariants: { placement: "overlay" },
});

/**
 * Shared look of the round buttons. Each button recipe adds only its overlay position.
 */
const controlButtonBase = [
  "pointer-events-auto inline-flex",
  "size-kui-10 items-center justify-center",
  "rounded-kui-full",
  "border border-kui-white/15",
  "bg-kui-black/60",
  "text-kui-lg text-kui-white shadow-kui-md backdrop-blur-md",
  "transition-[background-color,border-color,opacity]",
  "hover:border-kui-white/25 hover:bg-kui-black/80",
  "focus-visible:outline-none",
  "focus-visible:ring-2 focus-visible:ring-kui-white",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-kui-black",
  "disabled:cursor-not-allowed disabled:opacity-30",
].join(" ");

/** Build a control button recipe from its overlay position. */
function controlButton(overlayPosition: string) {
  return defineRecipe({
    base: controlButtonBase,
    variants: {
      placement: {
        inline: "static",
        overlay: `absolute ${overlayPosition}`,
      },
    },
    defaultVariants: { placement: "overlay" },
  });
}

/** Previous — centered on the left edge. */
export const lightBoxPreviousRecipe = controlButton(
  "left-kui-4 top-1/2 -translate-y-1/2",
);

/** Next — centered on the right edge. */
export const lightBoxNextRecipe = controlButton(
  "right-kui-4 top-1/2 -translate-y-1/2",
);

/** Close — top right corner. */
export const lightBoxCloseRecipe = controlButton("right-kui-4 top-kui-4");

/**
 * Image counter.
 *
 * overlay: Pinned to the top left over the panel.
 * inline:  Participates in normal layout.
 */
export const lightBoxCounterRecipe = defineRecipe({
  base: [
    "inline-flex items-center",
    "rounded-kui-full",
    "border border-kui-white/15",
    "bg-kui-black/60",
    "px-kui-3 py-kui-1",
    "text-kui-sm tabular-nums text-kui-white/90",
    "backdrop-blur-md",
  ].join(" "),
  variants: {
    placement: {
      inline: "static",
      overlay: "absolute left-kui-4 top-kui-4",
    },
  },
  defaultVariants: { placement: "overlay" },
});

/** Caption below media. */
export const lightBoxCaptionRecipe = defineRecipe({
  base: ["shrink-0", "px-kui-6 py-kui-2", "text-center text-kui-sm "].join(" "),
});

/** Horizontally/Vertically scrolling thumbnail strip. */
export const lightBoxThumbnailStripRecipe = defineRecipe({
  base: [
    "flex w-full shrink-0 justify-center",
    "gap-kui-2 overflow-auto",
    "px-kui-4 py-kui-3",
  ].join(" "),

  variants: {
    orientation: {
      horizontal: "flex-row",
      vertical: "h-full flex-col",
    },
  },

  defaultVariants: {
    orientation: "horizontal",
  },
});

/** Individual thumbnail. */
export const lightBoxThumbnailRecipe = defineRecipe({
  base: [
    "size-kui-16 shrink-0 overflow-hidden",
    "rounded-kui-md border-2 border-transparent",
    "ring-1 ring-transparent",
    "transition-[opacity,border-color]",
    "focus-visible:outline-none",
    "focus-visible:ring-2 focus-visible:ring-kui-white",
    "[&>img]:size-full [&>img]:object-cover",
  ].join(" "),
  variants: {
    state: {
      active: "border-kui-text-muted opacity-100",
      inactive: "opacity-60 hover:opacity-80",
    },
  },
  defaultVariants: { state: "inactive" },
});

/** All LightBox recipes. */
export const lightBoxRecipes = {
  LightBox: lightBoxRecipe,
  LightBoxMedia: lightBoxMediaRecipe,
  LightBoxControls: lightBoxControlsRecipe,
  LightBoxPrevious: lightBoxPreviousRecipe,
  LightBoxNext: lightBoxNextRecipe,
  LightBoxClose: lightBoxCloseRecipe,
  LightBoxCounter: lightBoxCounterRecipe,
  LightBoxCaption: lightBoxCaptionRecipe,
  LightBoxThumbnailStrip: lightBoxThumbnailStripRecipe,
  LightBoxThumbnail: lightBoxThumbnailRecipe,
} as const;

type LightBoxRecipeName = keyof typeof lightBoxRecipes;

export function useLightBoxRecipe(
  name: LightBoxRecipeName,
  className?: string,
  props: RecipeProps = {},
  recipeProps?: Record<string, string>,
) {
  return useRecipe(name, className, props, recipeProps);
}
