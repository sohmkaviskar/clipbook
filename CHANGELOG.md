# Changelog

All notable changes to Clipbook are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] — 2026-08-04

### Changed
- Restored warm-mono design system (cream panel, dark cards)
- Dark mode toggle always visible in the header (42×42, aligned with Add)
- Header right controls spacing — theme, add, and avatar no longer overlap
- Clip card actions reveal on hover; meta row layout improved
- Compact mode grid columns scale down on narrower windows
- Run at startup launches in background (tray only) with `--hidden`
- Idle memory mode when hidden (throttled renderer, slower clipboard poll)
- Replaced multi‑MB SVG assets with tiny PNG avatar
- Dropped remote Google Fonts; system font stack

### Fixed
- Theme state stays in sync between header toggle and Settings
- User avatar/wordmark no longer clipped by a fixed 40px button width
- Window no longer sticks to cursor on click (drag region limited to top strip)
- Transparent window square corner bleed
- Dark mode styles for clip detail and early theme flash

## [1.1.0] — 2026-04-08

### Added
- Multi-format export: JSON, Markdown, plain text, and CSV
- Native save/open dialogs for export and import (Electron)
- Export the current filtered view only
- Export a single clip from the detail panel
- System-wide clipboard auto-capture (works while the window is hidden)
- Remove duplicates — merges pin/favorite/copy counts onto the kept clip
- Open links and email addresses from clip detail
- System notifications when a clip is auto-captured
- What's New panel and Send Feedback action in Settings
- Clear-all confirmation step
- Keyboard shortcut `Ctrl+E` for quick JSON export
- Import merge mode skips clips that already exist by content
- Versioned JSON export envelope (`{ version, clips, ... }`)

### Changed
- Auto Clipboard setting now drives the Electron clipboard watcher
- Notifications setting gates both toasts and system alerts
- Copying a clip seeds the watcher so it won't re-capture itself
- Tray menu includes Auto-capture clipboard toggle

### Fixed
- Alt+D no longer fought between theme toggle and window toggle (window only)
- Import accepts both raw arrays and `{ clips: [...] }` payloads

## [1.0.0] — 2026-05-15

### Added
- Core clip management: add, edit, delete, duplicate
- Clip types: link, email, code, text, snippet, image (auto-detected)
- Categories: General, Work, Code, Personal, Ideas, Links
- Pin and favorite clips with sort priority
- Image upload with base64 storage
- Live search and category filtering
- Sort modes: Most recent, Oldest, Most copied, A→Z
- Light and dark mode
- Compact mode (4-column dense layout)
- Export and import clips as JSON
- Settings panel with profile stats
- System tray integration
- Global `Alt+D` shortcut to toggle window
- Always-on-top window
- Frameless transparent draggable window with rounded corners
- Run on Windows startup option
- F11 fullscreen mode (corners removed in fullscreen, restored on `Esc`)
- Keyboard shortcuts: `Ctrl+F`, `Ctrl+V`, `Esc`, `Shift+Delete`, `Ctrl+Enter`
- Single-instance lock to prevent shutdown errors

### Fixed
- Subpixel blur from CSS `scale()` transforms (replaced with translate-only)
- Window not honoring system shutdown signals
- Drag region overlapping interactive elements
- Fullscreen mode keeping rounded corners and margins
