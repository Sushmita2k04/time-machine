/**
 * Number formatting for readouts. Keeps numbers short and readable:
 * 2.29 → "2.29", 1234.5 → "1,235", 2537000 → "2.54 million", 0.0000072 → "7.2 × 10⁻⁶".
 */

const SUPERSCRIPT: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
}

function superscript(exponent: number): string {
  return String(exponent)
    .split('')
    .map((char) => SUPERSCRIPT[char] ?? char)
    .join('')
}

function scientific(value: number, digits: number): string {
  const exponent = Math.floor(Math.log10(Math.abs(value)))
  const mantissa = value / 10 ** exponent
  return `${mantissa.toFixed(digits)} × 10${superscript(exponent)}`
}

const LARGE_UNITS: Array<[number, string]> = [
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
]

/** Formats any number for a readout, choosing plain, grouped, word or scientific style by size. */
export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '∞'
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 1e15 || abs < 0.001) return scientific(value, Math.min(digits, 2))
  for (const [size, word] of LARGE_UNITS) {
    if (abs >= size) return `${(value / size).toFixed(digits)} ${word}`
  }
  if (abs >= 1000) return Math.round(value).toLocaleString('en-US')
  if (abs >= 100) return value.toFixed(Math.min(digits, 1))
  return value.toFixed(digits)
}

/** About three significant digits: 7.21, 45.7, 382. */
function short(value: number): string {
  if (value >= 100) return Math.round(value).toLocaleString('en-US')
  if (value >= 10) return value.toFixed(1)
  return value.toFixed(2)
}

const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 3600
const SECONDS_PER_DAY = 86_400
const SECONDS_PER_YEAR = 365.25 * SECONDS_PER_DAY

/**
 * A length of time in the friendliest unit: "7.21 µs", "5.15 ms", "3.2 hours", "21.27 years".
 * Takes seconds.
 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '∞'
  if (seconds <= 0) return '0 s'
  if (seconds >= SECONDS_PER_YEAR) return `${formatNumber(seconds / SECONDS_PER_YEAR)} years`
  if (seconds >= SECONDS_PER_DAY) return `${short(seconds / SECONDS_PER_DAY)} days`
  if (seconds >= SECONDS_PER_HOUR) return `${short(seconds / SECONDS_PER_HOUR)} hours`
  if (seconds >= SECONDS_PER_MINUTE) return `${short(seconds / SECONDS_PER_MINUTE)} min`
  if (seconds >= 1) return `${short(seconds)} s`
  if (seconds >= 1e-3) return `${short(seconds * 1e3)} ms`
  if (seconds >= 1e-6) return `${short(seconds * 1e6)} µs`
  if (seconds >= 1e-9) return `${short(seconds * 1e9)} ns`
  return `${scientific(seconds, 2)} s`
}

const LIGHT_SPEED_KM_PER_S = 299_792.458

/**
 * A speed given as a fraction of light speed. Fast speeds show as "% c" (percent of light speed),
 * everyday speeds as km/s or km/h so they mean something: "99.00% c", "7.66 km/s", "900 km/h".
 */
export function formatSpeed(beta: number): string {
  if (beta >= 0.001) {
    const percent = beta * 100
    return `${percent.toFixed(percent >= 99 ? 2 : 1)}% c`
  }
  const kmPerSecond = beta * LIGHT_SPEED_KM_PER_S
  if (kmPerSecond >= 1) return `${short(kmPerSecond)} km/s`
  return `${Math.round(kmPerSecond * 3600).toLocaleString('en-US')} km/h`
}

/**
 * The time stretch (Lorentz factor). Near 1 it shows the tiny extra as "1 + 3.26 × 10⁻¹⁰",
 * because "1.00" would hide the whole point.
 */
export function formatStretch(gamma: number, gammaMinusOne: number): string {
  if (gammaMinusOne < 0.001) return gammaMinusOne === 0 ? '1' : `1 + ${scientific(gammaMinusOne, 2)}`
  return formatNumber(gamma)
}

/** A distance in the friendliest unit: "3.40 m", "12.7 km", "12,700 km", "1.27 billion km". Takes metres. */
export function formatLength(metres: number): string {
  if (!Number.isFinite(metres)) return '∞'
  if (metres <= 0) return '0 m'
  if (metres >= 1000) {
    const km = metres / 1000
    return `${km >= 1000 ? formatNumber(km) : short(km)} km`
  }
  if (metres >= 1) return `${short(metres)} m`
  if (metres >= 0.01) return `${short(metres * 100)} cm`
  if (metres >= 0.001) return `${short(metres * 1000)} mm`
  return `${scientific(metres, 2)} m`
}

/** How far light travels in a given time: "1.28 light seconds", "12.5 light minutes", "4.25 light years". */
export function formatLightDistance(lightYears: number): string {
  const seconds = lightYears * SECONDS_PER_YEAR
  if (seconds < SECONDS_PER_MINUTE) return `${short(seconds)} light seconds`
  if (seconds < SECONDS_PER_HOUR) return `${short(seconds / SECONDS_PER_MINUTE)} light minutes`
  if (seconds < SECONDS_PER_DAY) return `${short(seconds / SECONDS_PER_HOUR)} light hours`
  if (lightYears < 1) return `${short(seconds / SECONDS_PER_DAY)} light days`
  const amount = lightYears < 1000 ? short(lightYears) : formatNumber(lightYears)
  return `${amount} light ${lightYears === 1 ? 'year' : 'years'}`
}

/** A calendar year: "2031" and "28,697" as they are, very far years in words ("2.54 million"). */
export function formatYear(year: number): string {
  if (!Number.isFinite(year)) return '∞'
  if (year < 10_000) return String(Math.floor(year))
  if (year < 1e6) return Math.floor(year).toLocaleString('en-US')
  return formatNumber(year)
}
