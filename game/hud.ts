import { type GameEvent, type GameState, terrainAt } from "../core/mod.ts";

const $ = (id: string) => document.getElementById(id)!;
const list = (items: Record<string, number>) =>
  Object.entries(items).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`)
    .join(", ");

function describe(event: GameEvent): string {
  switch (event.type) {
    case "moved":
      return `moved to ${event.to.x}, ${event.to.y}`;
    case "blocked":
      return `blocked by ${event.terrain} at ${event.toward.x}, ${event.toward.y}`;
    case "gathered":
      return `gathered ${event.item}`;
    case "gatherFailed":
      return "nothing to gather here";
    case "crafted":
      return `crafted ${event.recipe}`;
    case "craftFailed":
      return Object.keys(event.missing).length > 0
        ? `can't craft ${event.recipe}: need ${list(event.missing)}`
        : `you already have a ${event.recipe}`;
    case "won":
      return "yay!!! you made the crown! :>";
  }
}

// The readout, as ordinary page elements that CSS can style and that assistive
// tools can read. It changes only as events play.
export class Hud {
  private readonly seed: number;
  private readonly gathered = new Set<string>();

  constructor(state: GameState) {
    this.seed = state.seed;
    this.showPosition(state.player.x, state.player.y);
  }

  show(event: GameEvent) {
    $("live").textContent = describe(event);
    if (event.type === "moved") this.showPosition(event.to.x, event.to.y);
    if (event.type === "gathered") {
      this.gathered.add(`${event.at.x},${event.at.y}`);
      this.showPosition(event.at.x, event.at.y);
    }
    if ("inventory" in event) {
      $("inventory").textContent = list(event.inventory);
    }
    if (event.type === "won") $("banner").hidden = false;
  }

  private showPosition(x: number, y: number) {
    $("position").textContent = `${x}, ${y}`;
    $("terrain").textContent = terrainAt(this.seed, x, y) +
      (this.gathered.has(`${x},${y}`) ? " (gathered)" : "");
  }
}
