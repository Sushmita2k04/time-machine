import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { HudPanel } from '../components/ui'
import { formatDuration, formatLength, formatNumber } from '../lib/format'
import {
  EARTH_GM,
  EARTH_RADIUS,
  GPS_DRIFT,
  ISS_DRIFT,
  lorentzFactor,
  SECONDS_PER_YEAR,
  SPEED_OF_LIGHT,
} from '../physics'

// Muons: made by cosmic rays about 15 km up, living 2.2 µs on average, moving at about 99.8% of light.
const MUON_LIFETIME_S = 2.197e-6
const MUON_BETA = 0.998
const muonGamma = lorentzFactor(MUON_BETA)
const muonReachWithout = MUON_BETA * SPEED_OF_LIGHT * MUON_LIFETIME_S
const muonReachWith = muonReachWithout * muonGamma

// Scott Kelly spent 340 days on the space station while his twin brother Mark stayed on Earth.
const KELLY_DAYS = 340
const kellyBehind = -ISS_DRIFT.net * KELLY_DAYS

// Two clocks 33 cm apart in height (NIST, 2010). The higher one runs faster by g·h / c².
const NIST_HEIGHT_M = 0.33
const surfaceGravity = EARTH_GM / (EARTH_RADIUS * EARTH_RADIUS)
const nistRate = (surfaceGravity * NIST_HEIGHT_M) / (SPEED_OF_LIGHT * SPEED_OF_LIGHT)
const nistOverLifetime = nistRate * 79 * SECONDS_PER_YEAR

function SectionTitle({ id, eyebrow, children }: { id: string; eyebrow: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">{eyebrow}</p>
      <h2
        id={id}
        className="mt-2 font-display text-xl font-bold uppercase tracking-wider text-white sm:text-2xl"
      >
        {children}
      </h2>
    </div>
  )
}

function Formula({ children }: { children: ReactNode }) {
  return (
    <p className="my-4 rounded-md bg-space/70 px-3 py-2 text-center font-mono text-neon-bright">{children}</p>
  )
}

function ToolLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-neon underline underline-offset-4 hover:text-neon-bright">
      {children}
    </Link>
  )
}

const proofs = [
  {
    title: 'GPS satellites',
    number: `+${formatDuration(GPS_DRIFT.net)} a day`,
    text: `Gravity is weaker 20,000 km up, so satellite clocks gain ${formatDuration(GPS_DRIFT.gravityGain)} a day. Their speed takes ${formatDuration(GPS_DRIFT.speedLoss)} back. Engineers set the clocks slow before launch. Without that, your map position would drift about ${formatLength(GPS_DRIFT.net * SPEED_OF_LIGHT)} every day.`,
  },
  {
    title: 'Astronaut twins',
    number: `${formatDuration(kellyBehind)} younger`,
    text: `Scott Kelly spent ${KELLY_DAYS} days on the space station while his twin Mark stayed on Earth. Moving at 7.66 km/s, Scott's clock fell about ${formatDuration(kellyBehind)} behind. Tiny, but real.`,
  },
  {
    title: 'Muons from space',
    number: `${formatLength(muonReachWith)} instead of ${formatLength(muonReachWithout)}`,
    text: `Cosmic rays make muons about 15 km up. They live only 2.2 µs, enough to fly about ${formatLength(muonReachWithout)}. Yet we catch them at the ground, because at 99.8% of light their clocks run ${formatNumber(muonGamma, 1)} times slower.`,
  },
  {
    title: 'Clocks on planes',
    number: '1971',
    text: 'Joseph Hafele and Richard Keating flew atomic clocks around the world on passenger jets. The clocks flown east lost about 59 billionths of a second and those flown west gained about 273, close to what Einstein predicted.',
  },
  {
    title: 'Clocks 33 cm apart',
    number: '2010',
    text: `Scientists at NIST lifted one atomic clock just 33 cm above another and measured it running faster. Over a lifetime that adds up to about ${formatDuration(nistOverLifetime)}: your head really does age faster than your feet.`,
  },
]

