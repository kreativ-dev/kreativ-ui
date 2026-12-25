import { defineRecipe } from "@splenddev/kreativ-core";

/** Skeleton placeholder block. Animation classes come from Loader.css. */
export const skeletonRecipe = defineRecipe({
  base: "block bg-kui-surface-sunken",
  variants: {
    shape: {
      rect: "rounded-md",
      circle: "rounded-full",
      text: "rounded",
      "input-shaped": "rounded-lg",
    },
    animation: { pulse: "animate-pulse", shimmer: "kui-shimmer" },
  },
  defaultVariants: { shape: "rect", animation: "pulse" },
});

const colors = {
  brand: "text-kui-brand",
  neutral: "text-kui-text-muted",
  success: "text-kui-success",
  warning: "text-kui-warning",
  info: "text-kui-info",
  destructive: "text-kui-destructive",
};

/** Spinner svg. Rotation is part of the base — `animation` never changes it. */
export const spinnerRecipe = defineRecipe({
  base: "inline-block shrink-0 animate-spin",
  variants: { color: colors },
  defaultVariants: { color: "brand" },
});

/** Wrapper around the dots. */
export const dotsRecipe = defineRecipe({
  base: "inline-flex items-center gap-1.5",
});

/** A single dot. */
export const dotRecipe = defineRecipe({
  base: "rounded-full bg-current",
  variants: {
    size: { sm: "size-1.5", md: "size-2", lg: "size-3" },
    color: colors,
    animation: { pulse: "kui-dot-bounce", fade: "kui-dot-fade", none: "" },
    active: { true: "opacity-100", false: "opacity-40", unset: "" },
  },
  defaultVariants: {
    size: "md",
    color: "brand",
    animation: "pulse",
    active: "unset",
  },
});

/** Indeterminate progress track and bar. */
export const loaderProgressRecipe = defineRecipe({
  base: "relative h-1 w-full overflow-hidden rounded-full bg-kui-surface-sunken",
});
export const loaderProgressBarRecipe = defineRecipe({
  base: "absolute inset-y-0 left-0 w-1/3 rounded-full bg-kui-brand kui-sweep",
});

/** Loader.Item wrapper (only rendered while loading). */
export const loaderItemRecipe = defineRecipe({
  base: "",
  variants: {
    representation: {
      skeleton: "",
      spinner: "flex items-center justify-center",
      dots: "flex items-center justify-center",
      progress: "flex items-center justify-center",
      empty: "",
    },
  },
  defaultVariants: { representation: "skeleton" },
});

export const loaderRecipes = {
  Skeleton: skeletonRecipe,
  Spinner: spinnerRecipe,
  Dots: dotsRecipe,
  Dot: dotRecipe,
  LoaderProgress: loaderProgressRecipe,
  LoaderProgressBar: loaderProgressBarRecipe,
  LoaderItem: loaderItemRecipe,
};
