import { DefaultRecipeCollection } from "@splenddev/kreativ-core/types";
import { defaultRecipes } from "../defaults/recipes";

export function getRecipeNames(): (keyof DefaultRecipeCollection)[] {
  return Object.keys(defaultRecipes) as (keyof DefaultRecipeCollection)[];
}
