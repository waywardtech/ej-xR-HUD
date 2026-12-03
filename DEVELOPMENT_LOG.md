# Development log

## 2026-11-24 â€” Historical baseline

Drive project journal reports a Canvas 2D prototype and a failed Chromium runtime test blocked by administrator policy; no runtime or physical validation was reported. The original ZIP is preserved as baseline.zip and extracted under baseline/.

## 2026-11-29 â€” Engineering candidate

Cloned waywardtech/ej-xR-HUD at f5c5910; only .gitattributes was tracked. Read the seven project documents and recovered the archived prototype from Drive. Implemented WebGL display, standalone simulation, controls, failure handling and documentation. First clone attempt failed due to sandbox network; authorized network retry succeeded. Initial local browser port 8765 returned HTTP 501 from another service; port 49183 served this build. Three Node unit tests pass after correcting a floating-point equality assertion. Chrome simulation and explicit STOP visually inspected; one observation showed approximately 8 FPS in this desktop environment, not a hardware benchmark. No camera, iPhone, lens, latency or participant test was performed. Boot, voice, browser fault-injection automation and later milestones remain open.

## 2026-11-29 continuation â€” RC2 candidate

Added a cancellable, restrained handheld boot sequence and opt-in browser speech only when a voice reports local service; if no local voice is available speech is skipped. STOP now hides the display and clears the HUD synchronously, before the next animation frame. Added an allowlisted private HTTPS server and an iPhone setup guide; no certificate or trust store was installed and no physical device was accessed. Automated Chromium tests use canvas-generated fake media and cover simulation/controls, permission denial, track end/mute, stale frame, late permission resolution, background, boot cancellation and WebGL context loss. Eight browser tests and three core tests passed on Windows using installed Chrome and Node 24.15.0. Two Python tests passed, including a verified TLS connection with a temporary test certificate, asset allowlist and public-bind rejection. Synthetic media does not validate actual iPhone camera behavior. Browser rendering and device performance remain unmeasured on iPhone.

## 2026-11-30 â€” Private simulation lab

User confirmed the private HTTPS testbed is useful and will handle iPhone setup separately. Added a simulation-only moving target, two-second center dwell, expiration/reset and magnified simulated inset. Six unit tests, nine Chromium integration tests and two Python server tests passed. Restarted the local HTTPS server to update its allowlist; certificate-verified requests for the page and new module returned 200. Windows desktop inspection was blocked by access denial; a headless Chromium screenshot was subsequently captured and inspected (evidence/2026-11-30-simulation-lab.png). No camera perception, iPhone validation or participant evidence was claimed.

## 2026-12-01 — simulation memory and optical profile

Added explicit local save, correction and deletion for one simulated-target label. Added explicit save/reset for the four optical controls with validation on restore and a conspicuous STOP status. Browser storage denial is reported. Six unit and fourteen Chromium tests passed; two HTTPS-server tests passed before the subsequent STOP-only UI change. Inspected a headless screenshot of the controls. The running private HTTPS server returned certificate-verified responses for updated assets. Real identification, markers, actual iPhone testing and optical acceptance remain open.

## 2026-12-01 — Sensorium prototype

Added opt-in relative image brightness from a clean 32×18 source sample, with estimated/simulated labels and reset/failure handling. Added optional manually selected, explicitly simulated fictional faults. Seven unit, eighteen Chromium and two HTTPS-server tests passed. A static synthetic camera initially tripped the stale-frame watchdog, causing one test failure; drawing fresh synthetic frames resolved the fixture problem. Inspected a headless simulation screenshot; its software-rendered FPS was low and is not hardware evidence. The running private server served updated assets over certificate-verified HTTPS. No iPhone, real-camera, illumination calibration or participant testing occurred. MediaPipe documentation was reviewed as a possible future local face-localization approach; no model or detector was installed or validated.

## 2026-12-01 — experimental project markers

Added vendored Apache-2.0 jsQR decoding in a single local worker, a sample marker, and opt-in camera-only project marker scanning. Restricted IDs, discarded other QR payloads, added timeout/stale handling and explicit-permission local label save/change/delete. A marker is copyable and does not prove identity. Seven unit and 22 browser tests passed in the full suite; targeted tests passed after consent-reset refinement and for malformed storage. Two HTTPS-server tests passed. Generated QR images through a synthetic camera, not a physical camera. Restarted private HTTPS and verified the new assets using the local CA. Inspected a headless synthetic screenshot. An attempt to move jsQR to devDependencies with offline npm failed because metadata was not cached; package files remain pinned and the app runs from the vendored copy. No iPhone, subject or real-camera validation was performed.

## 2026-12-01 — Mission Log video experiment

