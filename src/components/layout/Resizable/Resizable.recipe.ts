import { defineRecipe } from "@splenddev/kreativ-core";

/**
 * Recipes for Resizable. Registered by PascalCase key in kreativ-core's `DefaultRecipeCollection`:
 * `ResizableRoot`, `ResizablePanel`, `ResizableHandle`, `ResizableBox`, `ResizableBoxHandle`.
 * Flat per-part recipes, same as Card.
 */
export const resizableRootRecipe = defineRecipe({
  base: "flex h-full w-full overflow-hidden data-[dragging=true]:select-none",
  variants: {
    direction: { horizontal: "flex-row", vertical: "flex-col" },
  },
  defaultVariants: { direction: "horizontal" },
});

export const resizablePanelRecipe = defineRecipe({
  base: "relative min-h-0 min-w-0 overflow-hidden",
});

export const resizableHandleRecipe = defineRecipe({
  base:
    "relative flex shrink-0 items-center justify-center bg-kui-border outline-none transition-colors " +
    "hover:bg-kui-brand focus-visible:bg-kui-brand focus-visible:ring-2 focus-visible:ring-kui-brand " +
    "data-[dragging=true]:bg-kui-brand data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 " +
    "after:absolute after:content-['']",
  variants: {
    direction: {
      horizontal: "w-px cursor-col-resize after:inset-y-0 after:-inset-x-1",
      vertical: "h-px cursor-row-resize after:inset-x-0 after:-inset-y-1",
    },
  },
  defaultVariants: { direction: "horizontal" },
});

export const resizableBoxRecipe = defineRecipe({
  base: "relative data-[resizing=true]:select-none",
});

export const resizableBoxHandleRecipe = defineRecipe({
  base:
    "absolute z-10 bg-transparent outline-none transition-colors hover:bg-kui-brand/40 " +
    "focus-visible:bg-kui-brand/40 focus-visible:ring-2 focus-visible:ring-kui-brand " +
    "data-[resizing=true]:bg-kui-brand/40 data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
  variants: {
    edge: {
      top: "inset-x-0 top-0 h-1.5 -translate-y-1/2 cursor-row-resize",
      bottom: "inset-x-0 bottom-0 h-1.5 translate-y-1/2 cursor-row-resize",
      left: "inset-y-0 left-0 w-1.5 -translate-x-1/2 cursor-col-resize",
      right: "inset-y-0 right-0 w-1.5 translate-x-1/2 cursor-col-resize",
      "top-left":
        "left-0 top-0 size-3 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize",
      "top-right":
        "right-0 top-0 size-3 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize",
      "bottom-left":
        "bottom-0 left-0 size-3 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize",
      "bottom-right":
        "bottom-0 right-0 size-3 translate-x-1/2 translate-y-1/2 cursor-nwse-resize",
    },
  },
});

export const resizableRecipes = {
  ResizableRoot: resizableRootRecipe,
  ResizablePanel: resizablePanelRecipe,
  ResizableHandle: resizableHandleRecipe,
  ResizableBox: resizableBoxRecipe,
  ResizableBoxHandle: resizableBoxHandleRecipe,
};
