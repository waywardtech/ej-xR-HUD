# Changelog

## Unreleased

- Release recording resources if an inactive encoder reports an error without a stop event. Preserve a delayed final chunk on normal shutdown.
- Windows verification passed 33 Node tests, three server tests and 12 targeted Chrome tests. Physical iPhone capture and encoded duration under load remain unverified.

## 1.0.0-alpha.1

First testable MVP milestone following 0.1.0-rc.2. The maintainer has used the project in the field. This release updates version metadata only. Recording duration can vary under load. Verify capture on the intended device before relying on timing.

## 0.1 RC2 recording canvas update (2026-12-07)

- During startup and capture, the HUD renders at or below the selected capture size. The normal render resolution returns when capture stops.
- The stress probe now accepts the requested duration and render size. It uses ffprobe timestamps and the last frame’s duration when available, and reports the shortfall and whether the clip is within 250 ms of the request.
- For a 10-second limit at 640 px, eight concurrent Chromium recordings contained 4.78–4.95 s of decoded video with the 1280 px source canvas. Matching the render canvas to 640 px raised that to 8.86–8.97 s in an eight-way rerun. No clip in that loaded batch reached 10 s within tolerance. Two single-recorder runs produced 10.10 and 11.51 s, so the displayed timer still does not bound the encoded timeline precisely. A 750 ms finalization delay, MP4 preference, shorter chunk intervals and an 8 FPS capture cap were tested and left out. Physical iPhone results remain unverified.

## 0.1 RC2 recording follow-up (2026-12-07)

- The preview and simulation now draw only as often as capture needs, up to 10 FPS during startup and 15 FPS while recording. New profiles start at 640 px. Saved recording sizes and the 960 px and 1280 px choices are still available.
- The stress probe can decode clips independently with ffprobe and report their media timestamps. In 16 concurrent-load runs at 960 px, startup peaked at 2.97 s and decoded spans were 0.17–1.11 s for a requested 2.5 s. Pacing at 15 FPS gave 1.05–1.36 s spans. With 640 px and the same pacing, all 16 produced multiple frames, spans were 1.43–2.08 s and startup peaked at 1.67 s. Some clips are still short under this load. iPhone results remain unverified.

## 0.1 RC2 private testbed update (2026-12-07)

- Restored the First Light HUD. Basic settings opens first and offers display, color, sound and camera controls. Advanced retains the full panel, and preferences persist in a first-party cookie.
- A repeatedly detected, centered object can receive a permanent local tag. Supported browsers can use on-device speech. Safari and other browsers without it display a large class-and-color guess before saving it.
- Recording startup timeouts distinguish missing HUD submissions from a recorder that never signals startup after submissions. A recorder left inactive without firing an event now releases its track and can be retried.
- The Chromium stress probe now exercises the app recorder with synthetic WebGL and HUD canvases and up to eight concurrent recordings. Startup neared the 20-second limit in one loaded batch, and some clips yielded fewer than two decoded frames. Explicit frame requests performed poorly and were reverted. Heavy-load recording and physical iPhone behavior remain open.

## 0.1 RC1 candidate — 2026-11-29

Recovered v0.1-dev from Drive; retained unchanged. Added WebGL monoscopic single/dual display, radial adjustment, calibration grid, analogue effects, simulation, independently drawn HUD, source-labelled frame rates and camera lifecycle handling. Added desktop unit tests, documentation and adult acceptance checklist. Browser simulation and STOP inspected manually. Device acceptance not run. This is an engineering candidate, not an approved release.

## 0.1 RC2 candidate — 2026-11-29

Added cancellable boot and optional locally reported speech voice, immediate visual blanking on STOP, eight automated Chromium integration scenarios, and a private allowlisted HTTPS test server. Two server tests pass. iPhone trust provisioning and physical acceptance remain outstanding.

## Unreleased — simulation lab, 2026-11-30

Added scripted simulated target dwell and inset, expiry/reset tests, and private HTTPS module serving. Real camera perception remains unavailable.

## Unreleased — 2026-12-01

Added local simulated label management, explicit optical-profile save/reset and a stronger STOP status. No real subject identification.

## Unreleased — Sensorium experiment, 2026-12-01

Added opt-in estimated relative image brightness and manually selected fictional faults. Both have explicit source/simulation labels. No real threat classification or lux measurement.

## Unreleased — project marker experiment, 2026-12-01

Added opt-in local QR worker, a sample project marker, explicit-consent local marker labels and deletion. Marker association is not verified identity.

## Unreleased — video recording experiment, 2026-12-01

Added opt-in bounded video-only HUD capture, recording indicators and explicit download/discard. Physical-device compatibility and privacy acceptance remain unverified.

## Unreleased — image and audio charts, 2026-12-01

