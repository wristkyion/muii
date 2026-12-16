# Progress

Working log of what we've built and fixed. Update this file before each commit.
When a version is pushed, the finished items move into `CHANGELOGS.md`.

## Current Phase: Phase 1, Alpha (0.0.1a)

### Done

- [x] Tauri 2 project scaffold (Rust, React, Vite)
- [x] Two executables from one project: `muii-desktop` and `muii-bigpicture`
- [x] Steam library scan in Rust (`libraryfolders.vdf` and `appmanifest` files)
- [x] UI split into `desktop/` and `bigpicture/`, with shared `components/` and `data/`
- [x] Desktop view: sidebar, search, grid, and details panel (mock data)
- [x] Big-picture shell: horizontal row, arrow-key navigation, Esc to exit (mock data)
- [x] Project cleanup: `GameCard` moved into `desktop/`, template leftovers removed

### Known Issues

- Steam scan returned 0 games on first run. Check the Steam install path and library folders.
- Big-picture exe needs confirming: it should open fullscreen after the setup fix.
- Covers load from the Steam CDN by App ID. Games without covers show a title placeholder.

### Next Up

- Rebuild the big-picture layout: topbar, top menu, and Home/Game/Media/Apps/Settings screens
- Confirm `muii-bigpicture.exe` opens fullscreen
- Connect the Steam scan to the big-picture view (replace mock data)
- Add the XMB category row and item list