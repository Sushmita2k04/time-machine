import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { pickQualityTier, QUALITY_SETTINGS, readDeviceInfo } from '../../lib/quality'
import { cx } from '../../lib/cx'
import { BlackHoleFallback } from './BlackHoleFallback'
import { DEFAULT_DISTANCE } from './sceneConfig'

const BlackHoleScene = lazy(() => import('./BlackHoleScene'))

/** How long to wait after the page settles before loading three.js, so the first paint stays fast. */
const UPGRADE_DELAY_MS = 1200

/**
 * The home page's black hole. It shows the light CSS drawing at once. On a strong computer it then loads
 * the real 3D view in the background and fades it in, so three.js (about 290 KB) never slows the first
 * paint. Phones and weaker computers keep the drawing; the full 3D page is one click away.
 */
export function HeroBlackHole() {
  const reducedMotion = useReducedMotion()
  const tier = useMemo(() => pickQualityTier(readDeviceInfo()), [])
  const [stageRef, inView] = useInView<HTMLDivElement>()
  const [load3d, setLoad3d] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (tier !== 'high') return
    let idle = 0
    const timer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(() => setLoad3d(true))
      else setLoad3d(true)
    }, UPGRADE_DELAY_MS)
    return () => {
      window.clearTimeout(timer)
      if (idle) window.cancelIdleCallback(idle)
    }
  }, [tier])

  return (
    <div ref={stageRef} className="relative size-full">
      <BlackHoleFallback caption={null} />
      {load3d && (
        <div
          className={cx(
            'absolute inset-0 transition-opacity duration-1000',
            ready ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Suspense fallback={null}>
            <BlackHoleScene
              quality={QUALITY_SETTINGS.high}
              animate={!reducedMotion}
              autoRotate
              distance={DEFAULT_DISTANCE}
              active={inView}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </div>
      )}
    </div>
  )
}
