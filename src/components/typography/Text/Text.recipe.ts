import { defineRecipe } from "@splenddev/kreativ-core";

export const textRecipe = defineRecipe({
  base: "kui-text",
  variants: {
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
      justify: "text-justify",
    },
    weight: {
      thin: "font-thin",
      light: "font-light",
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
      extrabold: "font-extrabold",
      black: "font-black",
    },
    italic: { true: "italic" },
    truncate: { true: "truncate" },
    clamp: {
      true: "overflow-hidden text-ellipsis [display:-webkit-box] [-webkit-box-orient:vertical]",
    },
  },
  defaultVariants: {},
});
