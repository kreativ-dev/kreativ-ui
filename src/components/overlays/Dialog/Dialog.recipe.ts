import { defineRecipe } from "@splenddev/kreativ-core";
import { DIALOG_SIZES, DialogSize } from "./Dialog.types";

/** Max-width per size when the dialog is centered at `sm` and up (responsive placement). */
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

/** Width per size for a drawer docked to the left or right. */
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
    compounds.push({
      conditions: { placement: "responsive", size },
      className: responsiveWidth[size],
    });
    compounds.push({
      conditions: { placement: "center", size },
      className: centerWidth[size],
    });
    compounds.push({
      conditions: { placement: "left", size },
      className: drawerWidth[size],
    });
    compounds.push({
      conditions: { placement: "right", size },
      className: drawerWidth[size],
    });
  }
  return compounds;
}

/** The dimmed backdrop. A suspended dialog's backdrop is clear, so stacked dialogs do not double-dim. */
export const dialogOverlayRecipe = defineRecipe({
  base: "fixed inset-0 bg-black/50 backdrop-blur-[2px]",
  variants: {
    stack: {
      top: "",
      suspended: "bg-transparent backdrop-blur-none",
    },
  },
  defaultVariants: { stack: "top" },
});

/**
 * The dialog panel. `placement` decides position and shape; `size` decides width (for sheets and
 * fullscreen it has no effect, because they span the screen).
 */
export const dialogContentRecipe = defineRecipe({
  base: "fixed flex flex-col gap-4 overflow-y-auto overscroll-contain border border-kui-border bg-kui-surface-raised text-kui-text shadow-2xl outline-none",
  variants: {
    placement: {
      responsive:
        "inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-t-2xl border-b-0 p-6 sm:inset-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-h-[85dvh] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border-b",
      center:
        "left-1/2 top-1/2 max-h-[85dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6",
      top: "inset-x-0 top-0 max-h-[90dvh] w-full rounded-b-2xl border-t-0 p-6",
      bottom:
        "inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-t-2xl border-b-0 p-6",
      left: "inset-y-0 left-0 h-dvh max-w-full rounded-r-2xl border-l-0 p-6",
      right: "inset-y-0 right-0 h-dvh max-w-full rounded-l-2xl border-r-0 p-6",
      fullscreen: "inset-0 h-dvh w-dvw max-w-none rounded-none border-0 p-0",
    },
    size: {
      sm: "",
      md: "",
      lg: "",
      xl: "",
      full: "",
    },
  },
  defaultVariants: { placement: "responsive", size: "md" },
  compoundVariants: buildContentCompoundVariants(),
});

/** `Dialog.Title`. */
export const dialogTitleRecipe = defineRecipe({
  base: "text-lg font-semibold leading-snug tracking-tight text-kui-text",
});

/** `Dialog.Description`. */
export const dialogDescriptionRecipe = defineRecipe({
  base: "text-sm text-kui-text-muted",
});

/** `Dialog.Footer`: stacked on small screens (primary action first), a right-aligned row from `sm` up. */
export const dialogFooterRecipe = defineRecipe({
  base: "mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end",
});

/**
 * `Dialog.Close`. Deliberately minimal (a focus ring and a muted tone): most close buttons are your
 * own `Button` through `asChild`.
 */
export const dialogCloseRecipe = defineRecipe({
  base: "inline-flex items-center justify-center rounded-md text-kui-text-muted transition-colors hover:text-kui-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kui-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50",
});

/** `Dialog.StepIndicator`: the row that holds the dots. */
export const dialogStepIndicatorRecipe = defineRecipe({
  base: "flex items-center justify-center gap-1.5",
});

/** One dot of `Dialog.StepIndicator`. */
export const dialogStepDotRecipe = defineRecipe({
  base: "size-2 rounded-full transition-colors",
  variants: {
    state: {
      complete: "bg-kui-brand/50",
      active: "bg-kui-brand",
      upcoming: "bg-kui-border",
    },
  },
  defaultVariants: { state: "upcoming" },
});

/** All Dialog recipes by their `theme.recipes` key, for registering in one go. */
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
