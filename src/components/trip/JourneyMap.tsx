import { useElementWidth } from '../../hooks/useElementWidth'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { DESTINATIONS, SECONDS_PER_YEAR, type Destination } from '../../physics'

interface JourneyMapProps {
  destination: Destination
}

const HEIGHT = 130
const TRACK_Y = 62
const EARTH_X = 22
const PAD_RIGHT = 18

/** The map spans from just inside the Moon to just past Andromeda, one step per power of ten. */
const LOG_MIN = Math.log10(DESTINATIONS[0].distanceLy) - 0.6
const LOG_MAX = Math.log10(DESTINATIONS[DESTINATIONS.length - 1].distanceLy) + 0.3

const SCALE_MARKS = [
  { ly: 1 / SECONDS_PER_YEAR, label: '1 light second', wide: false },
  { ly: 3600 / SECONDS_PER_YEAR, label: '1 light hour', wide: true },
  { ly: 1, label: '1 light year', wide: false },
  { ly: 1000, label: '1,000', wide: true },
  { ly: 1e6, label: '1 million', wide: false },
]

/**
 * Every destination on one line from Earth, with distances on a log scale so the Moon and Andromeda both
 * fit. The picked place glows and a ship flies the dashed route to it.
 */
export function JourneyMap({ destination }: JourneyMapProps) {
  const [ref, measured] = useElementWidth<HTMLDivElement>()
  const reducedMotion = useReducedMotion()
  const width = measured || 720
  const narrow = width < 520
  const trackLeft = EARTH_X + 34
  const trackRight = width - PAD_RIGHT
  const xFor = (ly: number) =>
    trackLeft + ((Math.log10(ly) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (trackRight - trackLeft)
  const targetX = xFor(destination.distanceLy)
  // Keep the name inside the picture near the edges.
  const labelAnchor = targetX > width - 110 ? 'end' : targetX < 110 ? 'start' : 'middle'

  return (
    <div ref={ref}>
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        className="block max-w-full"
        aria-hidden="true"
      >
        <line
          x1={trackLeft}
          x2={trackRight}
          y1={TRACK_Y}
          y2={TRACK_Y}
          stroke="var(--color-neon-dim)"
          strokeWidth="1.5"
        />
        {SCALE_MARKS.filter((mark) => !narrow || !mark.wide).map((mark) => (
          <g key={mark.label}>
            <line
              x1={xFor(mark.ly)}
              x2={xFor(mark.ly)}
              y1={TRACK_Y + 8}
              y2={TRACK_Y + 14}
              stroke="var(--color-dust)"
              strokeOpacity="0.6"
            />
            <text
              x={xFor(mark.ly)}
              y={TRACK_Y + 30}
              textAnchor="middle"
              className="fill-dust font-mono text-[0.65rem]"
            >
              {mark.label}
            </text>
          </g>
        ))}
        {!narrow && (
          <text
            x={trackRight}
            y={TRACK_Y + 48}
            textAnchor="end"
            className="fill-dust/70 font-mono text-[0.6rem] uppercase tracking-widest"
          >
            light years from Earth
          </text>
        )}

        <line
          x1={EARTH_X}
          x2={targetX}
          y1={TRACK_Y}
          y2={TRACK_Y}
          stroke="var(--color-neon)"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          className="drop-shadow-[0_0_6px_var(--color-neon)]"
        />

        {DESTINATIONS.map((place) => (
          <circle
            key={place.id}
            cx={xFor(place.distanceLy)}
            cy={TRACK_Y}
            r={place.id === destination.id ? 0 : 3.5}
            fill="var(--color-pulse-soft)"
            fillOpacity="0.6"
          />
        ))}

        <circle
          cx={EARTH_X}
          cy={TRACK_Y}
          r="11"
          fill="#1e5fa8"
          stroke="var(--color-neon-bright)"
          strokeWidth="1.5"
        />
        <text
          x={EARTH_X}
          y={TRACK_Y - 20}
          textAnchor="middle"
          className="fill-starlight font-mono text-[0.7rem]"
        >
          Earth
        </text>

        <circle cx={targetX} cy={TRACK_Y} r="14" fill="var(--color-pulse)" opacity="0.3" />
        <circle cx={targetX} cy={TRACK_Y} r="7" fill="var(--color-pulse-soft)" />
        <text
          x={targetX}
          y={TRACK_Y - 22}
          textAnchor={labelAnchor}
          className="fill-white font-mono text-[0.75rem] uppercase tracking-wider"
        >
          {destination.name}
        </text>

        <circle r="4" cy={TRACK_Y} cx={reducedMotion ? (EARTH_X + targetX) / 2 : EARTH_X} fill="white">
          {!reducedMotion && (
            <animate
              key={destination.id}
              attributeName="cx"
              from={EARTH_X}
              to={targetX}
              dur="2.4s"
              repeatCount="indefinite"
            />
          )}
        </circle>
      </svg>
    </div>
  )
}
