# Art and sound files

The game is drawn at 16 px per tile and scaled up, so draw everything at 1×, pixel for pixel. Use PNG with transparency and hard edges.

Every file is optional. If one is missing, the game draws built-in art instead, so you can replace files one at a time.

## Sprites (`assets/sprites/`)

| File | Size | What it is |
|---|---|---|
| `player.png` | square frames in a row, 16 to 20 px | The player. **1 frame:** used for every direction. **2 frames:** a float animation. **8 frames:** right ×2, left ×2, up ×2, down ×2. Frames bigger than 16 px are drawn centred. |
| `wall.png` | 16 × 16 | Texture for the thin walls. |
| `walls.png` | 256 × 16 (16 tiles) | Optional wall tileset. Tile number = which neighbours are walls: up 1 + right 2 + down 4 + left 8. Used instead of `wall.png` when present. |
| `background.png` | any size, must tile seamlessly | Maze floor and screen background. |
| `pellet.png` | 16 × 16 | A coin, drawn in the middle of the cell. |
| `power.png` | 32 × 16 (2 frames) | The Ship It power-up, blinking. |
| `start.png` | about 64 × 16 | Start button on the home screen. |
| `logo.png` | up to 320 × 40 | Title on the home screen. |
| `floor.png` | 16 × 16 | Alternative plain floor tile. |
| `life.png` | 8 × 8 | Lives icon. |
| `duck.png` | 16 × 16 | The rubber duck pickup and throwable (also the small icon in the top bar). The built-in 12 × 12 yellow duck is used without it. |
| `panel.png` | 24 × 24 | Message box, drawn as a 9-slice with 8 px corners. |
| `bubble.png` | 24 × 24 | Speech bubble, drawn as a 9-slice with 8 px corners. |
| `judge-frame.png` | 18 × 18 | Border around a judge's face, recoloured per judge. |
| `judge-scared.png` | 16 × 16 | Overlay on a scared judge. |
| `player-caught.png` | 64 × 16 (4 frames) | The player getting caught. |
| `ability-hype.png`, `ability-rip.png`, `ability-huddle.png`, `ability-lockin.png` | 16 × 16 | Icons shown in the speech bubbles. |

## Judges (`judges/`)

- `judges/<id>-16.png`: the face in the maze.
- `judges/<id>-64.png`: the portrait on the home screen and the intro screen.

`<id>` is the `id` in `js/judges.js`. You can also set `photo` in `js/judges.js` to a normal photo, and the game pixelates it in the browser.

## Sound (`assets/sound/`)

| Group | Files |
|---|---|
| Game | `pellet`, `power`, `ship-it-ending`, `eat-judge`, `judge-release`, `caught`, `win`, `lose`, `start`, `menu-select` |
| Abilities | `ability-hype`, `ability-rip`, `ability-huddle`, `ability-lockin` |
| Countdown and intro | `countdown`, `go`, `whoosh` |
| Ducks and pause | `throw`, `stun`, `duck-pickup`, `duck-spawn`, `pause` |

Use `.wav` files. To swap a sound, save a new file under the same name. `CREDITS.txt` lists where each sound came from. The background music is not a file: it is generated in code (`js/music.js`).
