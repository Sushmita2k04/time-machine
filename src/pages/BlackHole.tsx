import { lazy, Suspense, useMemo, useState } from 'react'
import { DropClock } from '../components/blackhole/DropClock'
import { BlackHoleFallback } from '../components/three/BlackHoleFallback'
import { DEFAULT_DISTANCE, MAX_DISTANCE, MIN_DISTANCE } from '../components/three/sceneConfig'
import { Button, HudPanel } from '../components/ui'
import { useInView } from '../hooks/useInView'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { formatNumber } from '../lib/format'
import { pickQualityTier, QUALITY_SETTINGS, readDeviceInfo } from '../lib/quality'
import { SAGITTARIUS_A_MASS_SOLAR, schwarzschildRadius, SOLAR_MASS } from '../physics'

// three.js is big, so the 3D scene loads only when this page opens.
const BlackHoleScene = lazy(() => import('../components/three/BlackHoleScene'))

const ZOOM_STEP = 1.25

const sunHorizonKm = schwarzschildRadius(SOLAR_MASS) / 1000
const sagAHorizonKm = schwarzschildRadius(SAGITTARIUS_A_MASS_SOLAR * SOLAR_MASS) / 1000

const features = [
  {
    title: 'Event horizon',
    tone: 'neon' as const,
    text: 'The black circle. Inside it, nothing can escape, not even light. Its radius is called the Schwarzschild radius.',
  },
  {
    title: 'Photon ring',
    tone: 'pulse' as const,
    text: 'The thin bright ring hugging the edge. It is light that circled the black hole, at 1.5 times the horizon radius, before reaching you.',
  },
  {
    title: 'Bent light',
    tone: 'neon' as const,
    text: 'The glowing disk seems to wrap over the top and under the bottom. You are seeing the far side of the disk, its light bent around the black hole.',
  },
  {
    title: 'One side brighter',
    tone: 'pulse' as const,
    text: 'The disk spins at a large fraction of light speed. Gas moving toward you looks brighter and bluer. Gas moving away looks dimmer and redder.',
  },
]

export default function BlackHole() {
  const reducedMotion = useReducedMotion()
  const tier = useMemo(() => pickQualityTier(readDeviceInfo()), [])
  const [autoRotate, setAutoRotate] = useState(true)
  const [distance, setDistance] = useState(DEFAULT_DISTANCE)
  const [stageRef, inView] = useInView<HTMLDivElement>()
  const [ready, setReady] = useState(false)

  const zoom = (factor: number) =>
    setDistance((current) => Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, current * factor)))

  return (
    <div>
      <section className="relative">
        <div ref={stageRef} className="relative h-[62vh] min-h-[22rem] w-full sm:h-[78vh] sm:max-h-[48rem]">
          {tier === 'none' ? (
            <BlackHoleFallback />
          ) : (
            <Suspense fallback={null}>
              <BlackHoleScene
                quality={QUALITY_SETTINGS[tier]}
                animate={!reducedMotion}
                autoRotate={autoRotate}
                distance={distance}
                active={inView}
                onReady={() => setReady(true)}
              />
            </Suspense>
          )}
          {tier !== 'none' && !ready && (
            <div
              role="status"
              className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-xs uppercase tracking-[0.3em] text-neon"
            >
              Bending spacetime…
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-space/90 to-transparent px-5 pb-16 pt-8">
          <div className="mx-auto max-w-6xl">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">Gravity time travel</p>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-wider text-white sm:text-5xl">
              Black hole
            </h1>
            {tier !== 'none' && (
              <p className="mt-2 max-w-md text-sm text-dust">
                Drag to fly around it. Every pixel is a light ray bent by gravity, worked out live on your
                graphics card.
              </p>
            )}
          </div>
        </div>

        {tier !== 'none' && (
          <div className="absolute inset-x-0 bottom-0 px-5 pb-5">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-2">
              <span className="mr-auto rounded-md border border-neon-dim bg-space/70 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-dust">
                Quality: {tier === 'high' ? 'High' : 'Lite'}
              </span>
              {!reducedMotion && (
                <Button
                  size="sm"
                  variant="ghost"
                  pressed={autoRotate}
                  onClick={() => setAutoRotate((value) => !value)}
                >
                  Auto spin
                </Button>
              )}
              <Button size="sm" variant="ghost" aria-label="Zoom in" onClick={() => zoom(1 / ZOOM_STEP)}>
                +
              </Button>
              <Button size="sm" variant="ghost" aria-label="Zoom out" onClick={() => zoom(ZOOM_STEP)}>
                −
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setDistance(DEFAULT_DISTANCE)}>
                Reset zoom
              </Button>
            </div>
          </div>
        )}
      </section>

      <div className="mx-auto max-w-6xl space-y-5 px-5 py-12">
        <h2 className="font-display text-xl font-bold uppercase tracking-wider text-white sm:text-2xl">
          What you're seeing
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <HudPanel key={feature.title} title={feature.title} tone={feature.tone}>
              <p className="text-sm leading-relaxed text-dust">{feature.text}</p>
            </HudPanel>
          ))}
        </div>

        <DropClock />

        <HudPanel title="How big is a black hole?">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="font-mono text-2xl text-neon text-glow">{formatNumber(sunHorizonKm * 2, 1)} km</p>
              <p className="mt-1 text-sm text-dust">
                Squeeze the whole Sun into a black hole and its horizon would be this wide, about the size of
                a small town.
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl text-pulse-soft text-glow">
                {formatNumber((sagAHorizonKm * 2) / 1e6, 1)} million km
              </p>
              <p className="mt-1 text-sm text-dust">
                Sagittarius A*, the black hole at the centre of our galaxy, has 4.3 million times the Sun's
                mass. Its horizon is this wide, about 18 times the width of the Sun.
              </p>
            </div>
          </div>
        </HudPanel>
      </div>
    </div>
  )
}
