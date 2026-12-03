# Testing and acceptance

## Automated results â€” 2026-11-29

Windows, Node 24.15.0: `npm test`: **3 passed, 0 failed** (watchdog boundary, fit math, rate arithmetic). `node --check app.js` and `node --check core.js`: passed. Initial unit test failed due to exact floating point equality; adjusted assertion tolerance and reran successfully. These tests do not simulate browser camera lifecycle or prove safety.

## Desktop manual observation

Chrome on Windows, localhost, simulated source: app loaded, simulation displayed, hiding controls worked, STOP / CONTROLS returned setup with STOP message. WebGL simulation rendered slowly (about 8 FPS shown in one observation); this is not a device benchmark. Screenshot was inspected interactively but not saved. Initial port 8765 reached an unrelated service and returned 501; rerun on 49183 reached the app. All other combinations remain untested.

## Adult physical acceptance â€” all NOT RUN

Record build commit, iPhone model, iOS, Safari version, headset model, lighting, settings and evidence. Adult seated; no walking. Child use only after parent review and manufacturer age/fit guidance.

- [ ] Trusted HTTPS, permission granted and denied; rear camera actually selected; no mirror reversal and correct landscape orientation.
- [ ] Camera aperture unobstructed; handheld natural colour; dual alignment, focus and grid, crop/scale and radial setting across both eyes without discomfort or clipping.
- [ ] Test stop/restart, permission revocation, camera interruption, background/foreground and stale frames. Verify stale content is replaced with conspicuous STOP; do not rely on the watchdog while the OS suspends the page.
- [ ] Check natural bypass and effects at settings intended for use, HUD readability, no rapid flashing, heat and comfort; stop for discomfort.
- [ ] Measure glass-to-glass latency externally with a changing stimulus and high-frame-rate camera, at least ten samples; record median, maximum, uncertainty, battery and temperature. FPS is not latency.
- [ ] Check Safari and home-screen mode separately, offline behavior, lighting changes and runtime errors. Record failures and evidence privately. Parent approves any use or publication.

A failure of a critical camera, optics or safety check blocks headset use. No hardware measurements or participant observations have been recorded.

## RC2 automated results â€” 2026-11-29

`npm run test:all`: three core tests and eight Chromium browser tests passed. Browser camera tests use generated canvas streams and injected faults; they are not physical camera, Safari or iPhone tests. `python -m unittest discover -s tests -p test_server.py -v`: two passed, including a certificate-verified TLS connection to loopback, allowlist checks and rejection of a public bind. Tested with Node 24.15.0, Python 3.11.9, installed Windows Chrome and Git for Windows OpenSSL. See IPHONE_TESTING.md for private HTTPS preparation.

## Simulation lab â€” 2026-11-30

Six Node unit tests passed, including dwell, reset and expiration; nine Chromium browser tests passed, including simulated selection, STOP reset and unavailability on a fake camera. Two HTTPS-server tests passed, including the new module allowlist. The running private server served the app and module with certificate verification (HTTP 200). Native desktop inspection was blocked by Windows desktop access; a headless Chromium screenshot of the simulated selected target was subsequently captured and inspected at evidence/2026-11-30-simulation-lab.png. The screenshot showed 6 FPS in software rendering, not an iPhone measurement. Desktop synthetic tests do not validate iPhone behavior.

## 2026-12-01 — memory and optical settings

Six unit tests and fourteen Chromium browser tests passed. New browser cases cover simulated label save/reload/correction/deletion, invalid input, denied storage, optical profile restore/reset and rejection of an out-of-range profile. The STOP alarm is asserted in the browser test. Two HTTPS-server tests passed before the STOP-only UI change; the running private HTTPS server returned verified 200 responses for the page and changed assets. A headless Chromium screenshot of the synthetic controls is in evidence/2026-12-01-memory-controls.png. No iPhone, live optical or human test was run.

## 2026-12-01 — Sensorium prototype

