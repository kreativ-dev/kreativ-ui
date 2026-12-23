import { resolveRecipe } from "@/theme/recipes/resolveRecipe";
import type { RecipeProps } from "@/theme/recipes/resolveRecipe";
import { useTheme } from "@splenddev/kreativ-core";

export function useRecipe<TName extends string>(
  name: TName,
  className?: string,
  props: RecipeProps = {},
  recipeProps?: Record<string, string>,
) {
  const { theme } = useTheme();

  return resolveRecipe(theme.recipes[name], props, className, recipeProps);
}
