# 03. Design system

## Color

| Token | Dark (default) | Light (editorial) | Use |
| --- | --- | --- | --- |
| `--bg` | `#0B0D10` Obsidian | `#F5F2EB` Ivory | Page |
| `--bg-raised` | `#12151A` | `#EDE9E0` | Panels, inputs |
| `--fg` | `#F5F2EB` | `#0B0D10` | Primary text |
| `--fg-muted` | `#8A9099` Slate | `#5B616B` | Secondary text (AA in both modes) |
| `--line` | ivory at 12% | obsidian at 14% | Hairlines |
| `--gold` | `#C6A87C` | `#7E6136` | The Person accent (text-safe in light mode) |
| `--blue` | `#7098FF` | `#3A5BD0` | The Professional accent (text-safe in light mode) |

Light mode deepens the gold and blue for text so every pairing meets WCAG 2.2 AA. The original palette values are kept for large display type and decorative strokes.

## Typography

| Role | Family | Notes |
| --- | --- | --- |
| Display and reading | Newsreader (variable, wght 200 to 800, opsz 6 to 72) | Roman for the Professional, italic for the Person |
| Interface and professional content | Archivo (variable, wght and wdth) | Labels, navigation, body on Work pages |
| Data | IBM Plex Mono 400/500 | Numbers, dates, coordinates, code only |

Scale (px, after Bringhurst): 13, 15, 17, 21, 26, 34, 48, 64, 88, then fluid display `clamp(4rem, 11vw, 12.5rem)`.

Measure: body copy is capped at 66ch (sans) and 70ch (serif). Serif body uses line height 1.62, sans 1.55.

## Layout

- 12-column grid, `--gutter: clamp(16px, 2vw, 28px)`, page margin `clamp(20px, 5vw, 88px)`, max width 1440px.
- Left aligned and ragged right everywhere. Center alignment is reserved for the intro.
- Marginalia column: columns 10 to 12 on wide screens, flows inline below 1024px.

## Components

- Links: underline drawn with `background-size` on hover and focus.
- Buttons: text buttons with a 1px outline; primary uses the world accent.
- Tags: small Archivo text in a 1px outline, 2px radius.
- Focus: 2px outline in the current accent with 3px offset, always visible for keyboard users.

## Motion

- Durations: 160ms (feedback), 320ms (transitions), 900ms (orchestrated moments).
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for reveals, linear for data.
- `prefers-reduced-motion: reduce` disables the intro, the identity scroll sequence becomes a static list, ambient contours stop drifting, page transitions become instant.
