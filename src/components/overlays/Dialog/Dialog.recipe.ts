import { defineRecipe } from "@splenddev/kreativ-core";
import { DIALOG_SIZES, DialogSize } from "./Dialog.types";

/** Max-width per size when centered at `sm` and up. */
const responsiveWidth: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
  full: "sm:max-w-[calc(100%-2rem)]",
};

/** Max-width per size when centered at every screen size. */
const centerWidth: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[calc(100%-2rem)]",
};

/** Width per size for left and right drawers. */
const drawerWidth: Record<DialogSize, string> = {
  sm: "w-72",
  md: "w-96",
  lg: "w-[32rem]",
  xl: "w-[44rem]",
  full: "w-full",
};

function buildContentCompoundVariants() {
  const compounds: Array<{
    conditions: Record<string, string>;
    className: string;
  }> = [];

  for (const size of DIALOG_SIZES) {
    compounds.push(
      {
        conditions: { placement: "responsive", size },
        className: responsiveWidth[size],
      },
      {
        conditions: { placement: "center", size },
        className: centerWidth[size],
      },
      {
        conditions: { placement: "left", size },
        className: drawerWidth[size],
      },
      {
        conditions: { placement: "right", size },
        className: drawerWidth[size],
      },
    );
  }

  return compounds;
}

/**
 * Dialog backdrop.
 * Suspended dialogs have transparent backdrops to prevent double-dimming.
 */
export const dialogOverlayRecipe = defineRecipe({
  base: ["fixed inset-0", "bg-kui-overlay/50", "backdrop-blur-sm"].join(" "),
  variants: {
    stack: {
      top: "",
      suspended: "bg-transparent backdrop-blur-none",
    },
  },
  defaultVariants: { stack: "top" },
});

/**
 * Dialog panel.
 *
 * `placement` determines positioning and shape.
 * `size` determines width where applicable.
 */
export const dialogContentRecipe = defineRecipe({
  base: [
    "fixed flex flex-col",
    "gap-kui-4",
    "overflow-y-auto overscroll-contain",
    "border border-kui-border",
    "bg-kui-surface",
    "text-kui-text",
    "shadow-kui-xl",
    "outline-none",
  ].join(" "),

  variants: {
    placement: {
      responsive: [
        "inset-x-0 bottom-0",
        "max-h-[90dvh] w-full",
        "rounded-t-kui-2xl border-b-0 p-kui-6",
        "sm:inset-auto sm:bottom-auto",
        "sm:left-1/2 sm:top-1/2",
        "sm:max-h-[85dvh]",
        "sm:max-w-[calc(100%-2rem)]",
        "sm:-translate-x-1/2 sm:-translate-y-1/2",
        "sm:rounded-kui-2xl sm:border-b",
      ].join(" "),

      center: [
        "left-1/2 top-1/2",
        "max-h-[85dvh] w-[calc(100%-2rem)]",
        "-translate-x-1/2 -translate-y-1/2",
        "rounded-kui-2xl p-kui-6",
      ].join(" "),

      top: [
        "inset-x-0 top-0",
        "max-h-[90dvh] w-full",
        "rounded-b-kui-2xl border-t-0 p-kui-6",
      ].join(" "),

      bottom: [
        "inset-x-0 bottom-0",
        "max-h-[90dvh] w-full",
        "rounded-t-kui-2xl border-b-0 p-kui-6",
      ].join(" "),

      left: [
        "inset-y-0 left-0",
        "h-dvh w-full max-w-full",
        "rounded-r-kui-2xl border-l-0 p-kui-6",
      ].join(" "),

      right: [
        "inset-y-0 right-0",
        "h-dvh w-full max-w-full",
        "rounded-l-kui-2xl border-r-0 p-kui-6",
      ].join(" "),

      fullscreen: [
        "inset-0",
        "h-dvh w-full max-w-none",
        "rounded-none border-0 p-0",
      ].join(" "),
    },

    size: {
      sm: "",
      md: "",
      lg: "",
      xl: "",
      full: "",
    },
  },

  defaultVariants: {
    placement: "responsive",
    size: "md",
  },

  compoundVariants: buildContentCompoundVariants(),
});

/** Dialog title. */
export const dialogTitleRecipe = defineRecipe({
  base: [
    "text-kui-lg",
    "font-kui-semibold",
    "leading-kui-snug",
    "tracking-kui-tight",
    "text-kui-text",
  ].join(" "),
});

/** Dialog description. */
export const dialogDescriptionRecipe = defineRecipe({
  base: "text-kui-sm text-kui-text-muted",
});

/** Dialog footer. Primary action appears first on small screens. */
export const dialogFooterRecipe = defineRecipe({
  base: [
    "mt-kui-2",
    "flex flex-col-reverse gap-kui-2",
    "sm:flex-row sm:items-center sm:justify-end",
  ].join(" "),
});

/** Dialog close control. */
export const dialogCloseRecipe = defineRecipe({
  base: [
    "inline-flex items-center justify-center",
    "rounded-kui-md",
    "text-kui-text-muted",
    "transition-colors",
    "hover:text-kui-text",
    "focus-visible:outline-none",
    "focus-visible:ring-2 focus-visible:ring-kui-brand",
    "focus-visible:ring-offset-2",
    "focus-visible:ring-offset-kui-surface",
    "disabled:pointer-events-none disabled:opacity-50",
  ].join(" "),
});

/** Row holding the step indicators. */
export const dialogStepIndicatorRecipe = defineRecipe({
  base: "flex items-center justify-center gap-kui-1.5",
});

/** Individual step indicator. */
export const dialogStepDotRecipe = defineRecipe({
  base: "size-kui-2 rounded-kui-full transition-colors",

  variants: {
    state: {
      complete: "bg-kui-brand/50",
      active: "bg-kui-brand",
      upcoming: "bg-kui-border",
    },
  },

  defaultVariants: {
    state: "upcoming",
  },
});

/** All Dialog recipes by their `theme.recipes` key. */
export const dialogRecipes = {
  DialogOverlay: dialogOverlayRecipe,
  DialogContent: dialogContentRecipe,
  DialogTitle: dialogTitleRecipe,
  DialogDescription: dialogDescriptionRecipe,
  DialogFooter: dialogFooterRecipe,
  DialogClose: dialogCloseRecipe,
  DialogStepIndicator: dialogStepIndicatorRecipe,
  DialogStepDot: dialogStepDotRecipe,
} as const;
