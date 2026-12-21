import { defineRecipe } from "@splenddev/kreativ-core";

/**
 * The fullscreen panel. Apply it to `Dialog.Content` **after** the `DialogContent` recipe (through
 * `cn`), so its dark surface wins over the dialog's themed one, and the panel becomes the
 * positioning context for the controls and counter.
 */
export const lightBoxRecipe = defineRecipe({
  base: "relative items-center justify-center gap-0 overflow-hidden bg-black text-white",
});

/** `LightBox.Media`: fills the space left by the caption and thumbnails and centers the image. */
export const lightBoxMediaRecipe = defineRecipe({
  base: "flex min-h-0 w-full flex-1 select-none items-center justify-center",
});

/**
 * `LightBox.Controls`: lays the buttons over the media without blocking it. The container ignores
 * the pointer; each button turns it back on.
 */
export const lightBoxControlsRecipe = defineRecipe({
  base: "pointer-events-none absolute inset-0",
});

/** Shared look of the round buttons. Each button recipe adds only its position. */
const controlButton =
  "pointer-events-auto absolute inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-xl text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:pointer-events-none disabled:opacity-30";

/** `LightBox.Previous`: centered on the left edge. */
export const lightBoxPreviousRecipe = defineRecipe({
  base: `${controlButton} left-4 top-1/2 -translate-y-1/2`,
});

/** `LightBox.Next`: centered on the right edge. */
export const lightBoxNextRecipe = defineRecipe({
  base: `${controlButton} right-4 top-1/2 -translate-y-1/2`,
});

/** `LightBox.Close`: top right corner. */
export const lightBoxCloseRecipe = defineRecipe({
  base: `${controlButton} right-4 top-4`,
});

/** `LightBox.Counter`: a small pill in the top left corner. */
export const lightBoxCounterRecipe = defineRecipe({
  base: "absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm tabular-nums text-white/90 backdrop-blur",
});

/** `LightBox.Caption`: centered text under the media. */
export const lightBoxCaptionRecipe = defineRecipe({
  base: "px-6 py-2 text-center text-sm text-white/80",
});

/** `LightBox.ThumbnailStrip`: a centered, horizontally scrolling row. */
export const lightBoxThumbnailStripRecipe = defineRecipe({
  base: "flex w-full shrink-0 justify-center gap-2 overflow-x-auto px-4 py-3",
});

/**
 * One thumbnail button of `LightBox.ThumbnailStrip`. `state` follows the button's `data-state`
 * (`active` / `inactive`). The image inside is sized by this recipe, so the button needs no extra
 * classes.
 */
export const lightBoxThumbnailRecipe = defineRecipe({
  base: "size-14 shrink-0 overflow-hidden rounded-md ring-2 transition focus-visible:outline-none focus-visible:ring-white [&>img]:size-full [&>img]:object-cover",
  variants: {
    state: {
      active: "opacity-100 ring-white",
      inactive: "opacity-60 ring-transparent hover:opacity-100",
    },
  },
  defaultVariants: { state: "inactive" },
});

/** All LightBox recipes by their `theme.recipes` key, for registering in one go. */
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
