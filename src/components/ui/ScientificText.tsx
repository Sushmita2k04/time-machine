import type { ReactNode } from 'react'
import { EXPONENT, plainDigits } from '../../lib/scientific'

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
        {plainDigits(part)}
      </sup>
    ) : (
      part
    ),
  )
}
