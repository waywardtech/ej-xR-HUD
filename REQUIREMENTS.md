# Requirements and status

| Requirement | Candidate implementation | Verification |
|---|---|---|
| Rear camera and permission | environment-facing request, explicit start | iPhone not run |
| Dual-eye mono, fit/crop, centres, radial mapping, grid | implemented | desktop simulation only; optics not validated |
| Red, natural, adjustable effects and resolution | WebGL display branch; separate HUD | simulation visually inspected; full combinations not tested |
| Source and FPS labelling | camera, estimated fallback, simulated and render labels | simulation inspected; camera not tested |
| STOP, stale frame, interruption, background | implemented best effort | explicit STOP inspected; fault injection and device tests not run |
| Boot and optional voice | cancellable setup boot; optional voice reported local | boot cancellation automated; voice output not tested |
| Later milestones | not implemented | not run |

No stereo depth, navigation, obstacle avoidance, face identity or real threat assessment. Adult safety gate applies even if all automated tests pass.

## RC2 continuation

Browser integration coverage and private HTTPS setup are now available. A local-voice boot is optional and cancellable. Hardware and Safari checks remain NOT RUN; no software test authorizes headset use.

The Sensorium experiment includes opt-in relative image brightness, explicitly marked simulated or estimated, and static simulated fictional faults. It is not a lux sensor or a real danger classifier. No device validation is implied.

An experimental local QR scanner recognizes only constrained project markers and can save a user-confirmed label. It is not biometric recognition or reliable identity verification. Browser tests use generated frames; physical-device acceptance remains open.

Mission Log video capture is experimental and opt-in, with a visible indicator, bounded duration/size and manual download or discard. Browser and physical-device acceptance remain open.

The image chart reports relative sampled frame and center RGB/brightness and distributions. The optional microphone chart shows uncalibrated overall audio level, not directional or center-point sound. Real hardware verification is pending.

The Life Forms experiment adds opt-in local object detection with estimated labels and conditional boxes. It has not established real-camera accuracy, subject tracking, live subject insets or face localization.

Experimental session association and center dwell now drive a live clean-video crop. Generated-camera and mocked-detection tests do not establish real-scene tracking or optical alignment.

Fictional sound analysis captures and files short audio clips only after the user arms it. It displays a waveform, replays altered and reversed audio, and assigns a random explicitly fictional label. It is not voice/species/intent classification or sound localization; short events may be missed.

An opt-in local face-localization experiment reports estimated face locations without identity. It is not validated on a physical camera or iPhone. Existing video recording has an intermittent automated regression and needs investigation.
