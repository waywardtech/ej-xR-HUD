# Architecture

A single getUserMedia video element is the clean camera source. A simulated canvas provides a clearly identified test source. WebGL uploads that source each render, applies fit, radial remapping and optional display-only colour/noise/scanlines/bleed; two viewports share one source. A separate 2D canvas draws sharp HUD and calibration lines. There is no inference or storage pipeline. Video frame callbacks count camera cadence; currentTime changes provide a labelled estimate where callbacks are unavailable. Render frames are counted separately. STOP releases tracks and invalidates asynchronous start callbacks through a generation token. Ended/muted tracks, page hiding, stale frames, WebGL loss and render exceptions lead to STOP. Rendering and watchdog execution are subject to browser scheduling and cannot guarantee immediate failure detection under suspension.

Lens settings are experimental and do not correct the full optical pipeline or validate a specific headset. WebGL has no fallback; native iOS has not been evaluated on measured evidence. No external packages or network calls are used by the app.

The private Python HTTPS server serves an explicit asset allowlist and rejects public and wildcard bind addresses. It does not authenticate local clients. Boot is a cancellable setup-only state; optional speech chooses only voices reported as local by the browser.
