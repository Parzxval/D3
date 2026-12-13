import { TERRAIN } from "./terrain.ts";
import type { Recipe } from "./recipes.ts";

// keeps making whatever is makeable until nothing changes,
// Returns the recipes that can never be made
export function unreachableRecipes(recipes: Recipe[]): string[] {
  const rows = Object.values(TERRAIN);
  const reached = new Set(rows.filter((r) => r.passable).map((r) => r.yields));
  const made = new Set<string>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const recipe of recipes) {
      if (made.has(recipe.name)) continue;
      if (!Object.keys(recipe.inputs).every((i) => reached.has(i))) continue;
      made.add(recipe.name);
      reached.add(recipe.output);
      for (const row of rows) {
        if (row.opensWith === recipe.output) reached.add(row.yields);
      }
      changed = true;
    }
  }
  return recipes.filter((r) => !made.has(r.name)).map((r) => r.name);
}