Added frame and center RGB, brightness histories and distributions, plus an explicitly enabled overall microphone RMS chart. All values are uncalibrated and the microphone does not provide direction.

## Unreleased — object detection experiment, 2026-12-01

Added opt-in local person/cat/general object detection, conditional boxes, worker lifecycle and fixture tests. Not validated on iPhone or real camera; it is not identity recognition or a safety system.

## Unreleased — session tracking, 2026-12-01

Added experimental center dwell and a live inset driven by temporary same-class geometric association; fixed stale result timing. Not identity recognition or hardware-validated tracking.

## Unreleased — fictional sound analysis, 2026-12-01

Added opt-in short local sound capture, waveform, altered-speed forward/reverse playback, randomly assigned fictional labels and local file deletion. No actual sound classification or localization.

## Unreleased — local face localization, 2026-12-01

Added opt-in local face locations with bounded worker and STOP handling; no identity recognition. Face detection is fixture-tested, not hardware-validated. An intermittent existing video-recording regression remains open.

## Unreleased — recording review

Added local in-page playback for recorded video and improved the timing and decoding checks in the browser test. An empty recording was still observed under concurrent test load; recording reliability remains under investigation.

## Unreleased — recording timer and startup race

Added elapsed recording time in the Mission Log and HUD. A stop requested before the recorder start event now freezes capture while startup completes, with a bounded fallback. A black recording still occurred in a concurrent stress run; reliability remains under investigation.

## Unreleased — local snapshots and recorder diagnostics

Added local HUD snapshot preview, download and discard with pending capture cancellation. Improved startup-timeout reporting. A synthetic one-frame recording showed that one black-pixel test failure was caused by sampling after playback ended; empty or extremely short clips remain unresolved.

## Unreleased — recording startup and limits

Recording now shows startup separately, begins its clock after encoder startup, cancels an early stop, and offers 10-, 20- and 30-second limits. Tests check for multiple decoded frames; startup can still time out under concurrent load.

## Unreleased — lower-load recording

Added selectable 640, 960 and 1280 pixel recording size limits and limited recorder compositing to at most 15 frames per second. Eight concurrent synthetic recording checks passed at 640 pixels; reliability on target devices remains unverified.

## Unreleased — filed sound waveform

Selecting a filed fictional sound shows its stored trigger waveform without playing the clip. The graphic is a short trigger snapshot, and the label remains randomly assigned.

## Unreleased — recording recovery

Added bounded cleanup if the recorder never delivers its stop event, guards against late callbacks affecting a subsequent recording, and an explicit retry at 640 pixels after startup or finish timeout. Encoder startup under load remains unresolved.

## Unreleased — Cardboard controls and startup load

Added a portrait-to-landscape cue in both eyes and an optional lower-resolution two-eye rendering setting. Recording startup temporarily reduces render work and waits up to 20 seconds. A concurrent synthetic run still timed out, so encoder startup is not considered fixed; hardware and optics remain unvalidated.

## Unreleased — Cardboard setup and format fallback

Added an explicit Cardboard setup button that selects two-eye mode and lower-load settings without starting a source or changing optical calibration. Recorder construction now tries other supported formats when a browser rejects the first. Asynchronous startup timeouts remain open.

## Unreleased — recording startup feedback

Added an elapsed startup timer to the recording controls and both Cardboard eyes. A synchronous encoder start failure now tries the next supported format, with bounded cleanup and stale-event guards. Asynchronous startup timeouts under load remain unresolved.

## Unreleased — Cardboard alignment guide

Added an optional per-eye labelled alignment guide. Investigated temporary startup resolution reduction but reverted it after concurrent synthetic tests still timed out; encoder startup remains unresolved.

A synthetic desktop preview also exposed the stop button overlapping right-eye telemetry. Two-eye mode now places that button at the bottom center; an automated check confirms its placement and that it still stops the source. Physical-device placement remains unverified.

## Unreleased — adjustable eye guide

Added an eye-guide size control for both Cardboard views. Recording stress diagnostics now record when the first composite was drawn; two synthetic startup attempts timed out despite continued composite drawing.

## Unreleased — alternate recording retry

Manual timeout retry now tries VP9 first when supported, then the usual choices. This does not guarantee startup or initiate a recording without the user’s action.

## Unreleased — saved guide size and recorder probe

The explicit optical-settings save now includes eye-guide size, with backward compatibility for earlier profiles. Added a standalone synthetic recorder probe for startup, output size, decoded frames and cleanup; asynchronous startup timeouts remain unresolved.

## Unreleased — pixel HUD and sound display

Rearranged live measurements into a left-hand stack in each eye, added visually amplified block waveforms and pixel-style HUD rendering, and enhanced inset contrast. The clean source remains separate, measurements stay opt-in, and sound labels remain fictional.
