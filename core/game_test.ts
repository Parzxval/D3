import { assert, assertEquals } from "@std/assert";
import {
  apply,
  CAPSTONE,
  type GameState,
  isPassable,
  newGame,
  RECIPES,
  TERRAIN,
  unreachableRecipes,
} from "./mod.ts";

const copy = (s: GameState) => JSON.parse(JSON.stringify(s));

Deno.test("gather once per cell", () => {
  const state = newGame(121);
  const [kept] = apply(state, { type: "gather" });
  assertEquals(kept.type, "gathered");
  assertEquals(Object.keys(state.gathered), ["0,0"]); // only changed cells
  const before = copy(state);
  assertEquals(apply(state, { type: "gather" }), [{ type: "gatherFailed" }]);
  assertEquals(state, before);
  assert(kept.type === "gathered");
  state.inventory[kept.item] = 99;
  assertEquals(kept.inventory[kept.item], 1);
});

Deno.test("crafting spend input, falure gives reason why", () => {
  const state = newGame(121);
  const before = copy(state);
  assertEquals(apply(state, { type: "craft", recipe: "rope" }), [{
    type: "craftFailed",
    recipe: "rope",
    missing: RECIPES[0].inputs,
  }]);
  assertEquals(state, before);
  state.inventory = { kelp: 4 };
  const [kept] = apply(state, { type: "craft", recipe: "rope" });
  apply(state, { type: "craft", recipe: "rope" });
  assertEquals(kept, {
    type: "crafted",
    recipe: "rope",
    inventory: { kelp: 2, rope: 1 },
  });
});

Deno.test("content: every recipe input can be gathered or made", () => {
  const sources = new Set<string | null>(
    Object.values(TERRAIN).map((t) => t.yields),
  );
  for (const r of RECIPES) sources.add(r.output);
  for (const r of RECIPES) {
    for (const item of Object.keys(r.inputs)) {
      assert(sources.has(item), `${r.name} needs ${item}, which has no source`);
    }
  }
});

Deno.test("the sea is shut before raft, open after", () => {
  assertEquals(isPassable("sea", {}), false);
  assertEquals(isPassable("sea", { raft: 1 }), true);
});

Deno.test("everything reachable but selfneeding recipe is not", () => {
  assertEquals(unreachableRecipes(RECIPES), []);
  const broken = [...RECIPES, { name: "x", inputs: { x: 1 }, output: "x" }];
  assertEquals(unreachableRecipes(broken), ["x"]);
});

Deno.test("the capstone is reachable and ends the game", () => {
  assert(!unreachableRecipes(RECIPES).includes(CAPSTONE));
  const state = newGame(121);
  state.inventory = { pearl: 3, rope: 1 };
  const events = apply(state, { type: "craft", recipe: CAPSTONE });
  assertEquals(events.map((e) => e.type), ["crafted", "won"]);
  const after = copy(state);
  assertEquals(apply(state, { type: "move", direction: "east" }), []);
  assertEquals(apply(state, { type: "gather" }), []);
  assertEquals(apply(state, { type: "craft", recipe: "rope" }), []);
  assertEquals(state, after);
});
