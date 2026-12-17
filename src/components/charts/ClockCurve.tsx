import { useId, useMemo } from 'react'
import { useElementWidth } from '../../hooks/useElementWidth'

interface ClockCurveProps {
  /** Current speed as a fraction of light speed. */
  beta: number
}

/** Width used before the chart has been measured (and in tests, where nothing has a size). */
const FALLBACK_WIDTH = 600
/** Below this width the chart uses fewer x labels and a shorter height. */
const NARROW = 420

const PAD = { top: 20, right: 20, bottom: 44, left: 46 }
const Y_TICKS = [0, 25, 50, 75, 100]

/** Your clock speed compared with Earth's: 1 when still, falling to 0 at light speed. */
function clockRate(beta: number): number {
  return Math.sqrt(1 - beta * beta)
}

interface Layout {
  width: number
  height: number
  x: (beta: number) => number
  y: (rate: number) => number
  xTicks: number[]
  curvePath: string
  areaPath: string
}

/**
 * Works out sizes and paths for the chart at its real pixel width. Drawing at the real width (instead of
 * one fixed size that gets scaled) keeps the labels readable on phones.
 */
function makeLayout(width: number): Layout {
  const narrow = width < NARROW
  const height = narrow ? 220 : 260
  const plotW = width - PAD.left - PAD.right
  const plotH = height - PAD.top - PAD.bottom
  const x = (beta: number) => PAD.left + beta * plotW
  const y = (rate: number) => PAD.top + (1 - rate) * plotH

  // Points packed close together near light speed, where the curve bends sharply.
  const steps = 160
  const parts: string[] = []
  for (let i = 0; i <= steps; i++) {
    const beta = 1 - (1 - i / steps) ** 3
    parts.push(`${i === 0 ? 'M' : 'L'}${x(beta).toFixed(1)},${y(clockRate(beta)).toFixed(1)}`)
  }
  const curvePath = parts.join(' ')

  return {
    width,
    height,
    x,
    y,
    xTicks: narrow ? [0, 50, 100] : [0, 25, 50, 75, 100],
    curvePath,
    areaPath: `${curvePath} L${x(1)},${y(0)} L${x(0)},${y(0)} Z`,
  }
}

/**
 * A chart of how fast your clock ticks at each speed. It stays almost flat for most speeds and only
 * dives near light speed, which is the big idea of the whole calculator. A glowing dot marks your speed.
 */
export function ClockCurve({ beta }: ClockCurveProps) {
  const gradientId = useId()
  const [containerRef, measuredWidth] = useElementWidth<HTMLDivElement>()
  const layout = useMemo(() => makeLayout(measuredWidth || FALLBACK_WIDTH), [measuredWidth])
  const { width, height, x, y } = layout

  const rate = clockRate(beta)
  const dotX = x(beta)
  const dotY = y(rate)
  const ratePercent = rate * 100
  const rateText = ratePercent >= 99.995 ? '100' : ratePercent.toFixed(ratePercent < 1 ? 2 : 1)

  return (
    <figure>
      <div ref={containerRef}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          className="block h-auto max-w-full"
          role="img"
          aria-labelledby={`${gradientId}-title`}
          aria-describedby={`${gradientId}-desc`}
        >
          <title id={`${gradientId}-title`}>How fast your clock ticks at each speed</title>
          <desc id={`${gradientId}-desc`}>
            The line stays near 100% for most speeds and drops to 0% at light speed. At your speed your clock
            ticks at {rateText}% of Earth's speed.
          </desc>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-neon)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--color-neon)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {Y_TICKS.map((tick) => (
            <g key={`y${tick}`}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(tick / 100)}
                y2={y(tick / 100)}
                stroke="var(--color-neon-dim)"
                strokeOpacity="0.45"
                strokeDasharray="2 6"
              />
              <text
                x={PAD.left - 8}
                y={y(tick / 100) + 4}
                textAnchor="end"
                className="fill-dust font-mono text-[11px]"
              >
                {tick}%
              </text>
            </g>
          ))}
          {layout.xTicks.map((tick) => (
            <text
              key={`x${tick}`}
              x={x(tick / 100)}
              y={height - PAD.bottom + 20}
              textAnchor="middle"
              className="fill-dust font-mono text-[11px]"
            >
              {tick}%
            </text>
          ))}
          <text
            x={PAD.left + (width - PAD.left - PAD.right) / 2}
            y={height - 4}
            textAnchor="middle"
            className="fill-neon font-mono text-[10px] uppercase tracking-[0.2em]"
          >
            Speed (percent of light)
          </text>

          <path d={layout.areaPath} fill={`url(#${gradientId})`} />
          <path d={layout.curvePath} fill="none" stroke="var(--color-neon)" strokeWidth="2" />

          <line
            x1={dotX}
            x2={dotX}
            y1={dotY}
            y2={y(0)}
            stroke="var(--color-pulse)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <line
            x1={PAD.left}
            x2={dotX}
            y1={dotY}
            y2={dotY}
            stroke="var(--color-pulse)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <circle cx={dotX} cy={dotY} r="10" fill="var(--color-pulse)" opacity="0.25" />
          <circle cx={dotX} cy={dotY} r="5" fill="var(--color-pulse-soft)" />
        </svg>
      </div>
      <figcaption className="mt-2 text-sm text-dust">
        Your clock ticks at <span className="font-mono text-pulse-soft">{rateText}%</span> of Earth's speed.
      </figcaption>
    </figure>
  )
}
