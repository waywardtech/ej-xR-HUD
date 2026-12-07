# ej AR HUD — First Light

[![CI](https://github.com/waywardtech/ej-xR-HUD/actions/workflows/ci.yml/badge.svg)](https://github.com/waywardtech/ej-xR-HUD/actions/workflows/ci.yml)

**A zero-dependency WebGL sci-fi HUD and simulated sensorium experiment**, born from an idea to turn an ordinary smartphone and cardboard viewer into a Terminator-style heads-up display. Built with a clean separation between raw camera/sensor inputs, scripted simulation lab, and strict browser-local privacy boundaries.

> **Experimental v0.1 RC2 candidate — Not accepted for headset use.**
> iPhone, camera, optics, latency, and safety checks are outstanding. This is not a navigation or obstacle-avoidance system. Adult validation first; any child use must follow the viewer manufacturer’s age and fit guidance, seated and directly supervised. Stop for discomfort. Do not walk while wearing it.

<table>
  <tr>
    <td align="center"><img src="evidence/2026-11-30-simulation-lab.png" width="360" alt="Simulation lab view showing split-eye WebGL HUD"><br><sub><b>Simulation Lab</b></sub></td>
    <td align="center"><img src="evidence/2026-12-01-sensorium-simulated.png" width="360" alt="Simulated sensorium HUD with telemetry overlays"><br><sub><b>Simulated Sensorium</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="evidence/2026-12-01-project-marker.png" width="360" alt="Project QR marker detection in simulated view"><br><sub><b>Project QR Markers (EJHUD:)</b></sub></td>
    <td align="center"><img src="evidence/2026-12-01-image-audio-charts.png" width="360" alt="Image brightness histogram and uncalibrated audio RMS meter"><br><sub><b>Image &amp; Audio Charts</b></sub></td>
  </tr>
</table>

*(All screenshots above are generated from the built-in simulated scene; no live camera imagery or participants are shown.)*

## Run locally

No packages are required for the application. With Python 3 installed, run `python scripts/dev_server.py` in this directory and open http://127.0.0.1:49183/ in a desktop browser. Opening the app requests camera and then microphone permission, starts in handheld single-camera mode, enables the analysis modules and hides the controls. Sound analysis can automatically file and replay short local clips; see the privacy notes below. STOP / CONTROLS stops both sources and opens setup. If audio cannot start automatically, open controls and tap Enable microphone meter, then Arm sound analysis. For manual setup or an offline simulation, open `/?setup=1`.

For the iPhone, use a private, trusted HTTPS server reachable on the local network. Ordinary LAN HTTP is not a secure camera context; localhost on the PC does not refer to the phone. The repository includes a private HTTPS test server; certificate trust setup is described in [IPHONE_TESTING.md](IPHONE_TESTING.md). Do not bypass browser certificate warnings. Open in Safari, start in handheld mode, grant camera access, and perform the adult checks in [TESTING.md](TESTING.md) before considering a viewer. Rear-facing is a preference, not a guarantee: verify the actual camera and orientation.

## Controls and boundaries

Basic settings opens first when controls are shown. Switch between Single and Dual, choose Red, Green, Blue or Full Color, and turn Sound on or off. These settings apply live. Changing a Basic setting starts the camera if it is stopped. Restart asks before interrupting a session, and settings are restored from a first-party cookie. Advanced contains the full setup panel.

Center a repeatedly detected, untagged object to trigger Identify. The HUD flashes a warning, then listens for a short spoken label on browsers that support local recognition. The first final transcript is saved as heard. If on-device speech is unavailable or the microphone is off, the HUD displays a large guess based on the detected class and color, then saves it. Tags have no edit control. People are excluded. Tags match the detector class and approximate center color, so similar objects can share a tag and lighting changes can affect the match.

The Set up Cardboard button selects two-eye mode, lower render load and a 640-pixel recording size without starting a source or changing optical calibration. It is unavailable during an active or finishing recording. In Cardboard two-eye mode, a portrait display shows a rotate-to-landscape cue in each eye. The optional Cardboard lower render load setting caps render resolution to the viewport pixel dimensions in two-eye mode; this can reduce detail in the display, snapshots and recordings, and has not been measured on a phone. The optional Cardboard eye alignment guide draws a labelled circle in each eye, with an adjustable size; it is an aid for checking alignment, not an optical calibration. In two-eye mode the stop/controls button sits at the bottom center to avoid the upper telemetry. Two eyes receive the same monoscopic image. Scale controls fit versus crop; eye centres adjust symmetrically, vertical centre shifts both. Lens correction is an uncalibrated radial coefficient; grid and controls are aids, not a validated optical prescription. Natural colour bypasses red, noise, scanlines and bleed; resolution and optical settings remain active. Source, frame rates and unavailable sensors are labelled. Camera cadence is measured with video frame callbacks where supported, otherwise estimated from video time; render cadence is counted, not a latency measurement. Simulation cadence is simulated. A 750 ms stale-frame watchdog is best effort and runs only while the page can execute; operating system suspension can delay it. Camera interruption, backgrounding or graphics failure stops the session. Restart requires an explicit action.

WebGL is required; unsupported devices show STOP. A clean video element remains separate from the degraded display. Optional project-marker scanning and relative image brightness are available; experimental object and face localization are available; biometric identity and external inference services are not implemented. An experimental video-only recording function is opt-in. This candidate is not a validated release. See ROADMAP.md and TESTING.md.

## Development

Node 20+ runs `npm test`. Python serves the static files. No npm install or build step is necessary. The original Drive development archive is retained at `baseline.zip`, with extracted source under `baseline/`. See [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) for provenance and test history. The source repository initially contained only `.gitattributes`.

The optional `npm run probe:recording` runs the app’s recorder on synthetic WebGL and HUD canvases in Chromium. Set `PROBE_RUNS` from 1 to 20 and `PROBE_CONCURRENCY` from 1 to 8. Set `PROBE_SIZE` to 640, 960 or 1280 and `PROBE_RENDER_FPS` to 15, 30 or 60 to compare workloads. Each run reports startup time, submitted frames, output size and whether at least two frames decoded. For independent frame counting and timestamps, set `PROBE_FFPROBE` to the ffprobe executable. It reads clips through stdin and reports decoded duration and shortfall against the requested duration. The duration check allows a 250 ms shortfall for frame timing. Set `PROBE_DURATION_MS` to match the desired limit (for example, `10000`) and `PROBE_RENDER_SIZE` to match the render canvas size. The probe uses a local loopback server and saves no clips. Results do not validate a phone or headset.

## Browser and private iPhone testing

Install Node dependencies with `npm ci`, then run `npm run test:all`. The browser suite uses the installed Google Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`; set `CHROME_PATH` to another Chromium executable when necessary. Python server tests: `python -m unittest discover -s tests -p test_server.py -v` (the TLS test uses Git for Windows OpenSSL and skips if absent). See [IPHONE_TESTING.md](IPHONE_TESTING.md) for the private HTTPS workflow and certificate trust implications. The optional boot button runs in setup; speech is enabled by default and only uses a voice reported as local by the browser. Browser-provided voice availability varies.

## Simulation lab

The simulated camera includes an explicitly simulated moving target. Holding it near the center for two seconds selects it and opens a magnified simulated inset; moving out of the center clears it. This is scripted geometry, not object detection or tracking of camera imagery. The scripted target remains simulation-only; optional real-camera object detection is separate. Refresh the private HTTPS page to load changes.

## Local simulated memory and optical profile

Use the simulated target memory controls to save, change or delete a label for the scripted target. After selection the label appears on the simulated inset; it is never assigned to a real person or live-camera object. Use Save optical settings to keep the four optical sliders and eye-guide size on this browser and origin; Reset removes that profile and restores defaults. Older saved profiles restore with the default guide size. Saved settings are not validated for any headset. Test alignment and comfort afresh. Browser data clearing can remove saved values.

## Relative light and fictional faults

Relative light is enabled by default. With a source running, the app samples a 32×18 copy of the clean source at most once per second and displays a 0–100 weighted RGB brightness estimate. Camera exposure, color processing and scene content affect the result; it is not lux or a calibrated light meter. Simulation is explicitly labelled SIM; a camera reading is labelled EST. It clears when the session stops, and a readback failure disables the feature. When recording is active, the displayed value is part of the video. Fictional fault choices are manually selected, clearly labelled SIMULATED FAULT, and do not assess people or danger.

## Experimental project markers

With project QR marker scanning enabled by default and a live camera, and aim at the [sample project marker](marker-demo.png) on another screen or printed on paper. Only QR text matching `EJHUD:` followed by 1–24 uppercase ASCII letters, digits, underscores or hyphens is accepted; arbitrary QR text is discarded and URLs are never opened. Camera frames are sampled locally and decoded in a worker. Scanning runs only with a live camera and stops on STOP.

To name an observed marker, type a label, confirm permission and select Save / Update. Change a label the same way; use Saved markers and Delete selected label to remove one, even when the camera is off. Mappings remain in local storage for this browser and origin until removed or browser data is cleared. A QR marker can be copied, so a label is only a user-assigned association, never proof of identity. Do not associate a person without their consent. The sample is intentionally public and shared; make separate markers with non-personal IDs for experiments. See [THIRD_PARTY.md](THIRD_PARTY.md) and [TESTING.md](TESTING.md).

## Mission Snapshot

With a source running, choose Capture image to make a PNG of the displayed scene and HUD. Review it in the app, then download or discard it. The image is held in page memory and is not uploaded; stopping the source cancels an image still being prepared. A completed image stays available until discarded or the page closes. Camera subjects and displayed labels may appear: obtain permission and review before sharing. The user reports opening an earlier build on iPhone; this snapshot feature and the current layout have not been independently tested on that device.

## Mission Log video experiment

Start a camera or simulation source, then choose Start recording. A recording indicator and elapsed timer appear in the interface and in each recorded eye. Stop recording to prepare a video, review it in the built-in player, then explicitly download or discard it. Stopping the source or backgrounding the page also ends capture; a finished video stays only in page memory until downloaded, discarded or the page is closed. A pending video must be discarded before starting another. Choose a 10-, 20- or 30-second limit and a maximum recording size of 640 (default), 960 or 1280 pixels on the longer edge. Smaller sizes reduce recording work at the expense of detail. Capture is also limited to 50 MiB, uses only the composited display and has no audio track. Oversized or failed recordings are discarded. If a reported-supported recording format fails during recorder construction or its synchronous start call, the app tries the next supported format and finally the browser default. This does not resolve asynchronous encoder timeouts. Format and availability depend on browser capabilities; no iPhone validation has been performed. Video may include camera subjects, marker labels and displayed telemetry: obtain consent and review it before sharing. No video is uploaded by the app.

## First Light HUD

The original First Light-style full-resolution HUD shows the enabled telemetry around the view, with the waveform and charts available when their sources are active. A selected object uses a natural-color close-up. The clean camera source remains separate and STOP remains a distinct safety display.

## Image and microphone charts

Enable Light & color charts to view average RGB and relative brightness for the whole frame and a centered patch approximately one quarter of its width and height. The display includes 30 recent brightness samples and eight-bin brightness distributions: pink bars represent the frame and white bars represent the center. Readings come from the clean, downsampled image, not a calibrated light or color instrument; exposure and white balance affect them.

The microphone meter starts after camera access and requests microphone permission. It shows a short history of overall, uncalibrated RMS signal level; a single microphone cannot locate sound at the center of the view. The meter by itself does not record or transmit audio. The separately armed fictional sound analysis can record and store short clips locally. STOP, backgrounding, track loss or Stop microphone releases the microphone. Video-only recordings may visually include displayed meter values.

## Experimental local object detection

With a live camera, **Local object detection** is enabled by default. A locally hosted MediaPipe runtime and EfficientDet-Lite0 model analyze reduced clean frames in a worker. Estimated class labels and confidence scores may be wrong; they are not identification, threat assessment, navigation or obstacle avoidance. Boxes are drawn only when lens correction is zero; at other settings, labels appear without boxes. Results are discarded when stale, and STOP releases the worker. The simulator does not pretend to run detection. No images are sent to a remote inference service.

The model supports common COCO classes, including person and cat, but tests so far used only a few still-image fixtures through a generated camera stream. Real-camera accuracy, session tracking reliability, face localization, optical alignment, resource use and iPhone Safari compatibility are not established. The locally vendored model and runtime add about 22 MB to the project. See THIRD_PARTY.md and TESTING.md.

## Experimental center selection

When object detection is active, keep the center reticle inside a detected box for about two seconds to select it and show a magnified crop of the current clean video. This is center-of-view dwell, not eye tracking. Selection requires repeated recent detections; it clears if the subject leaves the center, changes, becomes stale or the source stops. Tracks associate nearby boxes of the same class for the current session only and may switch, merge or be lost. They do not identify a person. A moving object can change position between inference and display. The inset may show people or private details, including in an explicitly initiated recording.

## Fictional sound analysis

Sound analysis starts automatically after microphone access on the normal launch. In manual setup, start a source, enable the microphone meter and then **Arm sound analysis**. A sound above the adjustable threshold starts a roughly 1.8-second clip; the capture begins after the trigger, so brief sounds and their beginnings may be missed. The HUD and setup panel show a waveform; during replay it represents the brief waveform at the trigger, not a transcription or full audio analysis. A randomly chosen label is explicitly fictional: it does not detect speech, species, identity, intent, threat or which subject made the sound.

Selecting a filed sound shows its stored trigger waveform without replaying it. This is a brief snapshot at detection, not the complete recording. The clip is filed in this browser’s IndexedDB, then replayed through the speakers at 0.7× forward, 1× reversed and 1.4× forward. Lower system volume before arming. Browser autoplay, codecs and device support vary. Triggers are suppressed during playback and briefly afterward to reduce feedback; this is not a guarantee against acoustic feedback. Up to 10 clips of at most 2 MiB each persist locally until individually deleted, Delete all is confirmed, or site data is cleared. Disarming during capture discards the unfinished clip. Ask people for permission before recording them; sounds may contain private speech. The app does not upload audio.

## Experimental face localization

On normal launch, **Local face localization (no identity)** is enabled with the live camera. The short-range BlazeFace model processes reduced clean frames locally in a separate worker and displays estimated face boxes. It does not identify people or create face embeddings. Results can be wrong or stale and are cleared on STOP; the app discards results older than three seconds. With nonzero lens correction, it shows a count without projecting boxes. The face and object workers can run together, but combined real-model performance, battery and heat have not been measured. This model is a short-range detector; a public still-photo fixture is not evidence of live-camera or iPhone accuracy.

The video recorder has an open intermittent regression in headless Chromium: a heavily loaded repeat produced an empty recording, and another produced a black recording. The app shows elapsed startup time in the controls and in each eye until the browser reports encoder startup; the recording clock and selected time limit begin at that point. Stopping during startup cancels the attempt. If startup does not complete within twenty seconds, it is discarded with a timeout message; Stop recording cancels the attempt sooner. If finalization fails to complete within five seconds, the app releases the recording track and discards the attempt. After either timeout, Retry at 640 px offers a manual lower-size attempt and prefers VP9 if the browser reports support, falling back to the usual choices when unavailable or synchronously rejected. It does not start automatically and needs a running source. The alternate format may still time out. In one stress failure a supposedly black video was independently decoded and contained the expected image, but only one frame; other runs produced empty clips. The recorder limits compositing to at most 15 frames per second and paces the entire display at up to 10 frames per second during startup and 15 during recording, then restores the normal display cadence. New camera detector work pauses only during startup. While capture is active, the preview renders at no more than the recording size, then returns to its normal resolution. Snapshots taken during capture use that smaller render. Eight concurrent synthetic checks passed using the 640-pixel setting, but startup and frame delivery under other loads and devices remain unresolved. Review each resulting video before relying on it.

## Documentation index

- [ARCHITECTURE.md](ARCHITECTURE.md) · [REQUIREMENTS.md](REQUIREMENTS.md) · [ROADMAP.md](ROADMAP.md)
- [TESTING.md](TESTING.md) · [IPHONE_TESTING.md](IPHONE_TESTING.md) · [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md)
- [PRIVACY.md](PRIVACY.md) · [SECURITY.md](SECURITY.md) · [THIRD_PARTY.md](THIRD_PARTY.md)

## License

[MIT License](LICENSE) © 2026 Daniel Teixeira-Gomes. Third-party QR decoding uses `jsQR` (Apache-2.0; see [vendor/jsqr/LICENSE](vendor/jsqr/LICENSE) and [THIRD_PARTY.md](THIRD_PARTY.md)).
