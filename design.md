# Clipbook — Design System

A complete reference for every visual and interaction decision in the Clipbook desktop app.

---

## 1. Brand & Identity

| Property | Value |
|---|---|
| Name | Clipbook |
| Tagline | "Your clipboard, organized" |
| Logo (wordmark) | `src/assets/Clipbook.svg` (custom italic geometric sans, 246×64) |
| Logo (mark) | `src/assets/logo.svg` (256×256, dark `#171111` rounded square with brand glyph) |
| User avatar | `src/assets/Group2.svg` (avatar + "sohm" wordmark) |
| Copy icon | `src/assets/CopyIcon.svg` (54×63 stroke-style stacked rectangles, `#404040`) |
| Window title | "Clipbook" |
| App ID | `com.clipbook.app` |

---

## 2. Color Palette

The entire app uses a constrained warm-mono palette — cream, dark brown-black, and pure black. No accent colors except minimal semantic states (red for delete, green for copied, gold for pinned).

### 2.1 Surfaces

| Token | Value | Usage |
|---|---|---|
| Frame outer | `linear-gradient(145deg, #1a1212, #141010)` | App window border, settings panel border |
| Frame inner highlight | `inset 0 1px 0 rgba(255, 255, 255, 0.04)` | Top edge of dark frame |
| Panel light | `linear-gradient(180deg, #f5ede2 0%, #efe4d6 100%)` | Cream content panel (light mode) |
| Panel dark | `linear-gradient(180deg, #1e1e1e 0%, #161616 100%)` | Content panel (dark mode) |
| Card | `linear-gradient(160deg, #222222, #1a1a1a)` | Clip cards, settings rows |
| Card hover | `linear-gradient(160deg, #2a2a2a, #1e1e1e)` | Clip cards on hover |
| Window background | `transparent` | Behind frame for rounded corners |

### 2.2 Cream / Light tones

| Token | Value | Usage |
|---|---|---|
| Cream primary | `#f3e9dc` | Logo highlights, dark card text, panel base |
| Cream secondary | `#e8dcc8` | Panel gradient end, button gradients |
| Panel highlight (light) | `#f5ede2` | Panel gradient start |
| Panel shadow (light) | `#efe4d6` | Panel gradient end |

### 2.3 Dark tones

| Token | Value | Usage |
|---|---|---|
| Frame dark warm | `#1a1212` | Frame gradient start |
| Frame dark cool | `#141010` | Frame gradient end |
| Card light | `#222222` | Card gradient start |
| Card dark | `#1a1a1a` | Card gradient end |
| Card hover light | `#2a2a2a` | Hovered card start |
| Card hover dark | `#1e1e1e` | Hovered card end |
| Panel dark | `#1e1e1e` | Dark mode panel start |
| Panel deeper | `#161616` | Dark mode panel end |
| Profile section | `#1f1f1f → #181818` | Settings profile card |

### 2.4 Text colors

| Token | Value | Usage |
|---|---|---|
| Text primary (light) | `#1a1a1a` | Headings on cream surfaces |
| Text muted (light) | `rgba(0, 0, 0, 0.5)` | Title "Clipbook" wordmark |
| Text secondary (light) | `rgba(0, 0, 0, 0.4)` | Subtitles |
| Text tertiary (light) | `rgba(0, 0, 0, 0.3)` | Hints, version |
| Text on dark | `#f3e9dc` | Card content, headings on dark |
| Text muted (dark) | `#d8d8d8` | Card body text default |
| Text dim (dark) | `#888` | Meta text |
| Text faint (dark) | `rgba(255, 255, 255, 0.4)` | Descriptions |

### 2.5 Semantic / state

| State | Color | Usage |
|---|---|---|
| Pin / Favorite gold | `#f5c542` | Pin badge, pinned border accent |
| Pin border | `rgba(245, 197, 66, 0.25)` | Pinned card outline |
| Favorite pink | `#ff6482` | Favorite badge heart |
| Favorite border | `rgba(255, 100, 130, 0.2)` | Favorited card outline |
| Copied green | `#6fcf6f` | Success state foreground |
| Copied bg | `rgba(80, 200, 80, 0.15)` | Copied badge background |
| Copied glow | `rgba(80, 200, 80, 0.08)` | Copied card ambient glow |
| Delete red | `#ff6b6b` / `#ff5555` | Delete action |
| Delete glow | `rgba(255, 107, 107, 0.15)` | Delete hover background |
| Toggle on | `linear-gradient(135deg, #6a8fff, #5a7fef)` | Settings toggle ON state (only non-palette use) |