Seven Node unit tests, eighteen Chromium browser tests and two Python HTTPS-server tests passed. Tests exercise synthetic RGB values, simulated-source labelling, a generated red camera stream, display-filter independence, STOP reset, readback failure and fictional-fault opt-in. The initial fake-camera test failed after its static canvas stopped producing frames and the stale-frame watchdog correctly stopped the session; the fixture was updated to draw continuously and the full suite passed. Certificate-verified HTTPS returned the updated HTML and JS assets. A headless screenshot was inspected at evidence/2026-12-01-sensorium-simulated.png. Its low software-rendered FPS is not a device benchmark. No physical camera, lux calibration, iPhone or optical validation was performed.

## 2026-12-01 — marker prototype

Seven unit and twenty-two Chromium browser tests passed in the full suite, followed by targeted marker tests after consent-reset tightening and an additional corrupted-storage test; two HTTPS-server tests passed. Tests used actual jsQR decoding of generated QR images fed through synthetic canvas camera streams. They checked project-marker recognition, ordinary URL QR rejection, explicit consent, label save/reload/deletion, STOP, delayed worker responses and malformed storage. These are not physical-camera, iPhone, consent-by-a-person, optical or performance tests. An isolated headless screenshot of the generated camera stream is at evidence/2026-12-01-project-marker.png. The HTTPS server returned the page, worker, vendored decoder and sample marker with certificate verification.

## 2026-12-01 — composited recording

Ten unit tests, 26 Chromium browser tests and two HTTPS-server tests passed. Tests include duration/size limits, simulated recording, video decode and a red-pixel check of a later composited frame, zero audio tracks, explicit discard and blob revocation, unsupported-browser handling, and source STOP finalization. An initial manual-frame capture experiment produced an empty recording; timed canvas capture resolved it. The first decoded frame can be blank in the test environment, so the pixel assertion uses a later frame. The recording indicator was inspected in evidence/2026-12-01-recording-indicator.png. All media was synthetic; iPhone, physical camera, audio absence in target browsers, true frame rate, codecs and privacy acceptance remain untested. The local HTTPS server returned updated assets with certificate verification.

## 2026-12-01 — image and sound charts

A full run passed 12 unit, 30 Chromium browser and two HTTPS server tests. After the final histogram and indicator-layout refinement, 12 unit tests and seven affected browser tests passed again. Generated frames cover frame-versus-center differences, red source colors and filter independence; mocked microphone input covers opt-in, RMS, denial, stop and a late permission response. Inspected evidence/2026-12-01-image-audio-charts.png, using synthetic video and mocked audio. No physical microphone, camera, iPhone, directional sound, calibration or performance validation was performed. Concurrent software-rendered browser jobs were slow; a competing screenshot attempt was stopped, then a sequential screenshot succeeded.

## 2026-12-01 — local object detector

Full regression before the final label-layout refinement: 12 unit and 34 Chromium browser tests passed, plus two HTTPS server tests. After the refinement, five targeted detector tests and three server tests passed. The real locally loaded model detected a person in the NASA astronaut fixture and a cat in the CC0 Chelsea fixture; a generated canvas camera stream exercised opt-in, result handling and STOP. Unsupported bitmap handling and delayed results after STOP were tested. These are two still images, not an accuracy benchmark or real camera, hardware, animal, participant or iPhone validation. The private HTTPS server returned the model, module and WebAssembly with verified TLS and the intended MIME types. A headless generated-camera overlay was inspected in evidence/2026-12-01-object-detection-fixture.png. Earlier local preview attempts failed because Windows Python served .mjs with the wrong MIME type; the loopback dev server was corrected and the screenshot then succeeded. The screenshot says LIVE CAMERA because the application receives a generated camera stream; it is not a physical camera.

## 2026-12-01 — session tracking and inset

Full regression passed: 15 unit, 37 Chromium browser and three Python server tests. New cases exercise box association, changing categories, lost/expired tracks, center dwell, selection reset and expiry of an old detection while a new inference is stalled. The headless screenshot evidence/2026-12-01-dwell-inset-fixture.png uses a generated camera stream from the NASA astronaut fixture and mocked detection boxes; it is not a physical camera or a real-model tracking result. Separate earlier tests run the real detector on person and cat still images. HTTPS served updated modules with certificate verification. iPhone, moving people/pets, optics, latency and tracker reliability remain untested.

