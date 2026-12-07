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

No packages are required for the application. With Python 3 installed, run `python -m http.server 49183 --bind 127.0.0.1` in this directory and open http://127.0.0.1:49183/ in a desktop browser. Choose **Simulated camera** for an offline demonstration. Choose a display mode and hide controls. STOP / CONTROLS stops the source and returns to setup. Camera permission is requested only after Start camera.

For the iPhone, use a private, trusted HTTPS server reachable on the local network. Ordinary LAN HTTP is not a secure camera context; localhost on the PC does not refer to the phone. The repository includes a private HTTPS test server; certificate trust setup is described in [IPHONE_TESTING.md](IPHONE_TESTING.md). Do not bypass browser certificate warnings. Open in Safari, start in handheld mode, grant camera access, and perform the adult checks in [TESTING.md](TESTING.md) before considering a viewer. Rear-facing is a preference, not a guarantee: verify the actual camera and orientation.

## Controls and boundaries

Two eyes receive the same monoscopic image. Scale controls fit versus crop; eye centres adjust symmetrically, vertical centre shifts both. Lens correction is an uncalibrated radial coefficient; grid and controls are aids, not a validated optical prescription. Natural colour bypasses red, noise, scanlines and bleed; resolution and optical settings remain active. Source, frame rates and unavailable sensors are labelled. Camera cadence is measured with video frame callbacks where supported, otherwise estimated from video time; render cadence is counted, not a latency measurement. Simulation cadence is simulated. A 750 ms stale-frame watchdog is best effort and runs only while the page can execute; operating system suspension can delay it. Camera interruption, backgrounding or graphics failure stops the session. Restart requires an explicit action.

WebGL is required; unsupported devices show STOP. A clean video element remains separate from the degraded display. Optional project-marker scanning and relative image brightness are available; there is no object or face detection, biometric identity or external network service. An experimental video-only recording function is opt-in. This candidate is not a validated release. See [ROADMAP.md](ROADMAP.md) and [TESTING.md](TESTING.md).

## Development

Node 20+ runs `npm test`. Python serves the static files. No npm install or build step is necessary. The original Drive development archive is retained at `baseline.zip`, with extracted source under `baseline/`. See [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) for provenance and test history. The source repository initially contained only `.gitattributes`.

## Browser and private iPhone testing

Install Node dependencies with `npm ci`, then run `npm run test:all`. The browser suite uses the installed Google Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`; set `CHROME_PATH` to another Chromium executable when necessary. Python server tests: `python -m unittest discover -s tests -p test_server.py -v` (the TLS test uses Git for Windows OpenSSL and skips if absent). See [IPHONE_TESTING.md](IPHONE_TESTING.md) for the private HTTPS workflow and certificate trust implications. The optional boot button runs in setup; speech is off by default and only uses a voice reported as local by the browser. Browser-provided voice availability varies.

## Simulation lab

The simulated camera includes an explicitly simulated moving target. Holding it near the center for two seconds selects it and opens a magnified simulated inset; moving out of the center clears it. This is scripted geometry, not object detection or tracking of camera imagery. Real camera perception remains unavailable. Refresh the private HTTPS page to load changes.

## Local simulated memory and optical profile

Use the simulated target memory controls to save, change or delete a label for the scripted target. After selection the label appears on the simulated inset; it is never assigned to a real person or live-camera object. Use Save optical settings to keep the four optical sliders on this browser and origin; Reset removes that profile and restores defaults. Saved settings are not validated for any headset. Test alignment and comfort afresh. Browser data clearing can remove saved values.

## Relative light and fictional faults

Relative light is opt-in. With a source running, the app samples a 32×18 copy of the clean source at most once per second and displays a 0–100 weighted RGB brightness estimate. Camera exposure, color processing and scene content affect the result; it is not lux or a calibrated light meter. Simulation is explicitly labelled SIM; a camera reading is labelled EST. It clears when the session stops, and a readback failure disables the feature. When recording is active, the displayed value is part of the video. Fictional fault choices are manually selected, clearly labelled SIMULATED FAULT, and do not assess people or danger.

## Experimental project markers

Enable “Scan project QR markers” with a live camera, and aim at the [sample project marker](marker-demo.png) on another screen or printed on paper. Only QR text matching `EJHUD:` followed by 1–24 uppercase ASCII letters, digits, underscores or hyphens is accepted; arbitrary QR text is discarded and URLs are never opened. Camera frames are sampled locally and decoded in a worker. Scanning is off by default, runs only with a live camera and stops on STOP.

To name an observed marker, type a label, confirm permission and select Save / Update. Change a label the same way; use Saved markers and Delete selected label to remove one, even when the camera is off. Mappings remain in local storage for this browser and origin until removed or browser data is cleared. A QR marker can be copied, so a label is only a user-assigned association, never proof of identity. Do not associate a person without their consent. The sample is intentionally public and shared; make separate markers with non-personal IDs for experiments. See [THIRD_PARTY.md](THIRD_PARTY.md) and [TESTING.md](TESTING.md).

## Mission Log video experiment

Start a camera or simulation source, then choose Start recording. A fixed recording indicator appears in the interface and in each recorded eye. Stop recording to prepare a video, then explicitly download or discard it. Stopping the source or backgrounding the page also ends capture; a finished video stays only in page memory until downloaded, discarded or the page is closed. A pending video must be discarded before starting another. Capture is limited to 30 seconds and 50 MiB, uses only the composited display and has no audio track. Oversized or failed recordings are discarded. Format and availability depend on browser capabilities; no iPhone validation has been performed. Video may include camera subjects, marker labels and displayed telemetry: obtain consent and review it before sharing. No video is uploaded by the app.

## Image and microphone charts

Enable Light & color charts to view average RGB and relative brightness for the whole frame and a centered patch approximately one quarter of its width and height. The display includes 30 recent brightness samples and eight-bin brightness distributions: pink bars represent the frame and white bars represent the center. Readings come from the clean, downsampled image, not a calibrated light or color instrument; exposure and white balance affect them.

The optional microphone meter is enabled separately after a source starts and requests microphone permission. It shows a short history of overall, uncalibrated RMS signal level; a single microphone cannot locate sound at the center of the view. No audio is recorded or transmitted by the app. STOP, backgrounding, track loss or Stop microphone releases the microphone. Video-only recordings may visually include displayed meter values.

## Documentation index

- [ARCHITECTURE.md](ARCHITECTURE.md) · [REQUIREMENTS.md](REQUIREMENTS.md) · [ROADMAP.md](ROADMAP.md)
- [TESTING.md](TESTING.md) · [IPHONE_TESTING.md](IPHONE_TESTING.md) · [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md)
- [PRIVACY.md](PRIVACY.md) · [SECURITY.md](SECURITY.md) · [THIRD_PARTY.md](THIRD_PARTY.md)

## License

[MIT License](LICENSE) © 2026 Daniel Teixeira-Gomes. Third-party QR decoding uses `jsQR` (Apache-2.0; see [vendor/jsqr/LICENSE](vendor/jsqr/LICENSE) and [THIRD_PARTY.md](THIRD_PARTY.md)).
