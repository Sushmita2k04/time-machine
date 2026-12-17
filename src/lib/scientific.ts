const FROM_SUPERSCRIPT: Record<string, string> = {
  '⁻': '-',
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
}

/** Matches one run of Unicode superscript digits, kept as a group so split() returns it. */
export const EXPONENT = /([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/

/** "⁻¹⁰" becomes "-10". */
export function plainDigits(superscript: string): string {
  return superscript
    .split('')
    .map((char) => FROM_SUPERSCRIPT[char] ?? char)
    .join('')
}

/** The same text for screen readers: "3.26 × 10⁻¹⁰" becomes "3.26 × 10 to the power of -10". */
export function spokenScientific(text: string): string {
  return text.replace(new RegExp(EXPONENT.source, 'g'), (match) => ` to the power of ${plainDigits(match)}`)
}
