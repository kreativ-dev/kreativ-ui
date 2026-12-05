import { defineRecipe } from "@splenddev/kreativ-core";

export const codeBlockRecipe = defineRecipe({
  base: "relative overflow-hidden rounded-lg bg-kui-surface-sunken text-kui-text",
  variants: {
    variant: {
      outline: "border border-kui-border",
      filled: "border border-transparent",
    },
    size: {
      sm: "[--kui-code-pad:0.625rem]",
      md: "[--kui-code-pad:0.875rem]",
      lg: "[--kui-code-pad:1.125rem]",
    },
  },
  defaultVariants: { variant: "outline", size: "md" },
});

export const codeBlockHeaderRecipe = defineRecipe({
  base: "flex items-center justify-between gap-2 border-b border-kui-border px-[var(--kui-code-pad)] py-1.5 text-xs text-kui-text-muted",
});

export const codeBlockContentRecipe = defineRecipe({
  base: "relative overflow-hidden",
});

export const codeBlockRecipes = {
  CodeBlock: codeBlockRecipe,
  CodeBlockHeader: codeBlockHeaderRecipe,
  CodeBlockContent: codeBlockContentRecipe,
};