const simplifications = [
  'Ships fly at one steady speed. Real ships would spend time speeding up and slowing down.',
  'The black hole does not spin. Real ones usually spin, which changes the details but not the idea.',
  'Clocks near the black hole hover in place, held up by (very strong) rockets.',
  'Energy is the bare minimum. A real rocket must also carry and push its own fuel.',
]

export default function Science() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-5 py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">How it works</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-wider text-white sm:text-5xl">
          The science
        </h1>
        <p className="mt-4 text-dust">
          Time is not the same everywhere. It runs slower for things that move fast and for things close to
          heavy objects. Here is how, why we know it's true, and why the past stays closed.
        </p>
      </header>

      <section aria-labelledby="two-ways" className="space-y-6">
        <SectionTitle id="two-ways" eyebrow="Two ways forward">
          Speed and gravity
        </SectionTitle>
        <div className="grid gap-5 lg:grid-cols-2">
          <HudPanel title="1. Go fast">
            <div className="text-sm leading-relaxed text-dust">
              <p>
                In 1905 Einstein showed that a moving clock ticks slower than one standing still. The faster
                you go, the bigger the stretch, called <span className="text-starlight">gamma</span>:
              </p>
              <Formula>γ = 1 / √(1 − v²/c²)</Formula>
              <p>
                At everyday speeds γ is almost exactly 1. At 99% of light it is 7.09, so 1 year on your ship
                is 7 years on Earth. Nothing with mass can reach light speed itself: the energy needed grows
                without limit.
              </p>
              <p className="mt-3">
                <ToolLink to="/calculator">Try the speed calculator</ToolLink>
              </p>
            </div>
          </HudPanel>
          <HudPanel title="2. Get close to something heavy" tone="pulse">
            <div className="text-sm leading-relaxed text-dust">
              <p>
                In 1915 Einstein found that gravity slows time too. A clock at distance r from a mass ticks at
                this rate, where r<sub>s</sub> is the size the mass would have as a black hole:
              </p>
              <Formula>
                rate = √(1 − r<sub>s</sub> / r)
              </Formula>
              <p>
                On Earth the effect is tiny. Next to a black hole, where r gets close to r<sub>s</sub>, time
                can almost stop.
              </p>
              <p className="mt-3">
                <ToolLink to="/black-hole">Drop a clock into a black hole</ToolLink>
              </p>
            </div>
          </HudPanel>
        </div>
      </section>

      <section aria-labelledby="proof" className="space-y-6">
        <SectionTitle id="proof" eyebrow="Real proof">
          We measure it every day
        </SectionTitle>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {proofs.map((proof, index) => (
            <HudPanel key={proof.title} title={proof.title} tone={index % 2 === 0 ? 'neon' : 'pulse'}>
              <p className="font-mono text-lg text-starlight">{proof.number}</p>
              <p className="mt-2 text-sm leading-relaxed text-dust">{proof.text}</p>
            </HudPanel>
          ))}
        </div>
      </section>

      <section aria-labelledby="past" className="space-y-6">
        <SectionTitle id="past" eyebrow="The other direction">
          Why not the past?
        </SectionTitle>
        <div className="grid gap-5 lg:grid-cols-3">
          <HudPanel title="Clocks only slow down">
            <p className="text-sm leading-relaxed text-dust">
              Speed and gravity make your clock tick slower, never backward. You can skip ahead of everyone
              else, but you can't rewind. Every method on this site is a one-way ticket to the future.
            </p>
          </HudPanel>
          <HudPanel title="Wormholes need the impossible" tone="pulse">
            <p className="text-sm leading-relaxed text-dust">
              Einstein's equations allow strange shapes of spacetime, like wormholes, that could loop back in
              time. But they need matter with negative energy that nobody has ever found, and most physicists
              think nature doesn't allow it.
            </p>
          </HudPanel>
          <HudPanel title="Paradoxes">
            <p className="text-sm leading-relaxed text-dust">
              If you went back and stopped yourself from leaving, how did you leave? Puzzles like this are a
              big hint that the universe is built to keep the past closed.
            </p>
          </HudPanel>
        </div>
      </section>

      <section>
        <HudPanel title="What this site keeps simple">
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-dust marker:text-neon">
            {simplifications.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </HudPanel>
      </section>
    </div>
  )
}
