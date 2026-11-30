# Clipbook

A beautifully crafted clipboard manager for Windows. Capture, organize, and recall everything you copy — instantly.

![Clipbook](apps/desktop/public/icon-256.png)

---

## Features

- **Floating window** — Press `Alt+D` anywhere to summon Clipbook on top of any app
- **Smart capture** — Paste anywhere in the app and it's automatically saved as a clip
- **Rich clip types** — Auto-detects links, emails, code, text, and snippets
- **Image clips** — Upload and store images alongside text
- **Pin & favorite** — Keep important clips at the top
- **Categories** — Organize by Work, Code, Personal, Ideas, Links, or General
- **Search & filter** — Instant fuzzy search and category chips
- **Sort modes** — Most recent, oldest, most copied, A→Z
- **Edit & duplicate** — Tweak any clip or create variants
- **Light & dark mode** — Switches in one tap
- **Compact mode** — 4-column dense layout when you need to see everything
- **Export & import** — JSON, Markdown, plain text, or CSV (native save dialog)
- **Filtered export** — Export only the clips matching your current search/filter
- **Single-clip export** — From the detail view
- **Auto-capture** — Saves text you copy anywhere on your PC
- **Remove duplicates** — One-tap dedupe that merges pin/favorite stats
- **Open links** — Launch URLs and emails from clip detail
- **Run at startup** — Optional auto-launch with Windows
- **Always on top** — Toggleable
- **Resizable** — Drag any edge to resize freely
- **Fullscreen** — `F11` to expand, `Esc` to return

---

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Alt+D` | Toggle Clipbook (works system-wide) |
| `Ctrl+V` | Paste anywhere in the app to save as a clip |
| `Ctrl+F` | Focus the search bar |
| `Ctrl+E` | Export all clips as JSON |
| `F11` | Toggle fullscreen |
| `Esc` | Exit fullscreen / clear search / close modal |
| `Ctrl+Enter` | Save clip in modal |
| `Shift+Delete` | Clear all clips |

---

## Install

### Pre-built installer

Download the latest release from the [Releases page](https://github.com/sohmkaviskar/clipbook/releases) and run `Clipbook_1.0.2_x64-setup.exe`. The installer creates a Start Menu shortcut and adds optional auto-start.

### Build from source

Requires Node.js 18+, npm, and Rust/Cargo (for Tauri).

```bash
# Clone
git clone https://github.com/sohmkaviskar/clipbook.git
cd clipbook

# Install dependencies
npm install

# Run Tauri in development (hot-reload)
npm run tauri:dev

# Build production Tauri NSIS installer (.exe)
npm run tauri:build
```

The Tauri installer is generated at `apps/desktop/src-tauri/target/release/bundle/nsis/Clipbook_1.0.2_x64-setup.exe`.

---

## Usage

1. Launch Clipbook (or press `Alt+D` if it's already running).
2. Copy any text, link, or code from anywhere on your computer.
3. Paste it into Clipbook with `Ctrl+V`, or use the **+** button to add a clip with a title and category.
4. Click any clip to expand and copy. Double-click to copy instantly.
5. Hover a clip to reveal pin, favorite, edit, duplicate, and delete actions.
6. Click your avatar in the top-right to open Settings (theme, auto-start, export/import).

---

## Tech stack

- **Electron 35** — Desktop runtime, system integration
- **React 19** — UI framework
- **TypeScript** — Type safety
- **Vite** — Build tool and dev server
- **electron-builder** — NSIS installer packaging

---

## Project structure

```
clipbook/
├── electron/
│   ├── main.cjs            # Main process (window, tray, shortcuts, IPC)
│   └── preload.cjs         # Renderer bridge
├── public/
│   ├── icon.svg            # Source logo
│   └── icon-*.png          # Generated app icons
├── src/
│   ├── assets/             # Logo, wordmark, icons
│   ├── components/         # React components
│   ├── hooks/              # State logic
│   ├── types/              # TypeScript types
│   ├── App.tsx             # Root component
│   └── main.tsx            # React entry
├── scripts/
│   └── generate-icon.cjs   # SVG → PNG icon generator
├── design.md               # Full design system reference
├── package.json
└── vite.config.ts
```

---

## Design

The complete design system — colors, typography, spacing, shadows, animations, components — is documented in [`design.md`](design.md).

**Highlights:**
- Warm-mono palette (cream `#f3e9dc`, dark `#1a1212`, black `#1a1a1a`) — no decorative accents
- 5-layer shadow system for real-world depth
- Spring easing (`cubic-bezier(0.22, 1, 0.36, 1)`) on every interaction
- GPU-only animations (`transform` + `opacity`)
- Inter font, weights 400/600/700/900

---

## Privacy

Clipbook stores all clips locally in your browser's `localStorage`. Nothing is sent to any server. Image clips are stored as base64 data URLs in the same place.

To export a backup: **Settings → Data → Export clips**.

---

## License

MIT — see [LICENSE](LICENSE).

---

## Built with

This app was crafted with the [Figma MCP server](https://www.figma.com/dev-mode/) for pixel-perfect design-to-code translation.