Added opt-in video-only composited capture, visible per-eye REC, a 30-second and 50 MiB cap, and explicit download/discard. Stopping the source ends recording. A manual requestFrame test produced an empty file; switched to timed capture and verified a later decoded frame contains synthetic scene pixels. Ten unit, 26 browser and two HTTPS-server tests passed; zero audio tracks were confirmed in Chromium synthetic capture. Inspected a synthetic recording indicator screenshot. Restarted private HTTPS and verified updated assets using the local CA. No physical camera, iPhone, person or real-world recording was tested.

## 2026-12-01 — image and audio meters

User clarified that volume charts mean both audio and visual analysis. Added whole-frame and centered-patch brightness/RGB levels and separate eight-bin brightness distributions with in-memory histories. Added opt-in overall microphone RMS and history, active indicator, and stop/permission/interruption handling. No sound localization or calibration claimed. Full suite: 12 unit, 30 browser, two server tests passed; after histogram/indicator refinement the affected seven browser tests and 12 unit tests passed. A concurrent software-rendered screenshot job was stopped due to resource contention; a later sequential synthetic screenshot was inspected. No physical camera, microphone or iPhone test occurred.

## 2026-12-01 — local object detection

Added opt-in MediaPipe 1.2.3 CPU worker and EfficientDet-Lite0 float16 model, single-flight reduced frames, expiry and conditional box projection. The initial non-module WebAssembly loader failed; the module-compatible loader resolved it. Two local screenshot attempts failed because Windows Python served the module with an unsuitable MIME type; a loopback server with explicit MIME mappings fixed it. The model recognized a person and a cat in separate public still-image fixtures; generated-camera integration and stale-after-STOP tests passed. Full regression: 12 unit, 34 browser and two server tests before the final label-layout change; afterward five detector and three server tests passed. The private HTTPS server was restarted and its local model/runtime assets verified. No physical camera, iPhone or user observation occurred. Tracking, face localization, real-scene accuracy, latency and resource use remain open.

## 2026-12-01 — session tracking and inset

Added temporary same-class box association, center dwell and current-camera inset with expiry and STOP clearing. Corrected a stale-detection defect: starting another inference no longer refreshes the timestamp of the prior result. Full regression passed 15 unit, 37 browser and three server tests. Captured a generated-camera screenshot using mocked detections; it is not a real-model tracking or physical-device result. Private HTTPS served the updated modules. No iPhone, moving-subject or participant validation was performed.

## 2026-12-01 — fictional sound analysis

User requested a fictional cinematic sound-analysis sequence: waveform, varied-speed replay and arbitrary filing. Added opt-in threshold-triggered local audio clips, waveform, forward/reverse playback, random fictional labels, local persistent file management and feedback suppression. No source attribution or actual voice/species/threat classification. Full regression passed 15 unit, 42 Chromium browser and three server tests using generated audio; a subsequent focused test verified disarming stops scheduled playback. One exact float assertion failed (0.7 represented as Float32); using a tolerance passed. Synthetic screenshot inspected. Private HTTPS restarted with the new module and TLS-verified. Physical microphone, speaker feedback, iPhone, real voices and participants were not tested.

## 2026-12-01 — face localization and recording investigation

Added opt-in local BlazeFace face localization, face-only boxes/count, no identity or embeddings, bounded worker lifecycle and stale-result handling. The actual model detected a face in the public NASA still and generated-camera integration passed. Focused tests covered opt-in, STOP, late results, expiry, unsupported browsers and mocked concurrent face/object workers. Full regression: 15 unit passed, 47/48 browser passed, three server passed. The existing recording composite check intermittently reported a black frame or empty video. One independently saved synthetic recording showed the expected frame under ffmpeg; a speculative recorder startup adjustment failed to eliminate a black first frame and was reverted. Recording remains an unresolved issue. The private server was restarted after the desktop restart and verified against the new local assets. No physical camera, iPhone or participants were tested.

## 2026-12-01 — local recording review

Added an in-page video preview which shares the temporary download URL and releases it on discard. Reworked browser verification to wait for composited frames and inspect playback. Full tests passed, but a concurrent stress run still yielded an empty recording in one of five repeats, so the underlying intermittent issue is not claimed fixed. Restarted the private HTTPS testbed and verified assets against its local CA.

## 2026-12-01 — recorder startup investigation

A concurrent stress failure showed MediaRecorder start, zero-byte data and stop events delivered together after the stop request, with composed frames drawn beforehand. The recorder now freezes the composite immediately on a stop request made before the start event, waits for startup, redraws the frozen image and finalizes after a brief delay; a five-second fallback prevents indefinite waiting. Added a recording timer and test-only event and canvas sampling diagnostics. One of two initial concurrent repeats still produced a black nonempty video after this change; a subsequent six instrumented concurrent repeats passed. The complete 48-test browser run, 17 unit tests and three server tests passed. The intermittent recording issue is not considered resolved; physical devices were not tested.

