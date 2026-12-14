---
name: apple-design-language
description: "Apple-style design rules for AeroPrice (HIG + liquid glass): type, spacing, materials, colour, motion, accessibility. Use for any screen or component design."
user-invocable: false
---

# Apple design language

- **Clarity first:** one primary action per screen ("Get market price"). The price range is the hero element.
- **Type:** system font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui`), Dynamic-Type-like scale; numbers use tabular figures.
- **Liquid glass:** translucent layered surfaces (`backdrop-filter: blur()` + saturation) for bars and sheets only; content stays on solid surfaces for contrast. Respect `prefers-reduced-transparency` and `prefers-reduced-motion`.
- **Layout:** 8-pt grid, 16 px side margins on phones, safe-area insets, touch targets ≥ 44×44 pt.
- **Colour:** semantic colours, full dark mode, confidence shown with text + icon, never colour alone. Contrast ≥ 4.5:1 for text.
- **Forms (HIG):** group related fields, use pickers for category/make/model, numeric keypad for hours (`inputmode="numeric"`), inline validation, sensible defaults.
- **Honesty in UI:** uncertainty is shown, not hidden (range, confidence, "not enough comparables").
- Docs: https://developer.apple.com/design/human-interface-guidelines/
