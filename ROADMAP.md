# Roadmap

- **0.1 First Light:** camera, optics, simulated demonstration and failure handling. Current candidate requires camera, Safari, optical, safety and performance validation; browser fault coverage is synthetic, and physical acceptance is incomplete. WebGL fallback is not implemented.
- **0.2 Life Forms:** after optical baseline passes, evaluate local person/cat/object detection and face localization, tracking, dwell and inset. No biometric identification. Models, licensing, iOS performance and privacy require evaluation.
- **0.3 Memory Banks:** consented markers, confirmation, correction and local deletion; optional voice only with clear provider disclosure and typed fallback.
- **0.4 Sensorium:** permissioned sensors, confidence and unavailable states; fictional faults explicitly simulated, never real threat classification.
- **0.5 Mission Logs:** opt-in recording and export, visible indicator, consent and review.

RC2 adds a cancellable setup boot and optional locally reported synthesized voice, as well as browser tests and an allowlisted private HTTPS server. These do not replace the outstanding iPhone, physical optics, interruption and latency checks. Later versions remain unimplemented pending a stable optical baseline.

## Simulation lab — 2026-11-30

A scripted simulated target exercises center dwell, expiry and an inset without a detection model. The simulation is not real-world detection, tracking or face localization. Optical and iPhone acceptance remain open before real-world perception is treated as reliable.

## 2026-12-01 — memory interaction prototype

A single simulated-target label can be stored, corrected and deleted locally; an optional optical profile can be saved and reset. No marker recognition, real subject identity, voice commands or real-world memory has been implemented.

## 2026-12-01 — Sensorium experiments

Added opt-in relative image brightness and manually selected fictional faults. GPS, orientation, calibrated range, real person/cat/object detection, face localization and actual threat classification are not implemented. The reading is not lux and changes with automatic exposure and image processing.

## 2026-12-01 — project marker prototype

Local QR scanning and user-confirmed marker-label mappings are implemented as an experimental, copyable marker association. No face matching or identity verification is implemented. Tests used generated frames; physical camera, latency, iPhone Safari and subject consent workflows still require adult review. Person/cat/object detection, tracking, speech commands and recording remain future work.

## 2026-12-01 — Mission Log experiment

Video-only composited recording is implemented behind explicit controls, with a visible indicator, bounded capture and manual download/discard. Physical camera and iPhone format, performance, interruption and privacy acceptance are still untested. Exportable diagnostic reports and demonstration footage are not implemented.

## 2026-12-01 — image and sound charts

Added whole-frame and center RGB/brightness histories and brightness distributions, plus an optional overall microphone RMS chart. These are uncalibrated and do not locate sound. Physical camera, microphone, iPhone, visual alignment and performance acceptance remain open.

## 2026-12-01 — object detection experiment

Opt-in local EfficientDet-Lite0 object detection has been integrated. Person and cat were detected in separate public photographic fixtures; a generated camera stream exercised the app path. Real camera, iPhone, optical, latency and varied-scene accuracy are untested. Real tracking, center dwell selection for detections, subject inset and separate face localization remain future work.

## 2026-12-01 — session tracking and inset

Basic geometry-based same-class session association, center dwell and a live inset have been added. They are not eye tracking or identity recognition, and can lose or switch subjects. Real-camera reliability, moving scenes, face localization, iPhone and hardware acceptance remain open.

## 2026-12-01 — fictional sound analysis

An opt-in threshold-triggered local sound archive and altered-speed/reverse replay are implemented. Labels are random fiction and no source, speech, meow, species, identity or threat classifier exists. Physical microphone, speaker feedback, codec and iPhone acceptance remain open.

## 2026-12-01 — face localization experiment

An opt-in local short-range face detector now estimates locations without identity matching. The NASA astronaut still and a generated camera stream passed tests; actual people, rear-camera conditions, multiple simultaneous real models, iPhone, optics, heat and latency remain untested. Video recording has an intermittent headless Chromium regression under investigation.

## 2026-12-01 — Mission Log review

Finished clips can now be reviewed in a local player before download or discard. Intermittent empty recordings remain unresolved under headless test load; target-device behavior is unverified.

## 2026-12-01 — recording time and startup handling

Mission Log now shows elapsed recording time and handles a stop requested before encoder startup by freezing the current composite and using bounded finalization. Black recordings remain possible in headless stress tests; physical camera and iPhone recording remain unverified.

## 2026-12-01 — Mission Snapshot

Added a local PNG capture and review workflow. Physical camera, iPhone performance and actual user consent workflow remain unverified. A single-frame stress recording demonstrated a playback-test defect, while empty or very short recordings remain open.

## 2026-12-01 — recording startup clarity

Added selectable recording limits and a distinct startup state. The clock begins after the browser reports startup, and stopping before then cancels rather than presenting a very short clip. Startup timeouts under load and physical-device behavior remain open.

## 2026-12-01 — recording load controls

The recorder offers 640, 960 and 1280 pixel maximum sizes and avoids compositing more than 15 times per second. The 640 setting passed eight synthetic concurrent checks; encoder startup, frame delivery and actual-device performance still need broader validation.

## 2026-12-02 — filed sound review

Filed sounds now expose their stored trigger waveform in the panel without playback. The waveform is not the full clip, and labels are fiction. Physical microphone and device acceptance remain unverified.

## 2026-12-02 — recording recovery

Recording finalization now has a bounded timeout and stale-event guards, and the panel offers a user-initiated 640-pixel retry after a timeout. These recovery controls do not establish reliable encoder startup or physical-device support.

## 2026-12-02 — Cardboard and recorder startup

Added a two-eye portrait warning and opt-in lower-resolution rendering. Startup reduces render cadence while the encoder initializes and has a cancellable 20-second timeout. A heavily loaded synthetic run still timed out; Cardboard fit, alignment, comfort, iPhone and physical performance remain open.

## 2026-12-02 — Cardboard setup

Added a one-click lower-load Cardboard setup and guarded it during active recordings. The setup does not validate the optics or start a source. A constructor-format fallback addresses a distinct failure mode; encoder startup timeouts and real-device acceptance remain open.

## 2026-12-02 — startup feedback

The recording startup wait is visible in the panel and both eyes. Synchronous start failures can try another supported format; asynchronous startup stalls and actual-device performance remain open.

## 2026-12-02 — eye alignment guide

Added an opt-in two-eye alignment aid; it is not an optical calibration. Temporary further resolution reduction during recording startup was tested and reverted because it did not prevent timeouts. Physical alignment and comfort remain open.

A synthetic desktop preview also exposed the stop button overlapping right-eye telemetry. Two-eye mode now places that button at the bottom center; an automated check confirms its placement and that it still stops the source. Physical-device placement remains unverified.

## 2026-12-02 — adjustable eye guide

The two-eye guide has an adjustable size. The guide remains a visual aid, not an optical calibration. Concurrent recorder startup failures were observed even while the app continued composing frames; hardware and the cause remain unverified.

## 2026-12-02 — alternate recording retry

The explicit 640-pixel retry prefers VP9 when the browser reports support, with the normal format order as fallback. Limited synthetic comparisons are not evidence of target-device reliability.

## 2026-12-02 — saved guide size and recorder probe

Eye-guide size can be saved with the optical sliders and restored on this browser. Added a synthetic recorder probe to aid investigation; it does not establish headset alignment, device performance or a startup fix.

## 2026-12-02 — pixel HUD

Stacked the simultaneous audio, light and color panels on the left of each view and added pixel-style graphics and a high-contrast inset. The user reported opening an earlier build on iPhone, but this layout, physical headset optics and performance remain unverified.
