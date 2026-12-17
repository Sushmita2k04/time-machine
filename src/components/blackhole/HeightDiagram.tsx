import { HEIGHT_SLIDER_MAX, sliderPositionFromHeight } from '../../lib/heightScale'

interface Marker {
  height: number
  label: string
}

interface HeightDiagramProps {
  /** The clock's height above the event horizon, in horizon radii. */
  height: number
  markers: readonly Marker[]
}

const WIDTH = 600
const HEIGHT = 90
const TRACK_LEFT = 16
const TRACK_RIGHT = 532
const HOLE_X = WIDTH + 2
const HOLE_R = 66
const MID = HEIGHT / 2

/** x on the track for a height: far away is on the left, the black hole's edge is on the right, like the slider. */
function xFor(height: number): number {
  const t = sliderPositionFromHeight(height) / HEIGHT_SLIDER_MAX
  return TRACK_LEFT + t * (TRACK_RIGHT - TRACK_LEFT)
}

/**
 * A side view of the drop: space on the left, the black hole on the right, and the
 * clock somewhere along it. The track uses the same log scale as the slider, so each step looks equal.
 */
export function HeightDiagram({ height, markers }: HeightDiagramProps) {
  const clockX = xFor(height)

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" aria-hidden="true">
      <circle cx={HOLE_X} cy={MID} r={HOLE_R + 10} fill="var(--color-flare)" opacity="0.12" />
      <circle
        cx={HOLE_X}
        cy={MID}
        r={HOLE_R}
        fill="black"
        stroke="var(--color-flare)"
        strokeOpacity="0.8"
        strokeWidth="2"
      />
      <line
        x1={TRACK_LEFT}
        x2={TRACK_RIGHT}
        y1={MID}
        y2={MID}
        stroke="var(--color-neon-dim)"
        strokeWidth="2"
        strokeDasharray="4 6"
      />
      {markers.map((marker) => (
        <line
          key={marker.label}
          x1={xFor(marker.height)}
          x2={xFor(marker.height)}
          y1={MID - 16}
          y2={MID + 16}
          stroke="var(--color-pulse)"
          strokeOpacity="0.7"
          strokeWidth="2"
        />
      ))}
      <line
        x1={clockX}
        x2={TRACK_RIGHT}
        y1={MID}
        y2={MID}
        stroke="var(--color-neon)"
        strokeOpacity="0.4"
        strokeWidth="2"
      />
      <circle cx={clockX} cy={MID} r="16" fill="var(--color-pulse)" opacity="0.25" />
      <circle
        cx={clockX}
        cy={MID}
        r="10"
        fill="var(--color-space)"
        stroke="var(--color-pulse-soft)"
        strokeWidth="2"
      />
      <line
        x1={clockX}
        y1={MID}
        x2={clockX}
        y2={MID - 6}
        stroke="var(--color-pulse-soft)"
        strokeWidth="1.5"
      />
      <line
        x1={clockX}
        y1={MID}
        x2={clockX + 4}
        y2={MID}
        stroke="var(--color-pulse-soft)"
        strokeWidth="1.5"
      />
    </svg>
  )
}