### 2.6 Category accent

| Token | Value | Usage |
|---|---|---|
| Category text | `#a08060` | Category tag in cards |
| Category bg | `rgba(243, 233, 220, 0.06)` | Category tag background |
| Category text (detail) | `#8b5e3c` | Category tag in detail view |

---

## 3. Typography

### 3.1 Font

- **Family:** `'Inter', sans-serif`
- **Weights used:** 400, 600, 700, 900
- **Loaded:** `https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900`
- **Smoothing:** `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale`

### 3.2 Type scale

| Token | Size | Weight | Letter-spacing | Usage |
|---|---|---|---|---|
| Title (logo) | 64px | 900 | -5.76px | Original Figma "Clipbook" wordmark |
| User name | 36px | 900 | -3.24px | "sohm" |
| Detail title | 32px | 900 | -1.5px | ClipDetail headline |
| Modal title | 18px | 800 | -0.4px | "Edit Clip", "Settings" |
| Settings name | 18px | 800 | -0.5px | Profile name |
| Card title | 15px | 700 | -0.3px | Clip card titles |
| Add title input | 16px | 700 | — | Title input field |
| Body / settings item | 13px | 600 / 700 | -0.2px | Settings rows, item titles |
| Card content | 13px | 400 | normal (1.6 line-height) | Clip preview text |
| Card content (compact) | 12px | 400 | 1.5 line-height | Compact mode |
| Card meta | 10–11px | 600 | 0.5–0.8px | Type, category, time tags |
| Char count / hints | 9–11px | 500–600 | 0.3–0.6px | Stat labels, hints, version |

### 3.3 Letter-spacing strategy

Heavy headings get aggressive negative tracking (`-5.76px` on 64px) for the dense Figma look. Small uppercase labels get positive tracking (`0.5–0.8px`). Body and UI text stays at `-0.2 to -0.5px` for tighter, modern feel.

---

## 4. Layout & Dimensions

### 4.1 Window (Electron)

| Property | Value |
|---|---|
| Default size | 900 × 840 |
| Min size | 500 × 420 |
| Frame | `frame: false` (custom chrome) |
| Transparent | `true` (for rounded corners) |
| Always on top | `true` |
| Skip taskbar | `true` |
| Resizable | `true` |

### 4.2 Frame & panel

| Layer | Border-radius | Padding | Notes |
|---|---|---|---|
| `.app-frame` | 28px | 12px | Dark outer with 10px outer margin so corners show |
| `.app-panel` | 32px | 0 | Cream inner, fills frame |
| `.app-panel__scroll` | 0 | content area | Scrollable region |
| Header | 0 | 28px 35px 0 35px | |
| Search bar | 14px | 10px 14px (10px outer margin to 35px) | |
| Filter bar | 0 | 8px 35px 0 35px | |
| Clip grid | 0 | 20px 35px 32px 35px | |

### 4.3 Bento grid (legacy Figma layout)

The original Figma file used a fixed 7-card bento layout. Current implementation uses CSS columns masonry for adaptive sizing:

```
columns: 3
column-gap: 16px
break-inside: avoid (per cell)
margin-bottom: 16px (per cell)
```

Responsive breakpoints:
- ≤1200px: 2 columns, 12–14px gap
- ≤700px: 1 column, 16px padding

Compact mode: 4 columns, 12px gap, 14px card padding.

### 4.4 Card sizing

Cards size to content via CSS columns. No fixed heights. Content blocks max preview at 200 chars + ellipsis.

---

## 5. Components

### 5.1 App Frame (`.app-frame`)

```css
background: linear-gradient(145deg, #1a1212, #141010);
border-radius: 28px;
padding: 12px;
overflow: hidden;
box-shadow:
  0 2px 4px rgba(0, 0, 0, 0.4),
  0 8px 24px rgba(0, 0, 0, 0.3),
  0 32px 80px rgba(0, 0, 0, 0.5),
  0 64px 160px rgba(0, 0, 0, 0.3),
  inset 0 1px 0 rgba(255, 255, 255, 0.04);
```

