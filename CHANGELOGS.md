# Changelog

Newest version at the top.

Version format:
- `0.0.1a`: Alpha
- `0.0.1b`: Beta
- `0.0.1r`: Release

Each version lists Added, Changed, and Fixed.

## [Unreleased]

## [0.0.2a] - 2026-12-16

### Added

- Selection screen on every launch, with the profile list and PIN prompt
- Profiles with avatar color, controller style, and optional PIN lock
- PIN set, change, and remove in Settings
- Gamepad input (D-pad, left stick, A, B, Select)
- PlayStation-style on-screen keyboard as an overlay for every text field
- Manual add for games, media, and apps (name and path)
- Library tiles as big squares, with a detail screen (Play or Open, Pin to Home, Remove)
- Home screen with widgets (clock, storage sample, library count) and a pinned row
- Settings with square category tiles, opening a fullscreen list panel
- Settings categories: Display, Audio, Controller, Users, Software update, About
- Developer settings (after unlock): FPS readout, last-input readout, reduce motion, replay startup
- Developer panel: test add, pin first 3, unpin all, clear library, force new user, log out, reset, lock
- Developer tools unlock with `` ` `` pressed five times
- Startup animation, skippable with any key or button
- Controller style setting (Xbox, PS5, Nintendo labels)
- Big-picture window opens fullscreen with no title bar or taskbar

### Changed

- Settings is now grouped by category, with the PIN options moved under Users
- Developer settings appear only after developer tools are unlocked
- Launch always starts at the selection screen, even when the last profile has no PIN

### Fixed

- Controller input now reaches every screen (it wasn't read before)
- Category opens only with Enter or A, not the down arrow
- Settings category row no longer hides the list when a category is open

### Known Issues

- Play, Open, and app launches are fake (they only log to the console)
- Storage widget shows sample numbers until the backend reads the real disk size
- Profiles and library are stored in local storage; the PIN is a casual lock only
- Esc or B on the top menu closes the app (no exit menu yet)