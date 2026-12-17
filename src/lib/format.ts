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