A 5-layer cascading shadow simulates real-world depth against any wallpaper. The inset top highlight catches "ambient light" on the bezel.

### 5.2 Cream panel (`.app-panel`)

```css
background: linear-gradient(180deg, #f5ede2 0%, #efe4d6 100%);
border-radius: 32px;
flex: 1;
box-shadow:
  inset 0 2px 6px rgba(255, 255, 255, 0.6),
  inset 0 -2px 4px rgba(0, 0, 0, 0.03),
  0 1px 3px rgba(0, 0, 0, 0.1);
```

Inset top highlight (60% opacity) creates a "lit from above" paper effect. Inset bottom shadow gives subtle depth.

### 5.3 Header (`.header`)

- Logo: SVG wordmark, height 54px (36px ≤900px, 28px ≤600px)
- Count badge: pill, `rgba(0,0,0,0.06)` bg, inset shadow + 1px white highlight
- Clear button: 38×38 circle, transparent base, 1.5px border. Hover → red tint, scale 1.15, rotate -12°
- Add button: 42×42 black gradient circle. Hover → scale 1.18 + rotate 90°
- User avatar group: 40px, click opens settings

### 5.4 Clip card (`.clip-card`)

```css
background: linear-gradient(160deg, #222, #1a1a1a);
border-radius: 24px;
padding: 22px;
border: 1px solid rgba(255, 255, 255, 0.06);
box-shadow:
  0 1px 2px rgba(0, 0, 0, 0.25),
  0 4px 8px rgba(0, 0, 0, 0.15),
  0 8px 24px rgba(0, 0, 0, 0.12),
  0 16px 48px rgba(0, 0, 0, 0.08),
  inset 0 1px 0 rgba(255, 255, 255, 0.06);
```

**Hover state:** lifts 6px, shadow expands to 5 layers up to 96px radius, gradient brightens to `#2a2a2a → #1e1e1e`, border opacity → 0.1.

**Active state:** drops back to -1px, shadow collapses, 100ms transition.

**Pinned variant:** Gold border tint + ambient `rgba(245, 197, 66, 0.04)` glow.

**Favorite variant:** Pink border tint `rgba(255, 100, 130, 0.2)`.

**Copied variant:** Green-tinted gradient `#162816 → #152815`, green border, ambient green glow.

### 5.5 Card structure (top → bottom)

1. **Optional pin/favorite badge** (top-left, absolute)
2. **Optional copied badge** (top-right, absolute, animated `badgePop`)
3. **Title** (15px / 700, cream)
4. **Image** (if `imageUrl`, full-width rounded)
5. **Content** (preview, 13px monospace-feel, line-height 1.6)
6. **Meta row** (top border `rgba(255,255,255,0.04)`, 14px margin):
   - Type tag (icon + uppercase label)
   - Category tag
   - Char count ("56 chars" / "1k chars")
   - Time ago ("2m ago")
   - Action buttons (revealed on hover, slide in from right 4px)

### 5.6 Action buttons

5 icon buttons per card: Copy / Favorite / Pin / Duplicate / Edit / Delete.

```css
opacity: 0; transform: translateX(4px);
transition: opacity 0.25s, transform 0.25s spring;
```

On `.clip-card:hover` → `opacity: 1; translateX(0)`. Each button hover scales 1.2 with subtle background. Delete hover gets red glow.

### 5.7 Search bar

- Inset shadow `inset 0 2px 4px rgba(0, 0, 0, 0.03)` for "pressed-in" field feel
- 1.5px border, hover/focus deepens border + adds 3px focus ring
- 16px search icon, clear (×) button when text present

### 5.8 Filter bar

Horizontal scrollable chips:

| State | Background | Color |
|---|---|---|
| Default | `rgba(0,0,0,0.04)` | `rgba(0,0,0,0.55)` |
| Hover | `rgba(0,0,0,0.08)` | `rgba(0,0,0,0.8)` |
| Active | `linear-gradient(160deg, #1e1e1e, #161616)` | `#f3e9dc` |

Chips: All, Pinned, Favorites, Work, Code, Personal, Links.

