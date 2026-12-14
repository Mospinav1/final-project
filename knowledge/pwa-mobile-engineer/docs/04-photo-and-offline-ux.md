# Photo upload and offline UX
NOT fetched this session: written from general knowledge, listed URLs not re-read. Verify before relying on it (2026-12-14).
Sources: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture · https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob

- `<input type="file" accept="image/*" capture="environment" multiple>`: `capture` is a hint; mobile browsers may open the camera or offer camera/library. Omit `capture` if you want the library to always be offered.
- Resize: draw to a canvas (long edge <= 1,568 px), then `canvas.toBlob(cb, "image/jpeg", 0.85)`. Re-encoding through canvas drops EXIF (incl. GPS). Orientation: modern browsers apply EXIF orientation when drawing an `<img>`/`createImageBitmap`, so output is upright.
- Progress: use XMLHttpRequest `upload.onprogress` (fetch has no upload progress) or per-file counters.
- Offline: listen to `online`/`offline` events and `navigator.onLine` as a hint only (true does not prove reachability). Show "You're offline. New valuations need a connection." and keep past valuations visible.
