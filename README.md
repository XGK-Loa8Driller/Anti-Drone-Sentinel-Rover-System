# Sentinel Rover System

Operator control center UI for an anti-drone sentinel rover (YOLO-based
drone detection + laser-pointer tracking on a pan-tilt gimbal, mounted on a
6-wheel skid-steer ground rover).

Fully demo-able standalone: boot sequence → login/register → live command
dashboard, all driven by a mock data generator so nothing else needs to be
running.

## Stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/) for styling
- [Framer Motion](https://motion.dev/) for animation
- [Recharts](https://recharts.org/) for the confidence sparkline

## Local development

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. Demo login: `SENTINEL-01` / `access1234`
(shown on the login screen).

## Build

```bash
npm run build   # -> dist/, a static bundle deployable anywhere
npm run lint
```

## App flow

1. **Boot sequence** (`src/components/boot/BootSequence.tsx`) — animated
   logo reveal, scrolling init log, progress bar.
2. **Login / register** (`src/components/auth/AuthScreen.tsx`) — HUD
   terminal panel, ACCESS GRANTED / ACCESS DENIED micro-animations. Mock
   auth only (`src/hooks/useAuth.ts`, localStorage-backed) — see the
   comment at the top of that file before this ever touches a real
   backend.
3. **Dashboard** (`src/components/dashboard/Dashboard.tsx`) — single-screen
   command center:
   - `LiveFeedPanel` — mock camera feed, bounding boxes color-coded by
     confidence tier, crosshair reticle that locks onto the highest-
     confidence target, laser-fire beam animation
   - `DetectionLogPanel` — auto-captured screenshots when a target
     crosses a configurable confidence threshold, with a modal preview
   - `ManualControlsPanel` — D-pad/keyboard drive with speed indicator,
     pan/tilt gimbal sliders, AUTO/MANUAL mode toggle, press-and-hold
     manual fire
   - `TargetingStatusPanel` — AUTO-FIRE ARMED/SAFE kill switch,
     confidence-over-time chart, fire event log
   - `StatusStrip` — link/battery/signal/mode/clock, flashing threat
     alert

## Swapping mock data for a real backend

`src/hooks/useSentinelFeed.ts` is the single point of contact between the
UI and the live feed. It currently runs an interval-driven simulation
(persistent fake targets that drift, gain/lose confidence, and despawn)
and returns a `SentinelFeedState` (see `src/types.ts`). To go live: replace
the body of that hook with a WebSocket client that parses backend
frames/detections into the same shape. Nothing else in the app needs to
change — `useThreatEngine`, the dashboard panels, and the HUD all consume
`SentinelFeedState` only.

## Roadmap

- [ ] Wire `useSentinelFeed` to a real backend over WebSocket
- [ ] Real auth backend (replace the localStorage mock in `useAuth`)
- [ ] Deploy to a cloud host for access from any platform
