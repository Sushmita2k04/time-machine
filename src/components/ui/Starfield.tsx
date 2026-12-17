import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface Star {
  x: number
  y: number
  /** 0 is far away (small, slow, dim), 1 is close (big, fast, bright). */
  depth: number
  twinkle: number
}

/** Stars per square pixel of screen, capped so big screens stay smooth. */
const DENSITY = 0.00018
const MAX_STARS = 450
const DRIFT_SPEED = 0.012 // pixels per millisecond for the closest stars

const STAR_COLORS = ['#e1f5ee', '#9fe1cb', '#cecbf6']

function makeStars(width: number, height: number): Star[] {
  const count = Math.min(MAX_STARS, Math.round(width * height * DENSITY))
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    depth: Math.random() ** 2,
    twinkle: Math.random() * Math.PI * 2,
  }))
}

/**
 * Slowly drifting stars behind the whole site, drawn on a canvas.
 * Stands still when the visitor prefers reduced motion, and pauses while the tab is hidden.
 */
export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    let width = 0
    let height = 0
    let stars: Star[] = []
    let frame = 0
    let last = performance.now()

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      stars = makeStars(width, height)
    }

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height)
      for (const [index, star] of stars.entries()) {
        const size = 0.4 + star.depth * 1.4
        const shimmer = reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(time / 900 + star.twinkle)
        context.globalAlpha = (0.25 + star.depth * 0.75) * shimmer
        context.fillStyle = STAR_COLORS[index % STAR_COLORS.length]
        context.beginPath()
        context.arc(star.x, star.y, size, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
    }

    const step = (now: number) => {
      const elapsed = Math.min(now - last, 50)
      last = now
      for (const star of stars) {
        star.x -= elapsed * DRIFT_SPEED * (0.15 + star.depth)
        if (star.x < -2) {
          star.x = width + 2
          star.y = Math.random() * height
        }
      }
      draw(now)
      frame = requestAnimationFrame(step)
    }

    const start = () => {
      cancelAnimationFrame(frame)
      if (reducedMotion) {
        draw(0)
        return
      }
      last = performance.now()
      frame = requestAnimationFrame(step)
    }

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame)
      else start()
    }

    const onResize = () => {
      resize()
      start()
    }

    resize()
    start()
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 size-full"
    />
  )
}