## 2026-12-01 — fictional sound analysis

Full regression passed: 15 unit, 42 Chromium browser and three Python server tests. New tests use a browser-generated oscillator, not a physical microphone: they exercise explicit arming, local IndexedDB filing, reload, playback and deletion, reversed sample ordering and playback rates (within floating-point tolerance), in-progress disarm, feedback retrigger suppression and unavailable storage. An exact floating-point assertion initially failed due to Float32 representation; it was corrected to use a tolerance. A subsequent focused test also verified that disarming stops scheduled playback. The screenshot evidence/2026-12-01-fictional-sound.png shows a simulated scene and synthetic tone; no person or real sound was recorded. Private HTTPS returned the new assets with verified TLS. Physical microphone, actual sound onset, speaker feedback, consent workflow, device storage behavior, iPhone codecs and timing remain untested.

## 2026-12-01 — face localization and recording regression

Face-specific tests passed on the actual local model and NASA astronaut fixture, generated-camera integration, STOP and delayed results, stale results, unsupported feature handling, and mocked simultaneous object/face workers. The full regression run had 15 unit tests pass, 47 of 48 browser tests pass, and three server tests pass; the recording composite test failed with a black decoded frame. A focused recording retry passed once and later failed with an empty recording. A separate generated simulation recording was downloaded and inspected with ffmpeg; its frame at 0.8 seconds contained the expected image (evidence/2026-12-01-recording-regression-frame.png). An attempted recorder startup change did not establish a reliable first frame and was reverted. The recording issue remains open. A generated-camera screenshot using the actual face model is evidence/2026-12-01-face-localization-fixture.png; LIVE CAMERA in the screenshot refers to the synthetic stream. No real people, physical camera, iPhone, varied-face accuracy or concurrent real-model performance were tested.

## 2026-12-01 — recording review and repeat runs

The recording browser check now waits for 15 composed frames and looks for scene pixels during playback rather than relying on a single seek. The new preview is checked for visibility, opacity, width and discard. The full run passed 15 unit and 48 browser tests, and three private-server tests passed. In a concurrent stress repeat, four recordings passed and one produced an empty recording; a further focused run passed. The revised check reduces timing sensitivity but does not resolve the empty recording issue. HTTPS assets were fetched using the local CA. No physical camera or iPhone was tested.

## 2026-12-01 — recording startup race and timer

A reproduced empty recording emitted its start event after the stop request, then a zero-byte data event. Unit coverage now checks that stop before start freezes subsequent scene input, finalizes and releases the track; it also checks elapsed time freezes on stop. The timer is exercised in the recording browser test. The full suite passed 48 browser, 17 unit and three server tests. Under concurrent load an initial repeat passed and another returned a nonempty black video; six later instrumented repeats passed. Diagnostics include browser recorder events and sampled composite pixels on failure. This does not establish that recording is reliable or establish physical-device behavior.

## 2026-12-01 — snapshot and short recording regression

The snapshot browser checks decode a simulated PNG and verify download/discard, source STOP and delayed-callback cancellation. The synthetic single-frame WebM fixture was captured from a stress run and independently decoded with ffmpeg; it contains a red HUD frame. The browser playback check now samples loaded data before playback can finish and includes that regression fixture. Concurrent stress also reproduced empty recordings whose start event arrived after the five-second fallback. A unit check covers explicit startup-timeout status and discard. Frame delivery, empty recordings and target-device behavior remain open.

Final regression for this change: 18 unit tests, 51 browser tests and three private-server tests passed. These results do not resolve the separate concurrent-load empty or very-short recording failures.

## 2026-12-01 — startup state and multiple frames

Unit and browser tests cover cancel during delayed startup, ignored late start, the startup watchdog, and elapsed time beginning only after startup. Recording browser coverage now requires two decoded frames and verifies a single-frame fixture fails that criterion, while checking the selected 10-second limit. In concurrent stress two processes each passed two recordings then timed out waiting for recording startup. A passing ordinary run does not establish reliable capture under load or on iPhone.

