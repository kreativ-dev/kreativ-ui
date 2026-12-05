import { defineRecipe } from "@splenddev/kreativ-core";

export const tableRootRecipe = defineRecipe({
  base: [
    "kui-table w-full border-collapse text-sm",

    "[&_thead_tr]:bg-kui-surface [&_tbody_tr]:bg-kui-surface",
    "[&_tbody_tr:hover]:bg-[color-mix(in_oklab,rgb(var(--kui-table-tint,var(--kui-colors-text)))_12%,rgb(var(--kui-colors-surface)))]",
  ].join(" "),
  variants: {
    variant: {
      plain: "",

      stripe:
        "[&_tbody_tr:nth-child(even):not(:hover)]:bg-[color-mix(in_oklab,rgb(var(--kui-table-tint,var(--kui-colors-text)))_6%,rgb(var(--kui-colors-surface)))]",
      border: "[&_tbody_tr]:border-t [&_tbody_tr]:border-kui-border",
    },
    showColumnBorder: {
      true: "[&_td]:border-r [&_th]:border-r [&_td:last-child]:border-r-0 [&_th:last-child]:border-r-0 [&_td]:border-kui-border [&_th]:border-kui-border",
      false: "",
    },
  },
  defaultVariants: {
    variant: "plain",
    showColumnBorder: "false",
  },
});

export const tableColorRecipe = defineRecipe({
  base: "",
  variants: {
    color: {
      neutral: "",
      brand: "[--kui-table-tint:var(--kui-colors-brand)]",
      success: "[--kui-table-tint:var(--kui-colors-success)]",
      warning: "[--kui-table-tint:var(--kui-colors-warning)]",
      error: "[--kui-table-tint:var(--kui-colors-destructive)]",
      info: "[--kui-table-tint:var(--kui-colors-info)]",
    },
  },
});

export const tableHeaderRecipe = defineRecipe({
  base: "kui-table-header",
  variants: {
    sticky: {
      true: "sticky top-0 z-[4] bg-kui-surface",
      false: "",
    },
  },
  defaultVariants: {
    sticky: "false",
  },
});

export const tableStickyCellRecipe = defineRecipe({
  base: "bg-inherit",
  variants: {
    sticky: {
      start: "sticky left-0 z-[1]",
      end: "sticky right-0 z-[1]",
    },
    corner: {
      true: "z-[3]",
      false: "",
    },
  },
});

export const tableStackCardRecipe = defineRecipe({
  base: "kui-table-stack-row block rounded-kui-md border border-kui-border p-kui-3",
});

export const tableStackGridRecipe = defineRecipe({
  base: "grid gap-kui-2",
});

export const tableRecipes = {
  TableRoot: tableRootRecipe,
  TableColor: tableColorRecipe,
  TableHeader: tableHeaderRecipe,
  TableStickyCell: tableStickyCellRecipe,
  TableStackCard: tableStackCardRecipe,
  TableStackGrid: tableStackGridRecipe,
};
