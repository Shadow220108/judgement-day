// Shared judge list. Both index.html (the lineup) and game.html (the game) read it.
//
// HOW TO ADD A REAL JUDGE
//   1. Drop their photo (or hand-drawn art, see ASSETS.md) into the judges/ folder, e.g. judges/aoife.jpg
//      (any size; a head-and-shoulders shot works best, it is centre-cropped to a square).
//   2. Set `photo: null` on one of the entries below and change `name` and `title`.
//   Photos are pixelated in the browser. Serve the folder over HTTP (see README.md) so
//   the retro colour palette can be applied; from file:// the photo still shows, just un-quantised.
//
// Fields
//   id            file-name stem for hand-drawn art: judges/<id>-16.png (game) and judges/<id>-64.png (home).
//                 When present these win over the photo. See ASSETS.md.
//   name          shown in the game and on the home screen
//   title         one-line role shown on the home screen
//   photo         path relative to the project folder, or null for a generated placeholder face
//   color         the judge's frame / accent colour
//   speed         fraction of the player's speed
//   releaseAfter  seconds after the round starts before this judge leaves home
//   wobble        chance of a random turn at a junction (0 = relentless)
//   ability       which special move this judge has: hype, rip, huddle or lockin
//   catchphrase   speech-bubble line shown when the ability fires (max ~14 characters)
//   blurb         one-line ability description shown on the intro screen
window.JUDGES = [
  { id: 'johnny', name: 'Johnny', title: 'The Hype Man',     photo: null, color: '#ffb02e', speed: 0.70, releaseAfter: 2,  wobble: 0.12, ability: 'hype',   catchphrase: 'lets gooo!', blurb: 'Sprints at 1.5x speed' },
  { id: 'euan',   name: 'Euan',   title: 'The Ripper',       photo: null, color: '#ff5d73', speed: 0.72, releaseAfter: 5,  wobble: 0.10, ability: 'rip',    catchphrase: 'rip lol', blurb: 'Goes through walls' },
  { id: 'kai',    name: 'Kai',    title: 'The Jolly Guy',    photo: null, color: '#9bec5a', speed: 0.68, releaseAfter: 8,  wobble: 0.20, ability: 'huddle', catchphrase: 'YAYYY huddle!', blurb: 'Calls every judge to you' },
  { id: 'seba',   name: 'Seba',   title: 'Locked In', photo: null, color: '#5ec8ff', speed: 0.70, releaseAfter: 11, wobble: 0.15, ability: 'lockin', catchphrase: 'tldr: lock in', blurb: 'Freezes you for a second' },
];
