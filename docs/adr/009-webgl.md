# ADR 009 — WebGL display and clean source

Status: provisional, 2026-11-29. Use a single camera element and WebGL display-only shader, with a separate canvas for HUD. This enables radial mapping and effects without degrading a future perception input. Alternatives: Canvas 2D (original, simpler but no radial shader), native iOS (more access but higher platform commitment). Trade-offs: WebGL support and performance are unverified on target device; no fallback exists. Revisit after iPhone measurements or evidence of compatibility problems.
