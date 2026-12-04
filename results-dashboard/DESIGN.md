---
name: Project-Builder-workbenches-deck
description: The look of the Project Builder decks applied to the results dashboard. White canvas, near-black ink, one violet accent, grey cards with hairline borders, Inter for text and JetBrains Mono for labels, versions and code.

colors:
  canvas: "#FFFFFF"
  ink: "#0A0A0C"
  body: "#2F323A"
  muted: "#5B606B"
  card: "#F5F5F7"
  hairline: "#E4E5E9"
  hairline-strong: "#C9CBD1"
  violet: "#7F56D9"
  violet-tint: "#F1ECFC"
  violet-border: "#D9CCF7"
  violet-deep: "#5B3BB0"
  good: "#15803D"
  good-soft: "#DCFCE7"
  bad: "#B91C1C"
  bad-soft: "#FEE2E2"
  warn: "#B45309"
  warn-soft: "#FEF3C7"

typography:
  sans: Inter
  mono: JetBrains Mono
---

# Design

The dashboard uses the same visual language as the Project Builder decks. The tokens live in `src/index.css` under `@theme`.

## Colour

- The canvas is white and text is ink `#0A0A0C`. Secondary text uses muted `#5B606B`, which keeps AA contrast on both white and the card grey.
- Cards sit on `#F5F5F7` with a 1px `#E4E5E9` hairline. There are no shadows.
- Violet `#7F56D9` is the only accent, and each section uses it once: the hypothesis box (tint `#F1ECFC`, border `#D9CCF7`), the version chips, the rerun edge in the ledger, the bolt in the header. Links and violet text use the deep shade `#5B3BB0` for contrast.
- Status colours carry meaning only: green `#15803D` for supported, red `#B91C1C` for not supported, amber `#B45309` for inconclusive, muted grey for pending and measured. Each has a soft background for chips.
- Charts draw the with-schematics arm in violet `#7F56D9` and the without-schematics arm in muted grey `#5B606B`, solid and dashed so the two read apart without colour.

## Type

- Inter for all text. Titles use weight 600 with `-0.04em` tracking. Body text is 16px, and nothing on the page is smaller than 12px.
- JetBrains Mono for labels (such as `WB06 · 9 experiments`), versions, experiment IDs and code.
- Both fonts load from Google Fonts in `index.html`.

## Shape and layout

- Cards and boxes have a 12px radius; chips and buttons have 6px.
- The menu grid has three columns from 1000px, then two, then one. Every page works at 360px wide.
- Interactive targets are at least 44px tall, and focus shows a 3px violet outline.
