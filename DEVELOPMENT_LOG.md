# Development log

## 2026-11-24 — Historical baseline

Drive project journal reports a Canvas 2D prototype and a failed Chromium runtime test blocked by administrator policy; no runtime or physical validation was reported. The original ZIP is preserved as baseline.zip and extracted under baseline/.

## 2026-11-29 — Engineering candidate

Cloned waywardtech/ej-xR-HUD at f5c5910; only .gitattributes was tracked. Read the seven project documents and recovered the archived prototype from Drive. Implemented WebGL display, standalone simulation, controls, failure handling and documentation. First clone attempt failed due to sandbox network; authorized network retry succeeded. Initial local browser port 8765 returned HTTP 501 from another service; port 49183 served this build. Three Node unit tests pass after correcting a floating-point equality assertion. Chrome simulation and explicit STOP visually inspected; one observation showed approximately 8 FPS in this desktop environment, not a hardware benchmark. No camera, iPhone, lens, latency or participant test was performed. Boot, voice, browser fault-injection automation and later milestones remain open.

## 2026-11-29 continuation — RC2 candidate

Added a cancellable, restrained handheld boot sequence and opt-in browser speech only when a voice reports local service; if no local voice is available speech is skipped. STOP now hides the display and clears the HUD synchronously, before the next animation frame. Added an allowlisted private HTTPS server and an iPhone setup guide; no certificate or trust store was installed and no physical device was accessed. Automated Chromium tests use canvas-generated fake media and cover simulation/controls, permission denial, track end/mute, stale frame, late permission resolution, background, boot cancellation and WebGL context loss. Eight browser tests and three core tests passed on Windows using installed Chrome and Node 24.15.0. Two Python tests passed, including a verified TLS connection with a temporary test certificate, asset allowlist and public-bind rejection. Synthetic media does not validate actual iPhone camera behavior. Browser rendering and device performance remain unmeasured on iPhone.
