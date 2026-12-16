# Profile card design contract

## Direction

Use the Notion reference as the source of truth: contribution squares, red editorial palette, terminal/git language, and a readable dark-mode-first profile. Keep the composition specific to Aathish rather than generic dashboard decoration.

## Tokens

Light: `#FBF3EC` background, `#EAD3CC` border, `#1E0B0C` text, `#7A5E5A` secondary text, and squares from `#F1E2DD` through `#9A0B10`.

Dark: `#140A0B` background, `#2E1A1C` border, `#FBF3EC` text, `#A98F8B` secondary text, and squares from `#24100F` through `#FF5A5E`.

## Motion

Cards use one bounded 12-second build/hold/clear loop. The resting card remains readable for most of the cycle. Motion uses opacity and small transforms only. `prefers-reduced-motion: reduce` exposes the finished card without animation.

## QA gates

- `npm run build` succeeds on a clean clone.
- Exactly 28 light/dark SVG cards are generated.
- Each SVG embeds the subset font and has no external resource URL.
- README uses light/dark `<picture>` sources and alt text.
- Projects and links are wrapped in clickable anchors.
- No token or number is invented when GitHub data is available; sample mode is labeled.
- `preview.html` is checked at the README width in both themes before publishing.
