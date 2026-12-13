// The rules of the game. There is no clock here: a command updates the state at
// once, and the events it returns are a record of what happened. Whoever called
// apply() decides how, or whether, to show them over time.

import { isPassable, TERRAIN, type Terrain, terrainAt } from "./terrain.ts";
import { CAPSTONE, type Recipe, RECIPES } from "./recipes.ts";

export type Cell = { x: number; y: number };
export type Direction = "north" | "south" | "east" | "west";
export type Inventory = Record<string, number>;

// Plain data that survives JSON. Terrain is absent because the seed can recompute
// it: besides the seed, only what the player has caused belongs here.
export type GameState = {
  seed: number;
  player: Cell;
  inventory: Inventory;
  gathered: Record<string, true>;
  won: boolean;
};

// Command: https://gameprogrammingpatterns.com/command.html
export type Command =
  | { type: "move"; direction: Direction }
  | { type: "gather" }
  | { type: "craft"; recipe: string };

// Domain Event: https://martinfowler.com/eaaDev/DomainEvent.html
export type GameEvent =
  | { type: "moved"; from: Cell; to: Cell }
  | { type: "blocked"; at: Cell; toward: Cell; terrain: Terrain }
  | { type: "gathered"; at: Cell; item: string; inventory: Inventory }
  | { type: "gatherFailed" }
  | { type: "crafted"; recipe: string; inventory: Inventory }
  | { type: "craftFailed"; recipe: string; missing: Inventory }
  | { type: "won" };

const STEPS: Record<Direction, Cell> = {
  north: { x: 0, y: -1 },
  south: { x: 0, y: 1 },
  east: { x: 1, y: 0 },
  west: { x: -1, y: 0 },
};

// Singleton, avoided on purpose: tests make as many games as they need. https://gameprogrammingpatterns.com/singleton.html
export function newGame(seed: number): GameState {
  return {
    seed,
    player: { x: 0, y: 0 },
    inventory: {},
    gathered: {},
    won: false,
  };
}

// The single way in. It updates the state it is given and returns the events.
export function apply(state: GameState, command: Command): GameEvent[] {
  if (state.won) return [];
  switch (command.type) {
    case "move":
      return move(state, command.direction);
    case "gather":
      return gather(state);
    case "craft":
      return craft(state, command.recipe);
  }
}

//Function to see what cell yields at in current state, null if nothing
export function yieldAt(state: GameState, { x, y }: Cell): string | null {
  if (state.gathered[`${x},${y}`]) return null;
  return TERRAIN[terrainAt(state.seed, x, y)].yields;
}

//See what is missing for recipe, empty = ready
export function missingFor(state: GameState, recipe: Recipe): Inventory {
  const missing: Inventory = {};
  for (const [item, need] of Object.entries(recipe.inputs)) {
    const have = state.inventory[item] ?? 0;
    if (have < need) missing[item] = need - have;
  }
  return missing;
}

function move(state: GameState, direction: Direction): GameEvent[] {
  const step = STEPS[direction];
  // Events are retained and played back later, while state keeps changing. So an
  // event gets cells of its own, never an object that state still holds.
  // Aliasing Bug: https://martinfowler.com/bliki/AliasingBug.html
  // Cells in events act as a Value Object: https://martinfowler.com/bliki/ValueObject.html
  const from = { ...state.player };
  const to = { x: from.x + step.x, y: from.y + step.y };
  const terrain = terrainAt(state.seed, to.x, to.y);
  if (!isPassable(terrain, state.inventory)) {
    return [{ type: "blocked", at: from, toward: to, terrain }];
  }
  state.player.x = to.x;
  state.player.y = to.y;
  return [{ type: "moved", from, to }];
}

function gather(state: GameState): GameEvent[] {
  const at = { ...state.player };
  const item = yieldAt(state, at);
  if (!item) return [{ type: "gatherFailed" }];
  state.gathered[`${at.x},${at.y}`] = true;
  state.inventory[item] = (state.inventory[item] ?? 0) + 1;
  return [{ type: "gathered", at, item, inventory: { ...state.inventory } }];
}

function craft(state: GameState, name: string): GameEvent[] {
  const recipe = RECIPES.find((r) => r.name === name);
  if (!recipe) return [{ type: "craftFailed", recipe: name, missing: {} }];
  // this fixes error for step 7; makes sure you can only craft "key" items once
  const isOpener = Object.values(TERRAIN).some((t) =>
    t.opensWith === recipe.output
  );
  if (isOpener && (state.inventory[recipe.output] ?? 0) > 0) {
    return [{ type: "craftFailed", recipe: name, missing: {} }];
  }
  const missing = missingFor(state, recipe);
  if (Object.keys(missing).length > 0) {
    return [{ type: "craftFailed", recipe: name, missing }];
  }
  for (const [item, need] of Object.entries(recipe.inputs)) {
    state.inventory[item] -= need;
  }
  state.inventory[recipe.output] = (state.inventory[recipe.output] ?? 0) + 1;
  const events: GameEvent[] = [
    { type: "crafted", recipe: name, inventory: { ...state.inventory } },
  ];
  if (name === CAPSTONE) {
    state.won = true;
    events.push({ type: "won" });
  }
  return events;
}
