import { defineRecipe } from "@splenddev/kreativ-core";

export const headingRecipe = defineRecipe({
  base: "kui-heading",
  variants: {
    balance: { true: "text-balance" },
  },
  defaultVariants: {},
});
