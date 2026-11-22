# 03. Design system

## Color

The palette is taken from the portrait: a navy suit, a light blue shirt and warm light.

| Token | Dark (default) | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#0A1324` Navy | `#F4F7FB` | Page |
| `--bg-raised` | `#111D33` | `#E7EDF5` | Panels, pipeline steps, inputs |
| `--fg` | `#EAF0F8` Frost | `#0A1324` | Primary text |
| `--fg-muted` | `#97A5BC` Steel | `#4A5670` | Secondary text (AA in both modes) |
| `--line` | frost at 11% | navy at 13% | Hairlines and grids |
| `--blue` | `#5AAEFF` Azure | `#1A5FD1` | The Professional: figures, career bars, links, focus |
| `--gold` | `#F2B661` Amber | `#9A5A05` | The Person: hobbies, the second headline line, targets |
| `--glow` | azure radial wash | lighter wash | Behind the hero portrait only |

Light mode deepens azure and amber for text so every pairing meets WCAG 2.2 AA.

## Typography

| Role | Family | Notes |
| --- | --- | --- |
| Headings and figures | Archivo (variable, wght and wdth) | 600 to 700, stretched 104% to 116%, tight tracking. The technical voice. |
| Standfirsts, prose and the Person | Newsreader (variable) | Ledes and case study prose in roman; anything personal in italic amber |
| Dates and data | IBM Plex Mono 400/500 | Date ranges, step numbers, years on axes |

Display: `clamp(3.25rem, 9.6vw, 10.5rem)`; h1 `clamp(2.5rem, 5.4vw, 4.75rem)`; h2 `clamp(1.875rem, 3.4vw, 3rem)`; h3 `clamp(1.3125rem, 2vw, 1.75rem)`.

Numbers in sentences are set apart with `<Figures>` so results can be scanned.

## Layout

- 12-column grid, `--gutter: clamp(16px, 2vw, 28px)`, page margin `clamp(20px, 5vw, 88px)`, max width 1440px.
- Left aligned and ragged right everywhere. Center alignment is reserved for the intro.
- Marginalia column: columns 10 to 12 on wide screens, flows inline below 1024px.

## Signature components

- **Journey lanes** (`JourneyLanes`): education and career as two lanes on one time axis, compact in the hero, full on `/journey`.
- **Pipeline** (`Pipeline`): how a project works, inline as connected chips in lists, as numbered steps on case studies.
- **AI path** (`AiPath`): five steps from classical NLP to products, each with its headline figure.
- **Portrait frame**: corner ticks in azure, no overlays on the face.

## Motion

- Durations: 160ms (feedback), 320ms (transitions), 900ms (orchestrated moments).
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for reveals, linear for data.
- `prefers-reduced-motion: reduce` disables the intro, the identity scroll sequence becomes a static list, ambient contours stop drifting, page transitions become instant.
