import { assertEquals } from "@std/assert";
import { apply, newGame } from "./mod.ts";

//I saw that I was able to craft unlimited rafts when playing
Deno.test("an opener you already hold cannot be crafted again", () => {
  const state = newGame(121);
  state.inventory = { raft: 1, driftwood: 3, rope: 1 };
  const before = JSON.parse(JSON.stringify(state));
  const events = apply(state, { type: "craft", recipe: "raft" });
  assertEquals(events, [{ type: "craftFailed", recipe: "raft", missing: {} }]);
  assertEquals(state, before);
});
