import { assert, assertEquals } from "@std/assert";
import { apply, type Command, newGame } from "./mod.ts";
import run from "./run.json" with { type: "json" };

function replay() {
  const state = newGame(run.seed);
  const events = (run.commands as Command[]).flatMap((c) => apply(state, c));
  return { state, events };
}

Deno.test("the run finishes the game, identically every time", () => {
  const first = replay();
  assert(first.state.won);
  const start = Date.now();
  while (Date.now() === start);
  assertEquals(replay(), first);
});
