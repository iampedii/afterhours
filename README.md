# Afterhours for Herdr

[![Afterhours wallpaper with a coding hyena over Sydney Harbour, the folder sidebar, split terminals and Git changes](preview.png)](wallpaper.png)

Play a track and the tab bar in [Herdr](https://herdr.dev) comes alive. A spotted hyena writes code at a lamplit desk while the landscape changes with the music. The artwork stays between your tabs and the window controls.

[Download the 4K wallpaper](wallpaper.png) · [See the workspace](screenshots/workspace.png) · [Try the folder sidebar](#smart-folders)

## Four scenes, one track

![Sahara, Sydney, Melbourne and Tehran with stereo levels, reflections and a coding hyena](preview.gif)

The tour opens in the **Sahara**. Every 32 beats, recent accents help choose the next stop. Bass favours **Sydney**, where a ferry crosses the harbour. Midrange favours **Melbourne**, where a tram passes Flinders Street in the rain. Treble favours **Tehran**, where headlights pass under the Alborz mountains. You see all three cities before returning to the desert. When the beat is hard to pin down, the next strong accent after a longer pause can trigger a change.

The left and right channels drive separate halves of the spectrum. Bass ripples through the reflections and high notes light the shore. The hyena types little bursts of illustrated code. Its screen never reads your terminal.

Pause for a couple of seconds and a moonlit cabin appears. Without the audio helper you get the same quiet view.

![The moonlit lake and the hyena at its desk](screenshots/lake.png)

## Your workspace

![Dark theme with project folders, agent activity, split panes and Changes](screenshots/workspace.png)

- **Spaces and agents** share the sidebar. See who needs you, who's working and what's finished. Pin an agent, group by space or collapse the sidebar into a compact rail.
- **Tabs and panes** keep the active tab attached to its terminal. Scroll to change tabs, split horizontally or vertically, and zoom an individual pane.
- **Files and Changes** put a file tree, previews, Git status and diffs alongside your work. Each space remembers its open panel.
- **Worktrees and machines** keep related branches together. The status bar shows the machine, branch and number of agents. A toast lets you jump to an agent that needs attention.
- **Light and dark themes** follow the system. Both use Geist and Geist Mono, a terracotta accent and controls inspired by [BeUI](https://beui.dev), drawn with Herdr's native toolkit.

<details>
<summary>See the light theme and Files panel</summary>

![Afterhours in light mode, with the file tree and Git markers](screenshots/files-light.png)

</details>

## Install

Ask your agent in Herdr to install the layout.

> Add the layout at github.com/iampedii/afterhours

For a manual install, start in the project folder.

1. Copy `layouts/afterhours.json` to `~/.config/herdr-app/layouts/`, both files in `themes/` to `~/.config/herdr-app/themes/`, and the eight `mods/afterhours-*` folders to `~/.config/herdr-app/mods/`.
   On Windows, copy the files with PowerShell.

   ```powershell
   $herdrHome = Join-Path $HOME ".config\herdr-app"
   New-Item -ItemType Directory -Force -Path "$herdrHome\layouts", "$herdrHome\themes", "$herdrHome\mods" | Out-Null
   Copy-Item .\layouts\afterhours.json "$herdrHome\layouts\" -Force
   Copy-Item .\themes\*.json "$herdrHome\themes\" -Force
   Copy-Item .\mods\afterhours-* "$herdrHome\mods\" -Recurse -Force
   ```
2. Build the optional audio helper for your platform.

   - **Windows 10/11** requires the .NET Framework C# compiler. Run the build script in PowerShell from the project folder.

     ```powershell
     $herdrHome = Join-Path $HOME ".config\herdr-app"
     powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\afterhours-eq\build-windows.ps1 -OutputPath "$herdrHome\tools\afterhours-eq\afterhours-eq.exe"
     ```

     The helper reads the default output device. Windows does not show a recording-permission prompt.
   - On **macOS 13 or later**, use the Xcode command line tools to build the ScreenCaptureKit helper.

     ```sh
     mkdir -p ~/.config/herdr-app/tools/afterhours-eq
     swiftc -O tools/afterhours-eq/main.swift -o ~/.config/herdr-app/tools/afterhours-eq/afterhours-eq
     ```

   The tab bar starts the helper by itself. On macOS, allow the one-time "Screen & System Audio Recording" prompt. On Windows, play audio through the default output device.
3. Use the layout switcher or run `herdr-app do layout.switch --name afterhours`.

## Smart folders

The cover shows the optional **Afterhours Folders** layout. It adds coloured folders, custom icons, drag and drop, path rules and a machine filter. Create spaces inside a folder or let the most specific matching path file them automatically. Manual placement wins. Quiet spaces can fade after a day.

1. Install the base files above. Copy `layouts/afterhours-folders.json` into Herdr's `layouts/` directory and `mods/space-folders` into its `mods/` directory. If you already use Space Folders, preserve your existing copy and review the changes before installing this variant.
2. Merge just the `layout:afterhours-folders` section from [keys.json](keys.json) into Herdr's `keys.json`. Preserve your existing bindings. The included shortcuts follow the visible list and skip closed folders.
3. Run `herdr-app do layout.switch --name afterhours-folders`. Use the folder button above Spaces to make your first folder. Right-click it to edit its colour, icon and rules.

Switch back with `herdr-app do layout.switch --name afterhours`. The folder variant uses `sh` on each machine that stores folders. The standard layout works without this extra dependency.

## What it does on your machine

- `afterhours-tabs` starts `tools/afterhours-eq/afterhours-eq` on macOS or `afterhours-eq.exe` on Windows if you built the helper, and checks every 30 seconds that it is still running. The macOS helper taps system audio through ScreenCaptureKit; the Windows helper uses WASAPI loopback on the default output device. Both analyse each buffer into 32 frequency bands per channel and drop it: no audio is recorded or stored. They write one line of numbers to the levels file about 20 times a second while something plays, and quit when Herdr is gone. The levels sit beside the Windows helper (`afterhours-eq.levels`) and in `/tmp` on macOS.
- `afterhours-spaces` runs `git` (read-only) in your space folders and `hc machine ls`.
- `afterhours-files` lists the focused pane's folder with `sh` (PowerShell on Windows), runs `git status` there (read-only) and reads the file you open for its preview.
- The optional sidebar uses `hc` for machine and agent operations, reads Git metadata and stores folder assignments in `~/.config/herdr-space-folders.json` on each machine. For image icons, it can read local files or fetch website icons and URLs with `curl`. It caches them in Herdr's `data/space-folders/icons/`. For conversion and colour extraction it uses ImageMagick or Swift on macOS.

## Artwork and previews

The PNGs ship with the layout. To rebuild them offline with a recent Node.js release with `zlib.crc32`, run `node mods/afterhours-tabs/nocturne/draw.mjs`. Herdr loads the finished sprites directly.

The gallery [cover](preview.png), [wallpaper](wallpaper.png) and [social preview](social.png) share a [poster template](sample/poster.html). Render it at 1600 × 1000, 3840 × 2160 or 1280 × 640 respectively. The large illustration is cover art. The window shots use an isolated Herdr session with sample projects, simulated agent activity and a sample spectrum. The animated strip shows all four landscapes together so you can compare them.

## License

Afterhours is [MIT licensed](LICENSE). The optional sidebar adapts [Space Folders by Jankees van Woezik](https://github.com/jankeesvw/herdr-space-folders/tree/ef14c7425c69588d2db5f2622feadfca287df9d8) with Afterhours styling, navigation and a macOS image helper. Its [MIT license](mods/space-folders/LICENSE) and the [Apache 2.0 license for Herdr's original sidebar](mods/space-folders/LICENSE-APACHE) are included.
