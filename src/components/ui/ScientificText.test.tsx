import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ScientificText } from './ScientificText'

describe('ScientificText', () => {
  it('leaves plain numbers alone', () => {
    const { container } = render(<ScientificText text="21.27 years" />)
    expect(container.innerHTML).toBe('21.27 years')
  })

  it('puts the exponent in a sup tag with normal digits', () => {
    const { container } = render(<ScientificText text="3.26 × 10⁻¹⁰ s" />)
    const sup = container.querySelector('sup')
    expect(sup).not.toBeNull()
    expect(sup?.textContent).toBe('to the power of -10')
    expect(container.textContent).toBe('3.26 × 10to the power of -10 s')
  })

  it('handles positive exponents', () => {
    const { container } = render(<ScientificText text="5.47 × 10²⁰" />)
    expect(container.querySelector('sup')?.textContent).toBe('to the power of 20')
  })
})
