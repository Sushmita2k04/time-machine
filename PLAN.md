# Time Machine website: build plan

Working name: **Chrono Drive** (we can change it any time).

Goal: a futuristic website where anyone can see how time travel to the future really works.
It has a calculator, a 3D black hole and a trip planner, and all the physics is real.

---

## 1. What we have

| Tool     | Version                 | Status                 |
| -------- | ----------------------- | ---------------------- |
| Node.js  | 22                      | OK (needs 20 or newer) |
| npm      | 10                      | OK                     |
| Git      | 2.43                    | OK                     |
| Computer | 12 CPU cores, 15 GB RAM | OK for 3D work         |

No server and no database are needed for Phase 1. Everything runs in the browser.

---

## 2. Tech stack

- **React + TypeScript + Vite**: app and build
- **React Three Fiber + Drei + Postprocessing**: 3D black hole and glow
- **Custom GLSL shader**: bent light (lensing) and the glowing disk
- **Tailwind CSS**: dark futuristic theme
- **Framer Motion**: animations
- **Recharts**: charts
- **React Router**: pages
- **Vitest**: tests for the physics math
- **Playwright**: tests in a real browser
- **ESLint + Prettier**: clean code
- **Vercel**: hosting (later, when you are ready)

---

## 3. Folder structure

```
time-machine/
├── PLAN.md
├── public/
│   └── fallback/            # black hole picture for slow phones
├── src/
│   ├── physics/             # all the math, no UI here
│   │   ├── relativity.ts    # speed time dilation
│   │   ├── gravity.ts       # black hole time dilation
│   │   ├── destinations.ts  # Moon, Mars, Proxima Centauri...
│   │   ├── presets.ts       # walking, plane, ISS, GPS...
│   │   └── *.test.ts        # tests for every formula
│   ├── components/
│   │   ├── ui/              # HudPanel, Slider, Readout, NavBar, Button
│   │   └── three/           # BlackHole, BlackHoleShader, Starfield
│   ├── pages/               # Home, Calculator, BlackHole, TripPlanner, Science
│   ├── hooks/               # useDeviceTier, useReducedMotion
│   ├── styles/              # theme colors and fonts
│   ├── App.tsx
│   └── main.tsx
└── tests/                   # Playwright browser tests
```

Rule: the **physics** folder never touches the UI. Pages only call physics functions.
This keeps the math easy to test and reuse.

---

## 4. Build steps (Phase 1)

Each step ends with a check. I don't move on until the check passes.

### Step 1: Project setup (about 15 min)

- Create the Vite + React + TypeScript project.
- Add Tailwind, ESLint, Prettier, Vitest and React Router.
- Turn on Git and make the first commit.
- **Check:** `npm run dev` opens an empty page and `npm test` runs.

### Step 2: Physics engine (about 30 min)

- `relativity.ts`: Lorentz factor, Earth time from ship time, arrival year.
- `gravity.ts`: clock speed near a black hole, with the Interstellar example (1 hour = 7 years).
- `destinations.ts`: real distances (Moon, Mars, Proxima Centauri at 4.24 light years, and more).
- `presets.ts`: real speeds (walking, plane, ISS, GPS satellite, Parker Solar Probe).
- Safe limits: speed is always below light speed, and you can't go inside the black hole.
- **Check:** tests pass against known answers (for example 99% → ×7.09).

### Step 3: Futuristic design system (about 30 min)

- Colors: deep space black, neon teal and purple.
- Fonts: Orbitron (headings) and JetBrains Mono (numbers).
- Parts: `HudPanel`, `Slider`, `Readout` (rolling digital numbers), `NavBar`, `Button`.
- Moving starfield background.
- **Check:** every part looks right on desktop and mobile.

### Step 4: Calculator page (about 30 min)

- Speed and trip time sliders, plus speed preset buttons.
- Readouts: your clock, Earth clock, arrival year, time stretch.
- A "clock slowing" curve chart that shows where your speed sits.
- **Check:** the numbers match the physics tests, and it works on a phone.

### Step 5: 3D black hole (about 2–3 hours, the biggest step)

- A full-screen shader that bends light rays around the black hole (lensing).
- A glowing disk with a moving noise texture and a color shift (blue side and red side).
- Bloom glow, mouse rotate and zoom, and a starfield behind.
- I write our own shader, so we don't depend on someone else's license.
- **Speed tiers:**
  - Strong computer: full quality.
  - Weak computer or phone: fewer ray steps and lower resolution.
  - No WebGL, or "reduce motion" turned on: a still picture instead.
- **Check:** smooth on desktop (50+ FPS) and usable on a mid-range phone.

### Step 6: "Drop a clock" (about 45 min)

- On the black hole page, a slider moves a clock closer to the hole.
- Two clocks side by side: the "Earth clock" and the "clock near the black hole".
- Live text such as: "1 hour here = 7 years on Earth".
- **Check:** clock speed matches `gravity.ts`, and it never breaks near the edge.

### Step 7: Trip planner (about 45 min)

- Pick a destination and a speed.
- Shows travel time for you, time on Earth, arrival year and the energy needed (with a fun comparison, like "X years of world power").
- **Check:** numbers are right for every destination.

### Step 8: Home page and Science page (about 45 min)

- Home: the black hole as the hero, a big title, and buttons to each tool.
- Science: short and simple explanations of speed, gravity, real proof (GPS, ISS) and why going to the past isn't possible.
- **Check:** all links work and the text is easy to read.

### Step 9: Final checks (about 30 min)

- Playwright tests: each page opens, sliders change numbers, and the fallback works with no WebGL.
- Lighthouse: aim for a performance score of 90+ on pages without 3D.
- Fix all lint and test errors.
- **Check:** everything is green. Then I show it to you.

**Phase 1 total: about 1–2 days of work with me**, plus your review time.

---

## 5. Later phases

**Phase 2: fun and sharing**

- Twin paradox with your name and age
- Future boarding pass image with share buttons
- Launch countdown, warp effect and sound
- Quiz and badges

**Phase 3: learning and reach**

- "Can we go to the past?" page
- Student mode with formulas
- Hindi and other languages
- SEO and going live on Vercel with a domain

---

## 6. Risks and how we handle them

| Risk                            | Plan                                              |
| ------------------------------- | ------------------------------------------------- |
| 3D black hole is slow on phones | Speed tiers plus a picture fallback               |
| Wrong physics numbers           | Every formula has tests with known answers        |
| Big download size from Three.js | Load 3D only on pages that need it (lazy loading) |
| Motion makes some people dizzy  | Respect the "reduce motion" setting               |

---

## 7. Things you decide

1. **Name:** keep "Chrono Drive" or pick another?
2. **Language:** English first, Hindi in Phase 3. Is that OK?
3. **Hosting:** Vercel later. You will need a free Vercel and GitHub account when we go live.
