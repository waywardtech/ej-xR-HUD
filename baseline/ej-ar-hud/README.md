# ej AR HUD / First Light v0.1-dev
2026-11-24 — preliminary source, not device validated.

## Run
Serve the directory using a trusted HTTPS static host accessible from the iPhone 13. Do not use an ordinary HTTP LAN URL: camera permission requires a secure context. For desktop-only smoke testing, `python -m http.server 8000` and http://localhost:8000 work in supporting browsers. No external dependencies or network calls are included by the application. Do not expose the server publicly without review.

Start in handheld mode. Grant camera permission. Check rear camera selection and actual orientation; adjust scale, then try dual mode on an adult bench. The offset changes the two optical centres symmetrically. Calibration grid helps alignment. Red filter and scanlines are optional. STOP releases the stream; switching away stops it; controls can be reopened using the STOP button. A stale frame timeout is best effort, not a safety system.

## Limits
Single camera duplicated to both eyes. No stereoscopic depth. Canvas 2D initial implementation, not WebGL. No barrel-distortion correction yet. No object detection, name memory, voice, GPS or recording yet. FPS is received video frame cadence, not measured display or glass-to-glass latency. Natural mode removes visual filters. No saved frames. No actual iPhone testing. CSS/canvas filter behavior and frame callback support require verification in Safari. Adult bench test only; no walking; child use only after appropriate age/fit guidance and parental safety review.

## Evidence
Node syntax check: PASS. Browser/device acceptance tests: NOT RUN. Record browser, OS, camera settings, alignment, FPS, actual latency, failures and screenshots before advancing release status.