Sort dropdown: Most recent, Oldest first, Most copied, A → Z.

### 5.9 Empty state

Centered column, 120px vertical padding:
- Subtle text "No clips yet. Paste something (Ctrl+V) to get started."
- "Add sample clips" button — dark gradient, lifts 4px on hover with deeper shadow

### 5.10 Toast (`.toast`)

Bottom-center, 32px from bottom. Spring-up animation (`translateY(70px) scale(0.85) → 0/1`). Dark gradient pill with multi-layer shadow + 1px highlight.

### 5.11 Add Clip modal

Two-layer (dark frame outer, dark inner). 540px max-width.

Fields:
- Title input (16px / 700, optional)
- Content textarea (13px monospace, 120px min-height, vertical resize)
- Category select dropdown
- Image upload button (Choose file)
- Image preview with remove button
- Cancel / Save buttons

Save button: cream `#f3e9dc`, hover lifts 2px with cream glow shadow.

### 5.12 Edit Clip modal

Same UI as Add but pre-populated. Title: "Edit Clip". Save button: "Save Changes".

### 5.13 Clip Detail (`.clip-detail`)

Mirror of the main app's structure:
- Outer dark frame (28px radius, 10px padding)
- Inner cream panel (20px radius, 28px padding, 70vh max-height with scroll)
- Header: large 32px title + 44×44 stroke-bordered copy button (uses `CopyIcon.svg`)
- Body: image + dark content card (matches clip-card style)
- Footer: type tag + category tag + time

Copy button states:
- Default: 2px stroke `#404040`, transparent bg
- Hover: scale 1.1, darker stroke
- Copied: green-tinted (border `#3a9a3a`, bg `rgba(80,200,80,0.08)`), pulse animation, swaps to checkmark icon

### 5.14 Settings panel

Two-layer (dark outer 28px, cream inner 20px).

**Profile section:**
- Dark gradient card (`#1f1f1f → #181818`) with multi-layer shadow + inset highlight
- 64px circle avatar with `logo.svg` (cream gradient bg, padding 6px)
- 18px / 800 cream name
- 12px muted email line
- 4-column stats grid: Total / Pinned / Favorites / Copies. Each tile is a sub-card with hover lift.

**Sections** (with uppercase 10px labels):

1. **Preferences:**
   - Always on Top (toggle)
   - Auto Clipboard (toggle)
   - Dark Mode (toggle, icon swaps sun ↔ moon, label updates)
   - Compact Mode (toggle, applies `data-density="compact"`)
   - Notifications (toggle)

2. **Data:**
   - Export clips (.json) — downloads timestamped backup
   - Import clips (.json) — file picker, dedupes IDs
   - Clear all clips (danger styled, red on hover)

3. **About:**
   - What's new
   - Send feedback

Footer: "Clipbook v1.0.0 · Alt+D to toggle"

Close button (×): top-right, 28×28 circle.

### 5.15 Settings toggle switch

44×24 pill. OFF: `rgba(255,255,255,0.08)`. ON: `linear-gradient(135deg, #6a8fff, #5a7fef)` with border + glow shadow. White 18px knob slides 20px right with spring easing.

---

## 6. Animations

All animations use spring easing:

```css
cubic-bezier(0.22, 1, 0.36, 1)
```

