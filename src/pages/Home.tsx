import { Link } from 'react-router'
import { HeroBlackHole } from '../components/three/HeroBlackHole'
import { HudPanel, LinkButton } from '../components/ui'
import { formatDuration, formatLength, formatNumber } from '../lib/format'
import { GPS_DRIFT, ISS_DRIFT, lorentzFactor, SPEED_OF_LIGHT } from '../physics'

/** Six months on the space station, in days. */
const HALF_YEAR_DAYS = 182.6

const facts = [
  {
    value: `+${formatDuration(GPS_DRIFT.net)}`,
    label: 'a day',
    tone: 'text-neon',
    text: `GPS satellite clocks run ahead of ours every day. Left alone, your map position would drift about ${formatLength(GPS_DRIFT.net * SPEED_OF_LIGHT)} a day.`,
  },
  {
    value: `−${formatDuration(-ISS_DRIFT.net * HALF_YEAR_DAYS)}`,
    label: 'in six months',
    tone: 'text-pulse-soft',
    text: 'Astronauts on the space station age a tiny bit slower than us, because they move so fast.',
  },
  {
    value: `×${formatNumber(lorentzFactor(0.9999), 1)}`,
    label: 'at 99.99% of light',
    tone: 'text-flare',
    text: `Fly that fast for 1 year and ${formatNumber(lorentzFactor(0.9999), 1)} years pass on Earth. That's a one-way ticket to the future.`,
  },
]

const tools = [
  {
    to: '/calculator',
    title: 'Speed calculator',
    tone: 'neon' as const,
    text: 'Pick a speed and a trip length. See how many years pass on Earth while you are away.',
  },
  {
    to: '/black-hole',
    title: 'Black hole',
    tone: 'pulse' as const,
    text: 'Fly around a real-physics black hole in 3D, then lower a clock toward it and watch time slow down.',
  },
  {
    to: '/trip-planner',
    title: 'Trip planner',
    tone: 'neon' as const,
    text: 'Plan a trip to the Moon, Proxima Centauri or Andromeda. Get the travel time, arrival year and energy bill.',
  },
  {
    to: '/science',
    title: 'The science',
    tone: 'pulse' as const,
    text: 'How it works in plain words, the real experiments that prove it, and why the past stays closed.',
  },
]

export default function Home() {
  return (
    <div>
      <section className="relative h-[88vh] min-h-[34rem] max-h-[56rem] overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[55%] sm:inset-y-0 sm:left-[30%] sm:h-auto lg:left-[22%]">
          <HeroBlackHole />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-space via-space/40 to-transparent sm:bg-gradient-to-r sm:from-space sm:via-space/70 sm:to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-space to-transparent" />

        <div className="pointer-events-none relative mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-14 sm:justify-center sm:pb-0">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">Time travel is real</p>
          <h1 className="mt-3 max-w-xl font-display text-4xl font-bold uppercase leading-tight tracking-wider text-white sm:text-6xl">
            Jump into the future
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-starlight/90">
            Einstein showed that time runs slower when you move very fast or sit close to something very
            heavy. Pick a speed, a star or a black hole, and see how far ahead you would land.
          </p>
          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <LinkButton to="/calculator" size="lg">
              Start the calculator
            </LinkButton>
            <LinkButton to="/black-hole" size="lg" variant="ghost">
              Explore the black hole
            </LinkButton>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-5 py-14">
        <section aria-labelledby="facts-title">
          <h2
            id="facts-title"
            className="font-display text-xl font-bold uppercase tracking-wider text-white sm:text-2xl"
          >
            It already happens
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-lg border border-neon-dim/60 bg-panel/80 p-5">
                <p className={`font-mono text-3xl tabular-nums text-glow ${fact.tone}`}>
                  {fact.value}
                  <span className="mt-1 block text-[0.7rem] uppercase tracking-[0.2em] text-dust">
                    {fact.label}
                  </span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-dust">{fact.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="tools-title">
          <h2
            id="tools-title"
            className="font-display text-xl font-bold uppercase tracking-wider text-white sm:text-2xl"
          >
            Pick your time machine
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {tools.map((tool) => (
              <Link
                key={tool.to}
                to={tool.to}
                className="group block rounded-lg transition hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
              >
                <HudPanel title={tool.title} tone={tool.tone}>
                  <p className="text-sm leading-relaxed text-dust">{tool.text}</p>
                  <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-neon group-hover:text-neon-bright">
                    Open <span aria-hidden="true">→</span>
                  </p>
                </HudPanel>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