Final verification for this change: 19 unit tests passed, 52 browser tests passed in the ordinary run, and three server tests passed. Browser automation used synthetic sources and the local test harness; private HTTPS assets were separately checked with the local certificate authority.

## 2026-12-01 — recording load experiment

A unit test checks the 15 fps compositing cap; another checks the selected size and aspect ratio. The recording browser check selects 640 pixels, verifies the resulting track width and requires two decoded frames. Two simultaneous four-run sequences passed all eight synthetic checks. Prior stress runs used a different output size and failed on startup, so this small, non-controlled comparison does not establish the cause of the earlier failures or target-device reliability. The private HTTPS assets were checked separately using the local CA.

Final verification: 21 unit tests, 52 browser tests and three server tests passed. The separate eight-run concurrent check used synthetic scenes and the lower-load size.

## 2026-12-02 — filed waveform and recording sizes

The filed-sound browser test uses two locally seeded fictional waveform snapshots, verifies selection changes the canvas without starting audio, and checks deletion clears or updates the view. The recording test accepts RECORDING_TEST_SIZE (640, 960, or 1280); output is also bounded by viewport size. In a concurrent mixed-size run 960 timed out on its first recording and 1280 passed three at a 1000-pixel viewport. This is not sufficient to compare sizes or resolve startup reliability.

Three subsequent 960-pixel recordings passed while the full browser suite was running. The earlier startup timeout remains unresolved.

Final ordinary regression: 21 unit tests, 53 browser tests and three server tests passed. Browser checks used synthetic sources; HTTPS assets were separately verified with the local CA.

## 2026-12-02 — recording timeout recovery

A unit test simulates a missing stop event and verifies track release, discarded output and immunity to late callbacks after a new recording starts. A second checks stop exceptions. Browser tests simulate startup and stop timeouts, confirm no automatic retry or retry while the source is stopped, and verify the user can explicitly retry at 640 pixels. Concurrent synthetic testing passed 3/3 at 640 pixels and 1/2 at 960 pixels before the 960 sequence stopped on a startup timeout. These small runs do not establish the cause or validate hardware.

Final ordinary regression: 23 unit tests, 55 browser tests and three server tests passed. Automated browser tests used synthetic sources; updated HTTPS assets were separately verified against the local CA.

## 2026-12-02 — Cardboard and startup load

Synthetic browser coverage checks the lower-resolution setting only affects two-eye mode, a portrait warning is drawn in both eyes and cleared in landscape, the two-eye snapshot has content in each half, and startup rendering is limited without clearing the HUD on skipped frames. A primed-first-frame trial failed under concurrent load and was reverted. With a 20-second startup timeout and temporarily reduced startup rendering, five of six two-eye 640-pixel recordings passed; one timed out while another browser test was also running. These runs do not establish that the timeout is fixed or Cardboard optics, comfort or phone performance. The private HTTPS assets were verified with the local CA in Python; headless Chrome did not trust the CA by default, so automated browser checks used the local HTTP harness without bypassing certificate validation.

Final ordinary regression: 23 unit tests, 59 browser tests and three server tests passed. The concurrent startup timeout described above remains unresolved.

## 2026-12-02 — Cardboard setup and format fallback

Tests check the setup button selects dual mode, lower render load and 640-pixel recording while preserving calibration and not starting media, and refuses changes during an active recording. Unit and browser tests force the first supported MediaRecorder constructor to fail, verify fallback, and test stream release when all constructors fail. Synthetic concurrent Cardboard-mode checks passed three VP8 and three VP9 recordings; codec startup times varied and the runs included an additional browser briefly. A later default-codec concurrent run passed 6/6. The sample does not resolve earlier startup timeouts or establish physical headset performance. HTTPS assets were verified separately with the local CA; browser tests used the local HTTP harness.

Final ordinary regression: 25 unit tests, 62 browser tests and three server tests passed. Tests used synthetic media and did not validate a physical device.

## 2026-12-02 — startup timer and synchronous fallback

