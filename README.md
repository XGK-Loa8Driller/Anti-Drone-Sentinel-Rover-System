# Anti-Drone Sentinel Rover System

Command & control dashboard for the Anti-Drone Sentinel Rover System.

This is currently a placeholder UI shell. Panels for detection, telemetry,
manual controls, and alerts are stubbed in and will be wired up as features
are defined.

## Stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript

Chosen for a fast local dev loop and because the build output is a static
bundle that can be deployed to virtually any cloud host (Vercel, Netlify,
S3/CloudFront, GitHub Pages, a container, etc.) once we're ready to move
off localhost.

## Local development

```bash
npm install
npm run dev
```

This starts a local dev server (default: http://localhost:5173) with hot
module reloading.

## Build

```bash
npm run build
```

Produces a static, production build in `dist/`, which is what gets deployed
to the cloud when we get there.

## Lint

```bash
npm run lint
```

## Roadmap

- [ ] Define feature list (detection feed, telemetry, controls, alerts, etc.)
- [ ] Wire up real data sources / backend API
- [ ] Deploy to a cloud host for access from any platform