| Element | Animation | Duration | Delay |
|---|---|---|---|
| Frame enter | opacity 0 → 1 | 0.8s | 0 |
| Panel enter | opacity 0 → 1 | 0.8s | 0.2s |
| Header slide | translateY(-16px) → 0 + opacity | 0.7s | 0.5s |
| Count pop | scale(0.5) → 1 | 0.5s | 0.8s |
| User slide | translateX(16px) → 0 | 0.6s | 0.7s |
| Search bar | translateY(-6px) → 0 | 0.5s | 0.6s |
| Filter bar | translateY(-4px) → 0 | 0.5s | 0.65s |
| Cell enter | translateY(20px) → 0 | 0.6s | 0.3 + index × 0.06s |
| Card hover | translateY(-6px) | 0.35s | — |
| Card press | translateY(-1px) | 0.1s | — |
| Badge pop | scale 0.4 → 1.12 → 1 | 0.4s | — |
| Toast | translateY(70px) scale(0.85) → 0/1 | 0.45s | — |
| Modal fade | opacity 0 → 1 | 0.25s | — |
| Modal slide | translateY(28px) scale(0.94) → 0/1 | 0.4s | — |
| Detail card | translateY(36px) scale(0.93) → 0/1 | 0.45s | — |
| Detail header | translateY(-8px) → 0 | 0.5s | 0.1s |
| Detail body | translateY(10px) → 0 | 0.55s | 0.15s |
| Detail footer | translateY(6px) → 0 | 0.55s | 0.22s |
| Empty state | translateY(20px) scale(0.95) → 0/1 | 0.7s | 0.6s |
| Settings panel | translateY(28px) → 0 | 0.4s | — |
| Empty state button hover | translateY(-4px) scale(1.04) | 0.3s | — |
| Add button hover | scale(1.18) rotate(90deg) | 0.35s | — |
| Clear button hover | scale(1.15) rotate(-12deg) | 0.3s | — |
| Delete button hover | scale(1.2) | 0.2s | — |
| Logo hover | scale(1.04) translateY(-1px) | 0.4s | — |
| Avatar hover | scale(1.06) translateY(-1px) | 0.3s | — |

### 6.1 Animation principles

1. **No `scale()` on entrance animations** — caused subpixel blur in Electron transparent windows.
2. **All motion via `transform` + `opacity`** — GPU-accelerated, no repaint.
3. **Stagger entries** — cards slide in with `0.06s` delay × index for natural cascade.
4. **Spring easing everywhere** — `cubic-bezier(0.22, 1, 0.36, 1)` is the project default. Linear/ease-in are reserved for fade-only opacity transitions.
5. **Active states snap (100ms)** — entrance/hover use 200–800ms; press feedback uses 100ms.

---

## 7. Shadows & Depth System

The app uses a layered shadow system to simulate real-world materials:

### 7.1 Card depth (5-layer)

```css
0 1px 2px rgba(0, 0, 0, 0.25),     /* sharp contact */
0 4px 8px rgba(0, 0, 0, 0.15),     /* close ambient */
0 8px 24px rgba(0, 0, 0, 0.12),    /* mid */
0 16px 48px rgba(0, 0, 0, 0.08),   /* far ambient */
inset 0 1px 0 rgba(255, 255, 255, 0.06); /* top edge highlight */
```

### 7.2 Hover depth (5-layer expanded)

```css
0 4px 8px rgba(0, 0, 0, 0.2),
0 8px 16px rgba(0, 0, 0, 0.18),
0 20px 48px rgba(0, 0, 0, 0.2),
0 40px 96px rgba(0, 0, 0, 0.12),
inset 0 1px 0 rgba(255, 255, 255, 0.08);
```

### 7.3 Frame depth (4-layer cascade)

```css
0 2px 4px rgba(0, 0, 0, 0.4),
0 8px 24px rgba(0, 0, 0, 0.3),
0 32px 80px rgba(0, 0, 0, 0.5),
0 64px 160px rgba(0, 0, 0, 0.3),
inset 0 1px 0 rgba(255, 255, 255, 0.04);
```

### 7.4 Inset highlights (depth simulation)

| Surface | Inset effect |
|---|---|
| Cream panel | `inset 0 2px 6px rgba(255, 255, 255, 0.6)` (top sheen) + `inset 0 -2px 4px rgba(0, 0, 0, 0.03)` (bottom shadow) |
| Dark cards | `inset 0 1px 0 rgba(255, 255, 255, 0.06)` (top edge light) |
| Type tags | `inset 0 1px 2px rgba(0, 0, 0, 0.2)` (recessed/engraved) |
| Search field | `inset 0 2px 4px rgba(0, 0, 0, 0.03)` (pressed-in) |
| Buttons | `inset 0 1px 0 rgba(255, 255, 255, 0.05)` (raised top edge) |

---

## 8. Themes

### 8.1 Light mode (default)

- Cream panel: `#f5ede2 → #efe4d6`
- Dark cards on cream
- Black text on cream surfaces
- Cream text on dark cards

### 8.2 Dark mode (`[data-theme="dark"]`)

- Panel: `#1e1e1e → #161616`
- Logo inverted to white via `filter: brightness(0) invert(1)`
- Search/filter chips switch to dark equivalents
- Active filter chip: cream (`#f3e9dc`) with dark text
- Empty state button: cream gradient with dark text
- Scrollbar: white-tinted

