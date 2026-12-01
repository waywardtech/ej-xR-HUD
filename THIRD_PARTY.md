# Third-party components

- [jsQR 1.4.0](https://github.com/cozmo/jsQR), Apache License 2.0: the browser uses the vendored `vendor/jsqr/jsQR.js`; the license text is retained in `vendor/jsqr/LICENSE`. The npm package is pinned in the lockfile for reproducibility. QR decoding runs locally in a worker.
- [node-qrcode 1.5.4](https://github.com/soldair/node-qrcode), MIT License: development dependency used by `scripts/generate-markers.js` to generate the synthetic marker images. It is not loaded by the app at runtime. npm resolves its transitive dependencies through the lockfile.
- Playwright Core: development-only browser testing dependency; installed Chrome is used for tests.
