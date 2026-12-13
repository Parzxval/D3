# Manual test script

For a person, or an agent driving a browser. Run `deno task dev` and open the local URL with `?seed=121`. Before each section, reload. To read logical state, use `game.state` in the console. To read what has played, use the panel beside the grid, including the `#live` text, or look at the marker.

**Promotion rule:** a bug found by hand or by an agent becomes a permanent test in `core/` before it is fixed, unless it truly lives in `game/`, in which case add a step here.

| #  | Action                                                | Expected observation                                                                                                                                     |
| -- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1  | Load the page                                         | Sand, kelp, sea, cliff cells, and center marker. Goal text and recipe buttons in the panel. No console errors.                                           |
| 2  | Tap the right arrow                                   | The marker slides one cell east. `#live` says `moved to 1, 0`. `player` is `{ x: 1, y: 0 }`.                                                             |
| 3  | Walk into the sea or a cliff                          | The marker lurches and flashes red. `#live` says `blocked by sea` or `blocked by cliff`. `player` has not changed.                                       |
| 4  | Tap an arrow during a walk                            | The tap waits. The marker finishes the walk, then takes that step. It never skips a cell.                                                                |
| 5  | Mash arrows quickly, then stop                        | The marker settles on the cell `player` reports.                                                                                                         |
| 6  | Hold an arrow down                                    | The marker keeps walking. Holding into a wall repeats the bump.                                                                                          |
| 7  | Load `?seed=7`                                        | A different map.                                                                                                                                         |
| 8  | Run `game.state` in the console                       | Plain data: `seed`, `player`, `inventory`, `gathered`, `won`. No terrain list.                                                                           |
| 9  | Press an arrow several times                          | Position and Terrain in the panel change as each step plays, and never ahead of the marker.                                                              |
| 10 | Make the window short, then press the down arrow      | The page does not scroll. The marker moves.                                                                                                              |
| 11 | Click the sound button, then press an arrow           | The button reads `Sound: off`, and the arrow still moves the marker.                                                                                     |
| 12 | Click the sound button again                          | The button reads `Sound: on`, and you hear a two-note chime.                                                                                             |
| 13 | Tab to the sound button and press Space               | It toggles. Arrow keys still move the marker.                                                                                                            |
| 14 | Listen while walking, bumping, gathering, crafting    | A tick per step, a low buzz per bump, a pluck per gather, a chime per craft. **This is the only check that a person can hear them.**                     |
| 15 | On a high-resolution display, or at browser zoom 200% | Grid edges stay sharp. The marker stays centered. Run `document.querySelector("canvas").width`: it is the canvas `clientWidth` times `devicePixelRatio`. |
| 17 | Press G on sand or kelp                               | The marker pulses, cell darkens, and inventory shows the item.                                                                                           |
| 18 | Press G again on the same cell                        | `#live` says `nothing to gather here`. The inventory does not change.                                                                                    |
| 19 | Gather a cell, walk away, walk back                   | The cell is still darkened, and Terrain says `(gathered)`.                                                                                               |
| 20 | Click a recipe you cannot afford                      | `#live` says what is missing. The inventory does not change.                                                                                             |
| 21 | Gather the last item a recipe needs                   | The button shows check only after the gather animation finishes and never before.                                                                        |
| 22 | Tab to a recipe button and press Enter                | It crafts and arrow keys still move the marker afterward.                                                                                                |
| 23 | Craft a raft, then walk into the sea and press G      | The marker enters the sea and the inventory gains a pearl.                                                                                               |
| 24 | With a raft held, click raft again                    | `#live` says `you already have a raft`. Nothing is spent.                                                                                                |
| 25 | Craft the crown                                       | The win banner appears with a chime. Arrows, G, and recipe buttons get deactivated.                                                                      |
