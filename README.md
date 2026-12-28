# Chore Overboard

**Play: https://talalasmari.github.io/chore/**

An original 2D party platformer for one to four players, on one screen or online. A crew of sea critters
races through chores aboard a leaky submarine while rivals set off its gadgets.

Open `index.html` in a browser. There is nothing to build or install. To put it on a website, upload the
folder and embed it:

```html
<iframe src="chore-overboard/index.html" width="960" height="540" allow="fullscreen; gamepad; autoplay; clipboard-write; web-share; microphone" style="border:0"></iframe>
```

| Player | Left, right | Jump | Act, duck, slide |
|---|---|---|---|
| 1 | A, D | W | S |
| 2 | Left, Right arrows | Up arrow | Down arrow |
| 3 | J, L | I | K |
| 4 | Numpad 4, 6 | Numpad 8 | Numpad 5 |

Keys, the shift timer (on or off, 10 to 60 seconds) and hearts (three or one) can be changed in Settings. Gamepads and touch also work.

The game is in English and Arabic (right to left). Switch in Settings. All text is in `js/lang.js`.

## Boats

| Boat | What is different |
|---|---|
| Soggy Crumpet | Two tall bubble tubes. The easiest to learn |
| Rusty Kettle | One way up, two ways down |
| Frozen Pickle | Icy floors that you skid on, falling icicles |
| Dim Sardine | The lights keep failing. Rattling traps glow. Tongues along the floor to jump over |
| Dizzy Whelk | Waves tip the boat and throw everyone sideways. Hold Act to brace. Custard cannons |

Each boat has 11 to 14 chores, some with three stops. Longer chores and the boat's own trouble get worse with the difficulty.
Chore spots can be mixed up so they move every game, and Surprise boat picks a different boat each time.

During a game, tap the title of the chore list to fold it away or open it again. The device remembers the choice.

## Playing online

Choose Play online, then Host a game. Send your friend the link, or the five-character code. Up to four devices can join.
The host picks the game, boat, difficulty and rules. A friend picks their name, critter, keys, language and auto-switch.

- The folder must be on a website with an `https://` address. The link is that address with `#join-CODE` on the end.
- The host keeps the game open. If a friend drops out, the computer plays for them until they are back.
- Devices connect directly to each other (WebRTC), so players' internet addresses are visible to each other's devices, as in most
  direct online games. Play with people you know.
- To find each other, devices use the free public PeerJS server (`0.peerjs.com`) and its relay. It has no uptime promise. To run your
  own, start one with `npx peer --port 9000` on a server with https, and add this to `index.html` above the other scripts:

```html
<script>window.CHORE_NET = { peer: { host: 'play.example.com', port: 443, path: '/', secure: true } };</script>
```

### Voice

In online games a microphone button sits in the top corner (or press M). It starts off, and the browser asks for permission the
first time. Voices go straight between the devices, are not recorded, and stop when the button is off. Each player can turn down
friends' voices in Settings. The page must be on `https://`. The code is in `js/voice.js`.

All online code is in `js/net.js`. PeerJS is in `js/vendor/` (MIT licence).
If one player gets a new version of the game, everyone needs it: change `version` in `js/net.js` when the messages change.

## Difficulty and auto-switch

There are five difficulty levels, tuned in `LEVELS` in `js/world.js`. Each player can also turn on auto-switch,
which moves their gremlin to the trap best placed to catch the sailor. They still choose when to fire.

## Where things are

- `js/core.js`: input, saved settings, sound and music (all synthesised)
- `js/world.js`: boats, chores and gadgets. Add a boat by adding an entry to `BOATS`. `WAVE`, `DARK` and `ICE_GRIP` tune the hazards
- `js/places.js`: art for the three newer boats
- `js/crew.js`: art for the newer critters
- `js/critter.js`: movement. All control tuning is in `MOVE`
- `js/game.js`: modes and rules. Timings are the constants at the top
- `js/ai.js`: computer players
- `js/art.js`, `js/render.js`: drawing and camera
- `js/ui.js`: menus, in-game display, main loop

Fonts: Bungee, Barlow Semi Condensed, Lalezar and Tajawal, SIL Open Font License (`fonts/LICENSE.txt`).
