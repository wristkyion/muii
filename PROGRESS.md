# Progress

Working log of what we've built and fixed. Update this file before each commit.
When a version is pushed, the finished items move into `CHANGELOGS.md`.

## Current Phase: Phase 1, Alpha (0.0.2a), started 2026-12-16

### Done

- [x] Tauri 2 project scaffold (Rust, React, Vite)
- [x] Two executables from one project: `muii-desktop` and `muii-bigpicture`
- [x] UI split into `desktop/` and `bigpicture/`, with shared `components/` and `data/`
- [x] Desktop view: sidebar, search, grid, details panel (mock data)
- [x] Big-picture top bar (profile, Wi-Fi, power, clock) and top menu (Home, Game, Media, Apps, Settings)
- [x] Startup animation, skippable with any key or button
- [x] Profiles: new user flow, avatar color, controller style, optional PIN lock
- [x] Login screen with the last used profile first; auto-login when the last profile has no PIN
- [x] PIN set, change, and remove from Settings (salted SHA-256 hash)
- [x] Gamepad input (D-pad, left stick, A, B, Select) through the browser Gamepad API
- [x] Developer tools: press `` ` `` five times to unlock; `` ` `` or Select opens the panel
- [x] Manual add for games, media, and apps (name and path), with a dev-only test add
- [x] Library tiles as big squares, with detail screen (Play or Open, Pin to Home, Remove)
- [x] Home: widgets (clock, storage sample, library count) and a pinned row
- [x] Settings: square category tiles; Enter opens a fullscreen list panel
- [x] PlayStation-style on-screen keyboard as an overlay for every text field
- [x] Controller style setting (Xbox, PS5, Nintendo labels)
- [x] Profiles, library, and settings saved in local storage

### Known Issues

- Play, Open, and app launches are fake (they only log to the console)
- Storage widget shows sample numbers until the backend reads the real disk size
- Manual items have no cover images yet (colored squares only)
- Steam scan is paused, since current games use custom paths
- B and Escape on the top menu close the app; the exit menu isn't built yet
- Profiles and library are stored in local storage. The PIN is a casual lock only, not security
- Desktop mode still uses mock data
- Fullscreen on `muii-bigpicture` is not confirmed yet

### Next Up

- Move profiles and library storage to the Rust side (a JSON file, later SQLite)
- Real disk size for the storage widget
- Cover images for manual items
- Launch real games and apps (replacing the fake actions)
- Confirm fullscreen on `muii-bigpicture`