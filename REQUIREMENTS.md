# Requirements and status

| Requirement | Candidate implementation | Verification |
|---|---|---|
| Rear camera and permission | environment-facing request, explicit start | iPhone not run |
| Dual-eye mono, fit/crop, centres, radial mapping, grid | implemented | desktop simulation only; optics not validated |
| Red, natural, adjustable effects and resolution | WebGL display branch; separate HUD | simulation visually inspected; full combinations not tested |
| Source and FPS labelling | camera, estimated fallback, simulated and render labels | simulation inspected; camera not tested |
| STOP, stale frame, interruption, background | implemented best effort | explicit STOP inspected; fault injection and device tests not run |
| Boot and optional voice | not implemented | not run |
| Later milestones | not implemented | not run |

No stereo depth, navigation, obstacle avoidance, face identity or real threat assessment. Adult safety gate applies even if all automated tests pass.