## 2026-12-01 — snapshots and single-frame recording investigation

Added opt-in PNG snapshots of the displayed scene and HUD, local review/download/discard, and cancellation if STOP occurs during encoding. Browser tests decoded a simulated snapshot and verified cancellation of a delayed callback. In an instrumented two-browser stress run, the recording canvas contained red pixels but the playback test reported none. The saved synthetic WebM was decoded independently with ffmpeg and contained one red HUD frame. Added that recording as tests/fixtures/short-single-frame.webm and fixed the playback check to inspect loaded data before waiting for playback. Under heavier load, other recordings were empty, with the start event arriving after the five-second bounded stop fallback. The fallback now reports a startup timeout rather than a generic empty result. Recording remains unreliable under load; no hardware was tested.

## 2026-12-01 — recording startup and duration controls

Changed the recorder to report STARTING until MediaRecorder onstart, start the displayed clock and chosen 10/20/30-second duration at that event, and discard immediately when stopped before startup. A ten-second watchdog reports a startup failure and releases resources. This supersedes the earlier frozen-image delayed-stop workaround. Added delayed-start/cancellation and clock tests, plus a browser check requiring at least two decoded frames; the one-frame fixture is confirmed not to meet that check. Two concurrent stress processes each produced two multi-frame clips, then both timed out waiting for startup. Empty or short capture and encoder behavior under load remain unresolved; no physical device was tested.

## 2026-12-01 — recording load controls

The recorder previously copied both canvases for every display frame even though the canvas stream requests 15 fps. It now caps compositing at that cadence, and the user can choose 640, 960 or 1280 pixels on the longest edge, preserving aspect ratio. With the test selecting 640, two simultaneous four-run sequences passed all eight browser recordings with at least two decoded frames. The earlier stressed runs used different sizes; no causal or physical-device claim is made. The private HTTPS server served the updated assets using its local CA.

## 2026-12-02 — sound review and recording load

Added local selection and display of a filed sound’s stored trigger waveform, with a separate label and empty/unavailable states. The browser test uses seeded synthetic data to switch between two waveforms and delete both without playback. Extended the recording browser test to select a size through RECORDING_TEST_SIZE, allowing mixed-size concurrent experiments. In one such experiment the 960-pixel run timed out at startup on its first attempt; three 1280-setting runs passed concurrently at a 1000-pixel viewport, so their actual output was 1000 pixels wide. The two sizes had different sample counts and are not a controlled comparison.

Three subsequent 960-pixel recordings passed while the full browser suite was running. The earlier startup timeout remains unresolved.

## 2026-12-02 — recorder recovery

Added a five-second stop-event watchdog that discards incomplete output, releases tracks and clears the busy state. Stale data, error and stop callbacks cannot modify a subsequent recorder. A visible Retry at 640 px button appears after a startup or finish timeout and only starts a new attempt on explicit action with a live source. Unit and browser tests cover missing stop events, stop exceptions, stale events, no automatic retry and retry after source restart. Concurrent synthetic checks: three 640-pixel recordings passed, one 960-pixel recording passed and the next timed out at startup; the 960 sequence stopped at the failure. Startup reliability under load remains open.

## 2026-12-02 — Cardboard and startup investigation

A trial that primed a composite before encoder start still timed out under concurrent two-eye load and was reverted. The implementation instead limits display updates during recorder startup, retains the last HUD between updates, returns to normal rendering after startup, and permits a cancellable 20-second startup window. Added an opt-in two-eye lower-render-resolution setting and portrait landscape cues for each eye. Synthetic checks cover render throttling, HUD clearing, two-eye snapshot content, rotation and resolution changes. Under concurrent synthetic Cardboard-mode load, five of six 640-pixel recordings passed; one timed out after 20 seconds while an additional snapshot browser ran. This does not establish a startup fix, causation, or physical-device performance. The HTTPS server was restarted and verified using its local CA. Headless Chrome with default trust rejected that CA, so browser automation ran against the local HTTP harness; no certificate bypass was used.

## 2026-12-02 — Cardboard setup and codec investigation

