# Afterhours

A music-reactive workspace for Herdr. A coding hyena sits beside a stereo visualiser that travels from the Sahara to Sydney, Melbourne and Tehran. Pause the music and a moonlit lake appears. Organise your work with smart folders, live agent status, split terminals, a file tree and Git diffs. Includes light and dark themes.

![Afterhours](preview.png)

## What you see

Left to right, top to bottom. Colors are the dark theme's.

**Window.** Canvas `#161616`, 8 px padding and 8 px gaps. No titlebar; macOS traffic lights at 12,16. Interface font Geist 13.5 px, terminal font Geist Mono.

**Sidebar card** (268 px, 44 to 480, radius 16, 1 px border `#ffffff12`, fill `#0a0a0a`). Narrower than 160 px it is an icon rail.

- Brand row, 46 px, drags the window: Herdr's mark at 20 px, "Herdr" in weight 600, a search pill (28 px high, radius 14, a magnifier and a `⌘P` keycap), and a 28 px sidebar toggle.
- Spaces (two thirds of the remaining height): a small "SPACES" label with a + button. Each space is a 36 px row: a tinted letter tile in the space's color, overlapping round tiles with the logos of the agents running there (a working one is ringed in `#e2875f`), the name, the number of tabs and a chevron. Unusual git state follows the name in muted text: repo, branch, `↑n` `↓n`. Under an open space its tabs are 32 px rounded rows on a vertical guide line, each with the program's icon, its name and its state. The active tab's row has a warm tint and border. A soft pill glides under the pointer.
- Agents (one third): a small "AGENTS" label with a sort button. Groups "Needs you" (`#ee343b`), "Working" (`#e2875f`), "Done" (`#00be6a`), "Idle" (`#5c5c5c`), each with a count. A row shows the agent's logo, "space · detail", its age, and a state mark: a 3×3 dot matrix whose dots pulse out of step while working, a `!` when blocked, a dot when done, a ring when idle.
- Footer, 69 px, above a 1 px border: "Settings" (an accent dot when an update is ready) and "Add machine" in dim text, 32 px rows.

The optional Afterhours Folders layout opens at 315 px. Folders have a colour, an optional icon and a fold control. Spaces and agents share their folder's colour. A machine filter and a new-folder button sit by the Spaces heading.

**Work column.**

- Tab bar, 50 px, drags the window. Tabs sit on the bar 30 px in from the left: the open tab is a 40 px high surface in the pane's color, rounded 14 px on top, curving out at both feet into the pane below; the others are bare 32 px labels (13.5 px, weight 500) with a soft hover. Each has the program's icon and a close × on hover. At the right: a + button, then "Files" and "Changes" buttons (28 px high, radius 8).
- The available strip between the tabs and controls shows a mirrored stereo spectrum. Bass is nearest the centre. The bars rise above a waterline with shorter reflections below. The scenery spans up to 960 px.
- At the right, a spotted hyena types beside a lamp. The desk contracts from 172 px to 118 px and disappears when space runs out. Its editor text consists of painted strokes.
- Panes: cards of radius 16 with an 8 px gap, fill `#0a0a0a`, terminal padding 14. Each has a 34 px header with a 1 px bottom border: program icon 14 px, name at 12.5 px weight 500, the folder in Geist Mono 11.5 px dim (home shown as `~`), then a badge ("Needs you" red with a pulsing dot, or "Done" green), and on hover four 24 px round buttons: split right, split down, zoom, close.
- Side panel (hidden until asked; 368 px, 280 to 900, radius 12, bordered): Files or Herdr's Changes. Files is a tree: a 42 px header ("Files", the folder's name at right), then 36 px rows of radius 8 at 13.5 px, indented 8 px plus 18 px per level; each has a 14 px chevron (folders only), a 16 px icon (folder, open folder, or a file tinted `#0ea5e9` for code, `#8b5cf6` for markup, `#f59e0b` for data) and a muted name, with a git mark (A, M, D, U) at the right. A 1 px guide line runs down the left of an open folder's rows.
- Status bar, 28 px, 12 px muted text: the machine ("This computer"), the branch, a dot and "N agents" (the dot is `#e2875f` while one works), a red "N needs you" pill, and at the right a keycap with the palette's key and "commands".

**Toast.** A 384 px card, radius 16, bottom right: a tinted icon circle, a title, a two-line body and a round close button.

## How it behaves

