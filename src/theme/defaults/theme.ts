import type { Theme } from "@splenddev/kreativ-core/types";
import { defaultTokens } from "./tokens";
import { defaultSemanticTokens } from "./semanticTokens";
import { defaultTypography } from "./typography";
import { defaultSizes } from "./sizes";
import { defineTheme } from "@splenddev/kreativ-core";
import { defaultRecipes } from "./recipes";

export const defaultTheme = defineTheme({
  tokens: defaultTokens,
  semanticTokens: defaultSemanticTokens,
  typography: defaultTypography,
  recipes: defaultRecipes,
  intensity: 50,
  sizes: defaultSizes,
} as const satisfies Theme);
