# Third-party components

- [jsQR 1.4.0](https://github.com/cozmo/jsQR), Apache License 2.0: the browser uses the vendored `vendor/jsqr/jsQR.js`; the license text is retained in `vendor/jsqr/LICENSE`. The npm package is pinned in the lockfile for reproducibility. QR decoding runs locally in a worker.
- [node-qrcode 1.5.4](https://github.com/soldair/node-qrcode), MIT License: development dependency used by `scripts/generate-markers.js` to generate the synthetic marker images. It is not loaded by the app at runtime. npm resolves its transitive dependencies through the lockfile.
- Playwright Core: development-only browser testing dependency; installed Chrome is used for tests.

- [MediaPipe Tasks Vision 1.2.3](https://github.com/google-ai-edge/mediapipe), Apache-2.0: vendored JS and module WebAssembly runtime; license text in vendor/mediapipe/LICENSE.
- [EfficientDet-Lite0 float16](https://huggingface.co/litert-community/MediaPipe-ObjectDetector-EfficientDet-Lite0), Apache-2.0 per model card. Downloaded from Google model storage; SHA-256 `4b59100025bea1235a84c1038879a6cccc9f6c49f5e41144e91e74d99e780993`.
- Test fixture astronaut.png: NASA photograph of Eileen Collins, distributed by [scikit-image](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut), no known copyright restrictions/public domain.
- Test fixture chelsea.png: photograph by Stefan van der Walt, [scikit-image](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.chelsea), CC0.

- [MediaPipe BlazeFace short-range float16 model](https://huggingface.co/litert-community/MediaPipe-FaceDetector-BlazeFace-Short-Range), Apache-2.0 per its model card. Downloaded from Google model storage; SHA-256 `b4578f35940bf5a1a655214a1cce5cab13eba73c1297cd78e1a04c2380b0152f`.
