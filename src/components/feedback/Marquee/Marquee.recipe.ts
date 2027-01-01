import { defineRecipe } from "@splenddev/kreativ-core";

export const marqueeRecipe = defineRecipe({
  base: "w-full",
  variants: {
    vertical: {
      true: "h-full",
      false: "",
    },
    fade: {
      true: "",
      false: "",
    },
  },
  defaultVariants: {
    vertical: false,
    fade: true,
  },
  compoundVariants: [],
});
