# muii Plan

## Vision

A Playnite-style launcher for Windows with a console-style big-picture interface for TV and controllers, plus a desktop mode for quick launch.

## Versioning

- Each version covers about one day of work. The scope flexes: a day can ship more or less, depending on the work.
- Version numbers increase with each release: `0.0.2a`, `0.0.3a`, and so on.
- The letter marks the phase: `a` for alpha, `b` for beta, `r` for release.
- A phase change starts a new letter at the next number (for example, `0.0.4b` after alpha work up to `0.0.3a`).

## License

PolyForm Noncommercial 1.0.0. Free for personal and noncommercial use. Commercial use is not allowed.

## Platform

- Windows 11 25H2 or later
- Two executables from one project: `muii-desktop.exe` and `muii-bigpicture.exe`
- Desktop mode is experimental and keyboard and mouse only, focused on quick launch

## Stack

| Part | Tool | Purpose |
|---|---|---|
| App shell | Tauri 2 | Packages the app as an `.exe` and opens the window |
| Backend | Rust | Library scanning, launching games, database |
| Window engine | WebView2 | Windows' built-in Edge engine that renders the UI |
| Frontend | React + TypeScript | Desktop and big-picture screens |
| Build | Vite | Dev server and bundling |
| Styling | Plain CSS | Shared theme tokens, one CSS file per mode |
| Registry access | winreg | Finds the Steam install path |
| Open links | tauri-plugin-opener | Opens Steam, the store, and external apps |
| Database (beta) | rusqlite (SQLite) | Library storage for thousands of games |
| Gamepad (alpha) | gilrs or XInput | Controller input |
| Covers | Steam CDN | Cover images by App ID |

## Big-Picture Layout

### Topbar (always visible)

- **Left:** user profile (avatar and name)
- **Middle:** empty
- **Right:** time, Wi-Fi, and battery. Battery is always visible: on laptops it shows the charge level, and on desktops it shows a plug icon for AC power.

### Top Menu

A horizontal menu under the topbar:

- **Home:** pinned apps and widgets
- **Game:** game library, with folders later
- **Media:** video and photos
- **Apps:** browser and software shortcuts, launched like regular apps
- **Settings:** all settings to tweak

Switching between menu items uses the shoulder buttons or left and right on the D-pad.

### Screens

- **Home:** pinned games and apps, plus widget tiles. Alpha shows the pinned row only. Widgets come in beta.
- **Game:** a horizontal row of covers. Selecting a game opens its description screen. Folders come in beta.
- **Game description:** the selected game's cover, title, play button, store link, and install state.
- **Media:** video and photo shortcuts in alpha. Built-in player and viewer in beta.
- **Apps:** the browser and any added software shortcuts.
- **Settings:** sections for Display, Controller, Theme, Paths, and About. Each section has its own items.

### Controller Style

Settings lets the user choose the button style: **Xbox**, **PS5**, or **Nintendo**.

- The button labels and icons on screen change to match the chosen style.
- Nintendo swaps the positions of the A and B labels, so the confirm and back icons follow that layout.
- The actions stay the same. Only the labels and glyphs change.
- The default is Xbox.

### Theme

- **Dark:** the default, in alpha.
- **Light:** in beta, using the same theme tokens.

Colors, spacing, and type sizes live in one shared token file, so both themes and desktop mode can use the same values.

### Footer

Button hints at the bottom show the actions for the current screen in the selected controller style, for example "A Select · B Back".

## Input

- **Keyboard:** arrow keys, Enter, Esc. Used for development and desktop.
- **Xbox-style gamepad:** D-pad or left stick to move, A to select, B to go back. Remapping in Settings comes in beta.
- **USB 2.4GHz remote dongle:** D-pad, OK, Back, and Home mapped to keyboard-style keys. Included in alpha, tested when hardware is available.

## Phases

- **Phase 0: Foundation (done).** Tauri shell, two executables, split UI, Steam scan prototype.
- **Phase 1: Alpha (0.0.1a).**
  - Topbar and top menu
  - Home with the pinned row
  - Game: Steam library, covers, launch, store link, description screen
  - Media and Apps: launch external apps through shortcuts, including the browser (Edge)
  - Settings: paths for shortcuts, controller style, dark theme
  - Keyboard and gamepad basics, remote keys
  - Desktop mode (experimental)
  - Basic docs
- **Phase 2: Beta (0.0.1b).**
  - Embedded browser with gamepad cursor
  - Built-in video player and photo viewer
  - Home widgets, pinned apps editing
  - Game folders
  - Epic and local games
  - SQLite library and cover caching
  - Users (profile switching)
  - Controller remapping
  - Light theme
  - Auto-detected apps
- **Phase 3: Release (0.0.1r).** Installer, icon, testing with large libraries, complete docs.

Later (after release): libmpv for full video codec support, and more desktop mode polish.

## Decisions

- **Tauri over Electron:** uses the system WebView2 engine, so memory use is much lower.
- **Windows first:** targets the platform the project is built for.
- **Two executables from one project:** shared backend and data, separate UI per mode.
- **Steam first:** other stores come in beta.
- **SQLite in beta:** the alpha uses in-memory data. The database comes once the library grows.
- **Top menu layout:** matches the console-style concept and reads well from across a room.
- **Controller style setting:** users pick Xbox, PS5, or Nintendo labels. Actions stay the same.
- **PolyForm Noncommercial:** open source, no commercial use.

## Open Questions

- Video format support beyond the built-in player (libmpv) is planned for after release.