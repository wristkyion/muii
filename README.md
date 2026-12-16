# muii

A Playnite-style game launcher for Windows, with an XMB-style big-picture interface for TV and controllers, and a desktop mode for quick launch.

> **Status:** early development (planned alpha `0.0.1a`). See [PROGRESS.md](PROGRESS.md) for the current work and [PLAN.md](PLAN.md) for the roadmap.

## Features

- **Big picture (XMB-style):** Game, Video, Photos, Browser, Users, and Settings categories *(in development)*
- **Steam library:** import installed games and launch them *(in development)*
- **Store links:** open a game's Steam store page or fall back to the web *(planned)*
- **Controller support:** keyboard, Xbox-style gamepad, and USB 2.4GHz remote *(planned)*
- **Desktop mode:** quick launch with keyboard and mouse *(experimental)*
- **Shortcuts:** add VLC, MPV, or any other app for Video, Photos, or Browser *(planned)*
- **Embedded browser, video, and photo viewer** *(beta)*
- **Epic and local games** *(beta)*

## Requirements

- Windows 11 25H2 or later
- WebView2 runtime (included with Windows 11)
- [Node.js](https://nodejs.org/) (LTS)
- [Rust](https://rustup.rs/) (stable toolchain)

## Development

Install dependencies:

```
npm install
```

Run desktop mode:

```
npm run tauri dev
```

Run big-picture mode (two terminals):

```
npm run dev
```

```
cd src-tauri
cargo run --bin muii-bigpicture
```

## Building

Build the frontend, then both executables:

```
npm run build
cd src-tauri
cargo build --release --bins
```

The executables appear in `src-tauri\target\release\`:

- `muii-desktop.exe`
- `muii-bigpicture.exe`

## Project Structure

```
src/
  App.tsx              picks the interface based on the window mode
  types.ts             shared types
  data/                sample data (replaced by the library scan)
  components/          shared helpers
  desktop/             desktop interface and styles
  bigpicture/          big-picture interface and styles
src-tauri/
  src/lib.rs           app setup and commands
  src/steam.rs         Steam library scan
  src/models.rs        data model
  src/bin/             entry points for each executable
```

## Documentation

- [PLAN.md](PLAN.md): vision, layout, phases, and decisions
- [PROGRESS.md](PROGRESS.md): current work and known issues
- [CHANGELOGS.md](CHANGELOGS.md): released versions

## License

PolyForm Noncommercial License 1.0.0. See [LICENSE](LICENSE).

Copyright (c) wristkyion. Free for noncommercial use. Commercial use is not permitted.