### 8.3 Compact mode (`[data-density="compact"]`)

- Cards: 14px padding, 18px radius
- Title: 13px (down from 15px)
- Content: 12px / 1.5 line-height
- Grid: 4 columns, 12px gap

---

## 9. Border-radius scale

| Size | Usage |
|---|---|
| 50% | Avatars, circular buttons (clear, add) |
| 28px | Frame outer, settings panel outer |
| 24px | Clip cards, add modal panel, settings inner |
| 20px | App panel inner of settings, detail content card |
| 18px | Detail content block |
| 16px | Settings profile card, image previews, search bar |
| 14px | Settings rows, settings items, title input |
| 12px | Modal buttons, inner inputs |
| 10px | Filter chips, sort dropdown, count badge |
| 8px | Type tags, category tags |
| 6–7px | Action button hover backgrounds |

---

## 10. Spacing scale

Based on 4px increments:

| Token | Value | Usage |
|---|---|---|
| 4 | 4px | Icon-text gap, badge padding |
| 6 | 6px | Filter chip gap, profile gap |
| 8 | 8px | Meta row gap, modal button gap |
| 10 | 10px | Toolbar gap |
| 12 | 12px | Header right gap, settings item gap |
| 14 | 14px | Card padding (compact), settings padding |
| 16 | 16px | Grid gap, modal sections, badge padding |
| 18 | 18px | Modal gap, textarea padding |
| 20 | 20px | Profile padding, scroll padding |
| 22 | 22px | Card padding |
| 24 | 24px | Section padding, frame border-radius |
| 28 | 28px | Header top padding, modal padding |
| 32 | 32px | Settings overlay padding, scroll bottom |
| 35 | 35px | Header horizontal padding |

---

## 11. Iconography

All icons are inline SVG with `stroke="currentColor"`, 1.1–1.5 stroke-width.

### 11.1 Custom icons (per type)

| Type | Glyph |
|---|---|
| `link` | Chain link |
| `email` | Envelope |
| `code` | Angle brackets `< >` |
| `image` | Picture frame with sun |
| `text` | Three lines, decreasing |
| `snippet` | Document with lines |

### 11.2 Action icons

| Action | Glyph |
|---|---|
| Copy | `CopyIcon.svg` (stacked rectangles) |
| Pin | 5-point star (filled when pinned) |
| Favorite | Heart (filled when favorited) |
| Edit | Pencil |
| Delete | Trash can |
| Duplicate | Two overlapping rectangles |
| Search | Magnifying glass |
| Close | × |
| Add | + |
| Theme | Sun (light) / Moon (dark) |
| Settings | Gear (open via avatar click instead) |

### 11.3 SVG sizing convention

- Card actions: 14×14
- Search/header buttons: 16–18
- Modal copy button: 24×24 (stroke style)
- Card type icons: 12×12

---

## 12. Interaction patterns

### 12.1 Click hierarchy on a card

1. **Single click anywhere on card** → opens ClipDetail modal
2. **Double click** → quick copy (skips modal)
3. **Action button click** → stops propagation, runs action only
4. **Hover** → reveals action buttons (slide in from right)

### 12.2 Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Alt+D` | Global: toggle window |
| `Ctrl+V` | Paste anywhere → save as clip (if not in input) |
| `Ctrl+F` | Focus search bar |
| `Esc` | Clear search / close modal |
| `Shift+Delete` | Clear all clips |
| `Ctrl+Enter` | Save clip in modal |

### 12.3 Drag (Electron)

`-webkit-app-region: drag` applied to `.app-frame` and a 12px top strip. All buttons, inputs, cards, and panel content are `no-drag` to remain clickable.

### 12.4 Sort/filter behavior

- Filters apply first, then sort, then search
- Pinned clips always sort to top regardless of sort mode
- Favorites sort second when sort mode is "Most recent"

---

## 13. Data model

