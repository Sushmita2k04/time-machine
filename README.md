# Chrono Drive

A futuristic website that shows how time travel to the future really works: a time dilation
calculator, a 3D black hole, a "drop a clock" demo and a trip planner. All the physics is real.

See [PLAN.md](PLAN.md) for the full build plan.

## Run it

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Scripts

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the dev server                |
| `npm test`        | Run the tests once                  |
| `npm run lint`    | Check the code with oxlint          |
| `npm run format`  | Format the code with Prettier       |
| `npm run build`   | Type check and build for production |
| `npm run preview` | Preview the production build        |

## Tech

React, TypeScript, Vite, Tailwind CSS, React Router, Vitest. React Three Fiber comes in with the
black hole step.
