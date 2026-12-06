# Judgement Day: setup guide

## 1. Run it

You need Python 3, which comes with macOS and most Linux; on Windows, install it from python.org.

1. Unzip `judgement-day.zip`.
2. Open a terminal in the `judgement-day` folder.
3. Run:

   ```
   python3 -m http.server 8000
   ```

   (on Windows: `py -m http.server 8000`)
4. Open **http://localhost:8000** in Chrome.
5. Press **F11** for fullscreen. On a Mac, use Ctrl+Cmd+F.

Run it through the server: double-clicking `index.html` loads the game, but some features need the page served over http.

## 2. Controls

| Key | What it does |
|---|---|
| Enter / Space / click START | Start from the home screen |
| Arrow keys or WASD | Move |
| M | Mute or unmute |
| Esc | Back to the home screen |
| Enter (after a win or loss) | Play again |

## 3. On the projector

- **Screen resolution:** set the laptop to 1920×1080 if possible. The game scales by whole numbers so the pixels stay sharp: 3× at 1080p and 2× at 720p.
- **Fullscreen and zoom:** mirror the display or move the browser to the projector, press F11, and set browser zoom to 100% (Ctrl+0 or Cmd+0).
- **Sound:** browsers only play sound after the first key press or click, so press START once before the demo.
- **Wi-Fi:** none is needed. Everything is in the folder, fonts included.

## 4. Change things

| To change | Edit |
|---|---|
| Judge names, titles, catchphrases, speed | `js/judges.js` (`speed` is a fraction of the player's speed; lower is easier) |
| Judge faces | Replace `judges/<id>-16.png` (in game) and `judges/<id>-64.png` (home screen). The ids are `johnny`, `euan`, `kai`, `seba`. |
| The player, coins, walls, background, start button | Replace the matching file in `assets/sprites/`. Sizes are in `ASSETS.md`. |
| Sounds | Replace the matching file in `assets/sound/` with one of the same name (`CREDITS.txt` lists them) |
| Music | Add `assets/sound/music.ogg` (not wired in yet) |

After a change, refresh the page. If an image doesn't update, hard-refresh: Ctrl+Shift+R, or Cmd+Shift+R on a Mac.

## 5. If something goes wrong

- **Blank page or old version:** hard-refresh, and check the terminal is still running the server.
- **"Address already in use":** use another port, e.g. `python3 -m http.server 8080`, then open `localhost:8080`.
- **No sound:** press M (it may be muted), and click once on the page.
- **Too hard or too easy:** lower or raise the `speed` values in `js/judges.js`, e.g. 0.70 down to 0.60.

## Credits

- Sound effects: Juhani Junkala, CC0.
- Player ghost: "Ghosts" on OpenGameArt, CC0.
- Font: Press Start 2P (SIL Open Font License).
- Judge portraits made from photos, with each judge's permission.
