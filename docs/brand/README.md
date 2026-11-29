# Brand assets

`originals/` holds the official Connectly logo files exactly as supplied:

| File | Use |
| --- | --- |
| `connectly-horizontal-4000.png` | Horizontal logo, standard: on white and light backgrounds |
| `connectly-horizontal-reverse-4000.png` | Horizontal logo, reverse: on dark green |
| `connectly-symbol-2000.png` | Symbol only, standard |
| `connectly-symbol-reverse-2000.png` | Symbol only, reverse |

The site serves resized copies from `public/brand/` (720 px wide horizontal, 256 px symbol)
and `src/app/icon.png` / `apple-icon.png` (favicons). They were resized with Lanczos
resampling only; colours and proportions are unchanged. If vector (SVG) versions become
available, replace the PNGs in `public/brand/` and `src/components/ui/Logo.tsx`.

## Colours (sampled from the logo files)

| Token | Hex | Use |
| --- | --- | --- |
| `brand` | `#0E3B2E` | Primary: logo green, buttons, dark sections |
| `accent` | `#E8742C` | Logo orange: fills, rules, map, call-to-action on dark green (with ink text) |
| `cream` | `#F5EFE4` | Reverse logo cream: text on dark green |
| `accent-light` | `#F08A45` | Reverse logo orange: orange text on dark green (6.3:1) |
| `accent-ink` | `#A3470C` | Orange-toned text on white (6.1:1). Do not set body text in `#E8742C` on white (3:1) |

Typefaces: Figtree (display; geometric, close to the wordmark) and Inter (text), both SIL Open
Font License, installed from npm and served by the site itself.