```typescript
interface Clip {
  id: string;             // base36 timestamp + random
  title: string;          // optional, displayed prominently
  content: string;        // primary text payload
  type: 'link' | 'email' | 'code' | 'text' | 'snippet' | 'image';
  category: 'general' | 'work' | 'code' | 'personal' | 'ideas' | 'links';
  imageUrl?: string;      // base64 data URL when image
  pinned: boolean;
  favorite: boolean;
  copyCount: number;
  createdAt: string;      // ISO timestamp
}
```

Type detection rules:
- `^https?://` → link
- Email regex match → email
- Starts with `{`, `[`, or `function|const|let|var|import|export|class` → code
- `length > 200` → text
- otherwise → snippet
- `imageUrl` present → image (overrides)

Storage: `localStorage["clipbook_clips"]` (JSON array). Settings: `localStorage["clipbook_settings"]`.

---

## 14. Electron window

| Setting | Value |
|---|---|
| Frame | false |
| Transparent | true |
| Has shadow | true |
| Always on top | true |
| Skip taskbar | true |
| Resizable | true |
| Min | 500 × 420 |
| Default | 900 × 840 |
| Icon | `public/icon.png` (256×256, generated from `logo.svg`) |
| Tray icon | `public/icon-32.png` (32×32) |

System tray menu: Show/Hide (Alt+D), Quit.

Global shortcut: `Alt+D` registered on app ready.

---

## 15. File structure (design-relevant)

```
clipbook/
├── electron/
│   └── main.cjs                     ← Window, tray, shortcuts
├── public/
│   ├── icon.svg                     ← Source SVG logo
│   └── icon-{16,32,48,64,128,256,512}.png  ← Generated PNGs
├── src/
│   ├── assets/
│   │   ├── Clipbook.svg            ← Wordmark logo
│   │   ├── Group2.svg              ← User avatar + name
│   │   ├── CopyIcon.svg            ← Stroke-style copy icon
│   │   └── logo.svg                ← App mark
│   ├── components/
│   │   ├── Header.tsx + .css       ← Top bar
│   │   ├── SearchBar.tsx + .css    ← Search input
│   │   ├── FilterBar.tsx + .css    ← Filter chips + sort
│   │   ├── ClipGrid.tsx + .css     ← Masonry layout
│   │   ├── ClipCard.tsx + .css     ← Individual cards
│   │   ├── ClipDetail.tsx + .css   ← Expanded view modal
│   │   ├── AddClip.tsx + .css      ← Create modal
│   │   ├── EditClipModal.tsx       ← Edit modal (reuses AddClip styles)
│   │   ├── EmptyState.tsx + .css   ← No-clips screen
│   │   ├── Toast.tsx + .css        ← Notifications
│   │   └── Settings.tsx + .css     ← Settings panel
│   ├── hooks/
│   │   ├── useClips.ts             ← Clip state + sort/filter
│   │   └── useToast.ts             ← Toast state
│   ├── types/
│   │   └── clip.ts                 ← TypeScript interfaces
│   ├── App.tsx + .css              ← Root component
│   ├── index.css                   ← Globals + theme rules
│   └── main.tsx                    ← React entry
├── design.md                        ← This document
└── package.json
```

---

## 16. Design principles

1. **Single palette, no accents.** Cream + dark + black. Semantic colors (red/green/gold/pink) are minimal and meaningful, never decorative.
2. **Layered depth, not flat.** Every surface gets multi-layer shadows + inset highlights to feel physical.
3. **Typography is the brand.** Heavy 900-weight Inter with aggressive negative tracking on the wordmark is the visual anchor.
4. **Spring easing, not linear.** `cubic-bezier(0.22, 1, 0.36, 1)` makes interactions feel alive without being bouncy.
5. **GPU-only motion.** All animations are `transform` + `opacity`. No `filter`, `backdrop-filter`, or `width/height` transitions (avoids blur and reflow).
6. **Same DNA across overlays.** ClipDetail, Add, Edit, and Settings modals all use the dark-frame-around-cream-panel pattern of the main app.
7. **Content-first sizing.** Cards size to their content via CSS columns. No fixed heights, no truncated text without an "expand" path.
8. **Hover reveals, never blocks.** Action buttons fade in on hover but the card click target stays primary.

---

## 17. Versions

- **v1.0.0** — Initial release. Core clip management, search, filter, sort, pin, favorite, edit, duplicate, image upload, dark mode, compact mode, export/import, settings, system tray, global shortcut.