Unit tests exercise fallback after synchronous start failure, late callbacks from the failed attempt, and track release if every start fails. Browser tests verify the fallback and the startup timer drawn in both eyes. A concurrent synthetic Cardboard-mode run passed six 640-pixel recordings with multiple decoded frames; another browser ran briefly during the run. Previous asynchronous timeouts remain unexplained. Real Cardboard optics, camera, iPhone behavior and performance remain untested.

The first full browser run passed 63/64: the startup-cancellation check asserted the indicator before asynchronous stop cleanup completed. The check was changed to wait for the indicator to disappear; its focused rerun and the full 64-test browser rerun passed. The 27 unit and three server tests also passed. This does not resolve the previously observed asynchronous startup timeout.

## 2026-12-02 — eye guide and recording experiment

The two-eye browser test verifies the opt-in guide is drawn on both sides and ceases when disabled. A temporary extra Cardboard startup-resolution reduction produced four passing and two timed-out concurrent recordings and was reverted. A later mixed 640/960-pixel run passed six concurrent recordings. The timeout diagnostic now reports composite draw count and first-draw timing. These limited tests do not establish a fix or physical optical alignment.

A synthetic desktop preview also exposed the stop button overlapping right-eye telemetry. Two-eye mode now places that button at the bottom center; an automated check confirms its placement and that it still stops the source. Physical-device placement remains unverified.

Final regression: 27 unit tests, 65 browser tests and three server tests passed. The final browser suite was rerun after the stop-control placement change. The synthetic preview does not validate physical headset alignment.

## 2026-12-02 — guide size and recording diagnostics

Synthetic browser coverage verifies the eye-guide slider changes both rendered ring radii and its value display. Two concurrent 960-pixel Cardboard-mode attempts timed out despite first composite draws within roughly 8 ms and 351 ms of construction and 130 draw calls per attempt; start events arrived after timeout and cancellation. These measurements do not prove frames reached the encoder or identify the cause. iPhone and physical headset behavior remain untested.

## 2026-12-02 — alternate-format retry

After two 960-pixel default-format startup timeouts with ongoing canvas draws, four concurrent synthetic VP9 recordings passed. The small sequential comparison does not establish causation or target-device support. Tests verify explicit retry prefers VP9 only when supported, returns to the normal format order otherwise, and does not start without user action and a running source.

Final ordinary regression: 29 unit tests, 66 browser tests and three server tests passed. Synthetic results do not validate the app on an iPhone or physical Cardboard viewer.

## 2026-12-02 — guide persistence and recording probe

Browser checks cover saving, restoring and resetting guide size, accepting an older optical profile without it and rejecting an invalid stored size. The synthetic recorder probe uses fresh Chromium per run, no camera/microphone or saved media, checks at least two decoded frames, and reports startup and track cleanup. Three probe and three 960-pixel two-eye HUD recordings completed concurrently; startup was roughly 1.8–3.1 seconds for the probe and 2.3–3.5 seconds for the HUD. Different rendering workloads and timing make this a small diagnostic, not a controlled benchmark or a fix for previous timeouts.

Final ordinary regression: 29 unit, 68 browser and three server tests passed. A later standalone `npm run probe:recording` run took approximately 10.3 seconds to receive its start event, then produced two decoded frames and released its track. It did not render the HUD, but the observation alone does not identify the cause of the delay or establish target-device behavior.

## 2026-12-02 — pixel HUD redesign

Synthetic browser checks cover simultaneous left-side audio/light sections in both eyes, explicit off states, nearest-neighbor HUD compositing and high-contrast object inset drawing. Desktop synthetic previews were inspected in handheld and dual views. The user reported testing an earlier build on iPhone; the new layout, contrast treatment, sound behavior, headset optics and latency have not been validated there.

Final regression: 29 unit, 70 browser and three server tests passed. Two concurrent three-run sequences at 640 pixels in simulated two-eye mode passed all six recordings with multiple decoded frames. These limited runs do not establish that earlier startup timeouts are fixed. Synthetic previews of both the stacked HUD and selected simulated inset were inspected; no current-build iPhone or headset validation was performed.
