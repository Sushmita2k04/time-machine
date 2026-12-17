import { useCallback, useEffect, useRef, useState } from 'react'

export interface TwinClocks {
  /** Seconds shown on the clock near the black hole (it ticks at real time). */
  near: number
  /** Seconds that have passed on Earth meanwhile. */
  earth: number
  reset: () => void
}

/**
 * Runs two clocks side by side: one near the black hole that ticks in real time, and one on Earth that
 * runs `factor` times faster. If the factor changes (the clock is moved), Earth keeps the time it already
 * gained and runs at the new speed from then on, like a real clock would.
 *
 * Updates 10 times a second, or once a second when the visitor prefers reduced motion.
 */
export function useTwinClocks(factor: number, reducedMotion: boolean): TwinClocks {
  const [clocks, setClocks] = useState({ near: 0, earth: 0 })
  const factorRef = useRef(factor)

  useEffect(() => {
    factorRef.current = factor
  }, [factor])

  useEffect(() => {
    let last = performance.now()
    const id = window.setInterval(
      () => {
        const now = performance.now()
        const dt = Math.min((now - last) / 1000, 1)
        last = now
        setClocks((current) => ({ near: current.near + dt, earth: current.earth + dt * factorRef.current }))
      },
      reducedMotion ? 1000 : 100,
    )
    return () => window.clearInterval(id)
  }, [reducedMotion])

  const reset = useCallback(() => setClocks({ near: 0, earth: 0 }), [])

  return { ...clocks, reset }
}
