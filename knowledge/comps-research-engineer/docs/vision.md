# Vision (checked 2026-12-14)
Source: https://platform.claude.com/docs/en/build-with-claude/vision

- Image block: `{type:"image", source:{type:"base64", media_type, data}}`. Types: jpeg, png, gif, webp.
- Max long edge: 2,576 px (<= 4,784 visual tokens) for Claude 4.7 and later, including Sonnet 5.5; 1,568 px (<= 1,568 tokens) for all other models. Larger images are downscaled automatically. Hard max 8,000x8,000 px.
- Cost: `ceil(w/28) * ceil(h/28)` tokens (28 px patches). 1000x1000 = 1,296 tokens.
- More than 20 images in a request: stricter per-image limit, keep each side <= 3,000 px.
- Max 10 MB per image (base64) on the Claude API; 100 images per request for 200k-context models; request body limit 128 MB.
- Quality: very small (< 200 px) or rotated images are unreliable; repeated lossy JPEG passes hurt.
- AeroPrice choice (owner confirmed 2026-12-14): resize to 1,568 px, JPEG 0.85, at most 10 photos. Browser re-encoding also strips EXIF/GPS.
