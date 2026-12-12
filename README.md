# Valley Lift

An open-world helicopter mercenary game in a single HTML file. You fly a 1970s utility helicopter round a large valley shared by rival factions, and take whatever work you like: hauling supplies, flying troops and the wounded, smuggling, firefighting, rescues, hunting bounties, or running your own outfit and towns.

## Play

Open `valley-lift.html` in a desktop or mobile browser that supports WebGL2. A gamepad is the main way to play; keyboard and mouse, and touch, also work.

## What's here

- `valley-lift.html`: the whole game, built from the sources, ready to play.
- `src/`: the source files. `sh src/assemble.sh` joins them in order into `src/build/valley-lift.html`. `lines_en.mjs` holds every line of English text for translation.
- `src/test/`: a headless test harness (`node src/test/harness.mjs`, run after building) and the package checker (`node src/test/check_package.mjs PACKAGE`).
- `PACKAGE/`: the game and its cover pictures laid out for the 52in1 catalogue.

All names, art and mechanics are original.
