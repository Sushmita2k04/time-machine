import type { ReactNode } from 'react'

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

const EXPONENT = /([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/

/**
 * Shows text like "3.26 × 10⁻¹⁰" with the exponent in a real <sup> tag.
 * Our fonts don't include the Unicode superscript digits, so browsers would mix in another font and the
 * digits would look uneven. Plain digits in <sup> use the same font as the rest of the number.
 */
export function ScientificText({ text }: { text: string }): ReactNode {
  if (!EXPONENT.test(text)) return text
  return text.split(EXPONENT).map((part, index) =>
    index % 2 === 1 ? (
      <sup key={index} className="ml-0.5 text-[0.6em]">
        <span className="sr-only">to the power of </span>
        {part
          .split('')
          .map((char) => FROM_SUPERSCRIPT[char] ?? char)
          .join('')}
      </sup>
    ) : (
      part
    ),
  )
}