- Agent status. Working: a spinning `| / - \` before the pane's name and on the tab's sidebar row, the dot matrix in the agents list, a ring on the space's logo tile, an orange dot in the status bar. Blocked: "Needs you" badges in the pane header and status bar, a red group at the top of the agents list. Done: a green "Done" badge and dot. Idle: a grey ring.
- Click a space to open it, drag to reorder, right-click for its menu; the chevron folds its tabs with a spring. Click a tab row or an agent row to go there. The search pill opens the picker; the status bar's keycap opens the palette.
- Files: a row's name brightens under the pointer and one soft pill glides between hovered rows. Clicking a folder springs it open (its rows fade in 25 ms apart) or shut; clicking a file opens a read-only preview and leaves its row filled when you go back with ←.
- Clicking a tab moves the surface under it with a glide. The wheel over the bar switches one tab per notch. Files and Changes toggle the side panel, remembered per space.
- The sidebar toggle folds the sidebar to the rail (76 px on macOS, 44 elsewhere) over twelve frames and back to the width it had. On the rail every button opens a hover card: a space's tabs, a stack of worktrees, what a footer button does.
- Music starts in the Sahara. Every 32 beats the strongest recent accents favour Sydney for bass, Melbourne for mids or Tehran for treble. Each city appears once before the next desert. The scenery dissolves over about three beats. With uncertain tempo, a bass or mid hit after 22.5 seconds can advance the tour.
- A ferry crosses Sydney Harbour, a tram rolls through Melbourne rain and headlights move below Tehran’s Alborz mountains. The music controls the height of the spectrum, light on the buildings and depth of the reflections.
- After 1.8 seconds of silence a moonlit lake replaces the skyline. After 28 seconds the hyena takes longer reading breaks between bursts of typing.
- In the folder layout, drag spaces into folders, drag folders to reorder them or set path rules in the editor. A manual move takes precedence over the most specific rule. The next and previous space keys skip folded rows. The machine filter also filters the agent list.

## Built from

- `layouts/afterhours.json`: `root` row (padding 8, gap 8, background `canvas`, `titlebar: none`) with `sidebar` (column: `brand` 46 px, `sidebar-lists` holding `spaces` weight 2 and `agents` weight 1, `sidebar-footer` 69 px) and `work` (column: `tabs` 50 px, `work-body` row of `main` and the hidden `panel` stack of `files` and `changes`, `status` 28 px). `main` is `{ tab: "active", pane: { gap 8, radius 16, lone: true, header: { mod: afterhours-pane, height 34 } } }`. `toast: afterhours-toast`. Themes `afterhours-dark` and `afterhours-light`.
- `afterhours-workspace-chrome`: the brand row, and with `props: { footer: true }` the footer. Calls `layout.resize`, `mod.open {picker}`, `mod.open {machine-add}`, `app.settings`.
- `afterhours-spaces`: the spaces list and rail. Reads `spaces()`, `panes()`, `agents()`; runs `git rev-parse`, `git symbolic-ref` and `git rev-list --left-right --count` per space folder, and `hc machine ls`. Calls `space.select`, `space.new`, `space.move`, `tab.select`.
- `afterhours-agents`: the agents list (priority or grouped by space, sub-agents as a tree, pins). Calls `pane.focus`, `terminal.pin`, `terminal.peek`.
- `afterhours-tabs/main.js` measures tabs and controls in logical pixels. `eq.js` reads stereo levels, `groove.js` tracks bass, mid and treble transients and `tour.js` chooses the next scene. `harbor.js` draws the skyline and spectrum. `hyena.js` clips the desktop, typing frames and monitor glow.
- `afterhours-files`: a clone of the shipped `files` mod, restyled. Lists folders with `sh` (PowerShell on Windows), runs `git status --porcelain`, reads a file for its preview (`Editor`), watches the folder.
- `afterhours-pane`, `afterhours-workspace-status`, `afterhours-toast` as described above. Shipped mods used: `changes`, `picker`, `machine-add`, and icons from `mods/workspace-chrome/` and `mods/pane/`.
- `tools/afterhours-eq/main.swift`: the macOS ScreenCaptureKit helper. `main.cs`: the Windows WASAPI loopback helper, built with `build-windows.ps1` and the .NET Framework C# compiler. Both analyse 2048-sample frames into 32 log-spaced bands per channel from 45 Hz to 15 kHz, plus loudness, then atomically write the same 65 integers (0..100) about 20 times a second. Audio buffers are analysed in memory and dropped. Look up the platform when launching and polling because the window can be absent during initialisation. Retry launch after 800 ms, 2.5 s and every 30 s. Prefer the levels file beside the helper on Windows and `/tmp/afterhours-eq.levels` on macOS, with a fallback to the other path.
- `nocturne/` contains the PNGs and offline drawing sources. Regenerate them with `node mods/afterhours-tabs/nocturne/draw.mjs`. Herdr needs only the PNGs at runtime.
- `layouts/afterhours-folders.json` keeps the workspace chrome and substitutes `space-folders` with the parts `spaces` and `agents`. Its layout-scoped keys call `space-folders.next` and `space-folders.prev`. It uses Git, `hc` and shell commands, stores assignments per machine in `~/.config/herdr-space-folders.json` and can fetch chosen image icons with curl. Preserve the bundled licenses.

## Watch out

- Keep scene motion within the tab bar. Use clipped sprites and transitions for opacity and position. Scale measured widths by the window zoom before reserving space for controls.
- Poll on a 30 ms timer while visible. Slow the reads in silence and skip overlapping requests. Repeated readings can still drive animation through the clock.
- `bg()` takes a color string only; a `Background.linear_gradient(...)` there breaks the view.
- Fade between independent scenes so moving vehicles keep their position during a transition.
- The first reading after silence is a jump from nothing: learn from it, don't count it as a hit.
- The helper writes zeros as playback stops. An empty levels file at launch should leave the cabin visible.
- The macOS helper needs macOS 13 and the "Screen & System Audio Recording" permission, asked once. The Windows helper captures the default output device via WASAPI loopback without a permission prompt.
- A mod cannot import from another mod's folder; `./file.js` inside one works.
- Herdr frames its toast overlay, so `afterhours-toast` reopens itself as a frameless window and closes the framed one.
- A short strip may show only the spectrum or the desk. Keep the tabs and trailing controls clear at every width.

## Done when

- Run `herdr-app check` on all eight base mods and the optional sidebar. Both `afterhours` and `afterhours-folders` should load without errors.
- With audio playing, both channels respond, the hyena types, and a full tour visits the three cities and returns to the Sahara.
- Pause to see the cabin and resume to restart the tour. Resize the window and change zoom to check that the artwork never covers controls.
- An agent given a task shows the spinner in its pane header, the dot matrix under "Working" and an orange dot in the status bar; when it finishes, a "Done" badge.
- Dragging the sidebar under 160 px shows the rail, and its buttons open hover cards.
- In the folder variant, file a space, fold its folder and use the next-space key. Check that it moves to a visible space and that the folder survives a reload.
