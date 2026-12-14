# Accessible form errors (W3C WAI)
Source: https://www.w3.org/WAI/tutorials/forms/notifications/ (checked 2026-12-14)

- Keep messages short and say how to fix the problem; name the field label and any format.
- Show feedback at or near the control, with text plus a cue (icon, border); never colour alone.
- Link a field to its message with `aria-describedby`.
- After a failed submit, move focus to the first field with an error.
- Validate format-sensitive fields when the user leaves the field, not on every keystroke.
- `role="alert"` on a message region that fills in dynamically (AJAX) so screen readers announce it.
- `aria-live="polite"` for non-urgent feedback; `assertive` interrupts speech, use sparingly.
- Put an error count in the page title or heading when the whole page reloads with errors.
- Required fields: say so in text ("required" or *), not only visually. Also set `aria-invalid="true"` on bad fields (ARIA spec).
Related: WCAG 2.2 SC 3.3.1 Error Identification, 3.3.2 Labels or Instructions, 3.3.3 Error Suggestion: https://www.w3.org/TR/WCAG22/
