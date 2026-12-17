# Chrono Drive

A futuristic website that shows how time travel to the future really works. All the physics is real.

| Page         | What you can do                                                                        |
| ------------ | -------------------------------------------------------------------------------------- |
| Home         | Black hole hero, real-world facts (GPS, ISS) and a way into every tool                 |
| Calculator   | Pick a speed and a trip length, see how many years pass on Earth                       |
| Black hole   | Fly around a ray-traced black hole in 3D, then drop a clock toward it                  |
| Trip planner | Plan a trip from the Moon to Andromeda: travel time, arrival year and energy needed    |
| Science      | Speed and gravity explained, the experiments that prove it, and why the past is closed |

See [PLAN.md](PLAN.md) for the full build plan.

## Run it

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Scripts

| Command            | What it does                        |
| ------------------ | ----------------------------------- |
| `npm run dev`      | Start the dev server                |
| `npm test`         | Run the unit tests once             |
| `npm run test:e2e` | Run the browser tests (Playwright)  |
| `npm run lint`     | Check the code with oxlint          |
| `npm run format`   | Format the code with Prettier       |
| `npm run build`    | Type check and build for production |
| `npm run preview`  | Preview the production build        |

The browser tests build the site, serve it and run in the Google Chrome installed on your machine, on a
desktop and a phone-sized screen.

## Tech

React, TypeScript, Vite, Tailwind CSS, React Router, React Three Fiber (three.js), Vitest and
Playwright.

## 3D quality

The black hole picks its quality from the device: **High** on computers with a graphics card, **Lite**
on phones and weaker computers, and a drawn picture when WebGL is missing or only runs in slow software
mode. three.js (about 290 KB gzipped) loads only when the 3D view is used.

## Lighthouse

Production build, median of 3 runs:

| Page         | Mobile | Desktop |
| ------------ | -----: | ------: |
| Home         |     96 |     100 |
| Calculator   |     94 |     100 |
| Black hole\* |     96 |     100 |
| Trip planner |     97 |     100 |
| Science      |     95 |     100 |

Accessibility, best practices and SEO are 100 on every page. \*Lighthouse's Chrome has no graphics
card, so it scores the black hole page with the drawing, not the 3D view.
