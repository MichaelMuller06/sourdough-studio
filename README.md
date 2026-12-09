# Santiago's Sourdough Studio

A home-screen web app for sourdough baking. Live at https://michaelmuller06.github.io/sourdough-studio/

No build step and no dependencies: edit a file, commit, push, and GitHub Pages updates in a minute or two.

## Where things live

| File | What's in it |
|---|---|
| `index.html` | All the page markup: tabs, panels, dialogs, and the welcome note text |
| `css/app.css` | All styling. Colours are the `--` variables at the top |
| `js/core.js` | Shared helpers: saving, date/time formatting, toasts, calendar alerts |
| `js/dough.js` | Dough tab: hydration calculator, presets, water temp, levain build, cups |
| `js/starter.js` | Starter feeding tracker and the drawn jar (Plan tab) |
| `js/plan.js` | Bake-day planner, "Bake now", and filling in the log from a bake |
| `js/timers.js` | Fold timers, bulk clock, quick timers, alarms, baking mode |
| `js/log.js` | Crumb log, charts, backup/restore, shareable loaf cards |
| `js/fixit.js` | "Fix a problem loaf" troubleshooting guide (the `FIX` list is easy to extend) |
| `js/yearbread.js` | Year in Bread recap and its share card |
| `js/recipes.js` | Add-in recipes (the `RC` list is easy to extend) |
| `js/badges.js` | Badges and the jar styles they unlock |
| `js/games.js` | Feed the Starter and Score the Loaf |
| `js/season.js` | Seasonal header decorations and tips. Preview with `?season=christmas` (or `winter`, `spring`, `summer`, `fall`) |
| `js/main.js` | Welcome note, tab switching and start-up (loaded last) |
| `sw.js` | Offline support |
| `fonts/` | Baloo 2 and Nunito, stored locally (Open Font License) |

The scripts load in the order listed in `index.html` and share one scope, so a function in one file can call one in another.

## When you change something

1. Edit the file and open `index.html` in a browser to check it.
2. In `sw.js`, bump `CACHE` (for example `sourdough-v4` to `sourdough-v5`) so installed copies pick up the change.
3. If you add a new file, add it to the `SHELL` list in `sw.js` too.
4. Commit and push.

## Data

Everything is saved in the browser's localStorage on each device, under keys starting with `ss.`.
Keep those key names when making changes, or existing loaves and settings won't load.
