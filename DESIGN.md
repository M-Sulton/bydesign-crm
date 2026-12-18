# By Design Works CRM Design System

Source identity: https://bydesignworks.com/ (`wp-content/themes/aalto/assets/css/style_dynamic.css`)

## Color Tokens

| Token | Hex | Role |
| --- | --- | --- |
| `--bg-canvas` | `#f4f3ef` | Warm alabaster drafting canvas |
| `--bg-surface` | `#ffffff` | Pure paper tables, drawers, sheets |
| `--bg-charcoal` | `#41484f` | Brand slate charcoal sidebar, primary buttons, strong headings |
| `--bg-charcoal-deep` | `#2f353b` | Deepened slate for active hover and dark photo scrims |
| `--accent-brass` | `#cbb18d` | Brand champagne brass wordmark, thin rules, dark-surface highlights |
| `--accent-brass-ink` | `#7d6440` | Darkened brass for readable text on white and alabaster (WCAG AA) |
| `--accent-navy` | `#17334f` | Brand heritage navy for CaseTrust, HDB permits, financial emphasis |
| `--border-stone` | `#d8d6d1` | Quiet architectural hairline divider |
| `--border-strong` | `#bcbec0` | Brand cool stone border for inputs and headers |
| `--text-primary` | `#22262a` | Main ink |
| `--text-secondary` | `#555b62` | Secondary graphite copy (WCAG AA) |

## Typography

- Display / Page Titles: `Cormorant Garamond` (500, 600), sentence case, no single-word italics inside roman headings.
- Interface / Tables / Body: `Work Sans` (400, 500, 600) with `tabular-nums` for SGD currency, project codes, dates, and quantities.

## Surface & Component Rules

- Mode: Operate (daytime studio desk clarity, light architectural canvas paired with slate navigation rail).
- Radii: crisp architectural corners (`2px` inputs/buttons, `4px` sheets/drawers), `rounded-full` only for avatars and real live CCTV indicators.
- Elevation: hairline stone borders on content sheets; subtle charcoal shadow only on drawers and modals.
- Icons: custom square-capped drafting line SVGs (`strokeWidth="1.4"`, `strokeLinecap="square"`, `strokeLinejoin="miter"`).
- Anti-slop discipline: no em dashes, no emojis, no eyebrow pills, no middle-dot meta strings, no arrows glued to buttons, no nested card-in-card boxes, no `transition: all`, and `prefers-reduced-motion: reduce` honored.
