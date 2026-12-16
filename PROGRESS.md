# Progress

Working log of what we've built and fixed. Update this file before each commit.
When a version is pushed, the finished items move into `CHANGELOGS.md`.

## Current Phase: Phase 1, Alpha (0.0.1a)

### Done

- [x] Tauri 2 project scaffold (Rust, React, Vite)
- [x] Two executables from one project: `muii-desktop` and `muii-bigpicture`
- [x] Steam library scan in Rust (`libraryfolders.vdf` and `appmanifest` files)
- [x] UI split into `desktop/` and `bigpicture/`, with shared `components/` and `data/`
- [x] Desktop view: sidebar, search, grid, details panel (mock data)
- [x] Big-picture shell: topbar, top menu (Home, Game, Media, Apps, Settings)
- [x] Big-picture screens: Home, Game (detail with fake Play, Install, and Store buttons), Media and Apps shortcuts (fake), Settings
- [x] Startup animation, skippable with any key or button
- [x] New-user flow: name with on-screen keyboard, avatar color, controller style, optional PIN lock
- [x] Login screen, with the last used profile first
- [x] Auto-login to the last profile when it has no PIN
- [x] PIN: set, change, and remove from Settings (salted SHA-256 hash)
- [x] Gamepad input (D-pad, left stick, A, B, Select) through the browser Gamepad API
- [x] Developer tools: press `` ` `` five times to unlock, `` ` `` or Select to open the panel
- [x] Controller style setting (Xbox, PS5, Nintendo labels)
- [x] Profiles and settings saved in local storage

### Known Issues

- Play, Install, Store, and app launches are fake (they only log to the console)
- Steam scan returned 0 games on the first run. Check the Steam install path and library folders.
- B and Escape on the top menu close the app. The exit menu is not built yet.
- Profiles are stored in local storage, and the PIN is a casual lock only, not security
- Desktop mode still uses mock data
- Fullscreen on `muii-bigpicture` is not confirmed yet

### Next Up

- Replace mock data with the real Steam library in big-picture mode
- Hero background and interface polish (from the interface plan)
- Move profile storage to the Rust side (a JSON file, later SQLite)
- Home widgets and game folders (beta)