Added a button selecting dual mode, lower render load and 640-pixel recording without changing calibration or starting media; active/finishing recordings block applying it. When a browser reports a format supported but its MediaRecorder constructor rejects it, construction tries other supported types, then the browser default, and releases the stream if all fail. Unit and browser tests cover fallback and setup. Concurrent synthetic Cardboard-mode tests with VP8 and VP9 each completed 3/3; a third browser ran briefly during that comparison. Startup events in that small sample arrived roughly 2.5–7.6 seconds after recorder construction. No codec choice or reliability conclusion follows from these limited, non-controlled runs. A later concurrent default-codec run passed 6/6. Prior timeouts still stand and iPhone/Cardboard hardware are untested.

## 2026-12-02 — recording startup timing and fallback

Added an elapsed startup indicator in the panel and both eyes, preserving the existing cancellable timeout. Extended format fallback to handle synchronous MediaRecorder.start() exceptions as well as construction exceptions. Failed attempts are detached before retry; tests cover late callbacks and stream release when all attempts fail. Six concurrent synthetic Cardboard-mode recordings at 640 pixels passed; another browser test ran briefly alongside. This limited result does not resolve earlier asynchronous timeouts or validate a physical headset.

## 2026-12-02 — eye guide and startup experiment

Added an optional labelled circle at each eye reticle; it has no identity or depth function and is not a calibrated optical alignment. The browser test checks both labels and positions, default-off behavior and disabling. Tested a temporary additional startup resolution reduction in two-eye lower-load mode; in two simultaneous sequences, four recordings passed and two timed out, so the experiment was removed rather than claiming benefit. After removal, a mixed-size synthetic concurrent run passed three 640-pixel and three 960-pixel recordings. The recording test now includes composite-draw count and timing in timeout diagnostics. These small runs do not establish causality or a startup fix; physical hardware was not tested.

A synthetic desktop preview also exposed the stop button overlapping right-eye telemetry. Two-eye mode now places that button at the bottom center; an automated check confirms its placement and that it still stops the source. Physical-device placement remains unverified.

## 2026-12-02 — guide size and startup diagnostics

Added a 6–24 percent adjustable eye-guide radius in two-eye mode, with a shared setting applied to both eyes. Synthetic browser tests verify radii on both sides and the displayed setting. In two concurrent 960-pixel two-eye runs both recorders timed out after 20 seconds: first composite draw occurred roughly 8 ms and 351 ms after recorder construction, with 130 canvas draw calls in each attempt, while start events arrived only after cancellation. Draw calls do not prove frames reached the encoder, so this narrows but does not identify the bottleneck. An earlier trial of additional temporary resolution reduction failed under load and was reverted. No physical hardware was tested.

## 2026-12-02 — alternate-format retry

Two concurrent default-format 960-pixel Cardboard-mode attempts timed out despite prompt composite drawing; four later VP9 attempts passed. The runs were not controlled and do not establish a cause or a universally better format. The existing user-initiated timeout retry now requests 640 pixels and prefers VP9 only when reported supported; unsupported or synchronously rejected formats fall back through the usual list. No automatic restart was added. Unit tests cover supported and unsupported VP9; a mocked browser test verifies the retry chooses it and still requires a running source.

## 2026-12-02 — guide persistence and canvas probe

Added explicit save, restore and reset for eye-guide size alongside the existing optical settings; older profiles omit the field and use its default. Invalid guide sizes reject the profile with the existing all-or-nothing policy. Added scripts/recording_probe.mjs, which launches fresh headless Chromium instances, records a synthetic 960×576 canvas without camera or microphone, checks at least two decoded frames, and verifies track release. In a small concurrent comparison, three simple-canvas startups took about 3.1, 1.9 and 1.8 seconds, and three full two-eye HUD startups took about 3.5, 2.3 and 2.3 seconds; all produced multi-frame clips. The workloads and scheduling differ and this does not identify the cause of previous timeouts or validate a device.

A later standalone probe run took approximately 10.3 seconds to report recorder startup and still produced a multi-frame clip. The probe does not run the HUD renderer, so startup delay is not exclusive to that rendering path in this environment; the cause remains unverified.

## 2026-12-02 — pixel HUD redesign

Following the user’s report of opening an earlier build on iPhone via the private server, rearranged the live telemetry into a left stack per eye with explicit unavailable states. Added amplified block-style waveforms, half-resolution nearest-neighbor HUD compositing, and an overlay-blend contrast treatment for live and simulated insets. The clean source stays separate and STOP draws at display resolution. Synthetic desktop previews were inspected in single and dual modes; they are not physical-device or optical validation. The waveform is a visual exaggeration and sound classifications remain fictional.

Six concurrent synthetic two-eye recordings at 640 pixels completed with multiple decoded frames after the HUD redesign. This does not establish that the earlier startup timeout is fixed. Inspected a synthetic selected-target inset and stacked HUD in desktop previews; the current build was not tested on an iPhone or in a viewer.
