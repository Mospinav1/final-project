# WCAG contrast (checked 2026-12-14)
Source: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html (fetched, confirmed)
- Text needs >= 4.5:1; large text (>= 18 pt, or 14 pt bold) needs >= 3:1.
- Exempt: disabled controls, decorative text, logos.
- Text on translucent glass: test against the worst backdrop (use solid `--glass-strong` fallback).
- Non-text UI (borders of inputs, focus ring) needs 3:1 (SC 1.4.11, https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html, not fetched).
- Lesson in this repo: white text on the dark-mode accent #5b8cff was ~3.3:1; fixed by dark text on #6f9bff (see examples).
