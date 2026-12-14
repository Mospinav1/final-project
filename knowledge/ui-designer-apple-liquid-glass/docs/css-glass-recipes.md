# CSS recipes used in public/styles.css (checked 2026-12-14)
Sources: https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter , https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency (not re-fetched; MDN notes prefers-reduced-transparency is experimental, so always give a solid fallback colour).
- Glass: translucent background + `backdrop-filter: blur(24px) saturate(180%)` plus `-webkit-` prefix; only `.topbar` and `.tabbar`.
- Content cards: solid `--surface` (override `.card.glass`).
- Reduced transparency: swap to `--glass-strong`, `backdrop-filter: none`.
- Price hero: `clamp(40px, 12vw, 56px)`, tabular-nums.
