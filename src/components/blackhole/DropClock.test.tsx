import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { motionPreference } from '../../test/setup'
import { DropClock } from './DropClock'

/** The number shown under a readout or clock label, with its unit. */
function valueUnder(label: string): string {
  return screen.getByText(label).nextElementSibling?.textContent ?? ''
}

describe('Drop a clock', () => {
  beforeEach(() => {
    // Readouts jump straight to their value, so tests don't wait for the rolling animation.
    motionPreference.reduce = true
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts at the photon ring, where time runs 1.73 times slower', () => {
    render(<DropClock />)
    expect(screen.getByRole('button', { name: 'Photon ring' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('slider', { name: 'Clock height' })).toHaveAttribute(
      'aria-valuetext',
      '0.50 horizon radii',
    )
    expect(valueUnder('Time runs slower by')).toBe('×1.73')
    expect(valueUnder('1 hour at the clock =')).toBe('1.73 hourson Earth')
  })

  it('matches the Interstellar film: 1 hour is 7 years on Earth', () => {
    render(<DropClock />)
    fireEvent.click(screen.getByRole('button', { name: 'Interstellar' }))
    expect(valueUnder('Time runs slower by')).toBe('×61,362')
    expect(valueUnder('1 hour at the clock =')).toBe('7.00 yearson Earth')
    expect(screen.getByText(/1 hour here is 7 years on Earth/)).toBeInTheDocument()
  })

  it('reads tiny heights out in words for screen readers', () => {
    render(<DropClock />)
    fireEvent.click(screen.getByRole('button', { name: 'Hair from the edge' }))
    expect(screen.getByRole('slider', { name: 'Clock height' })).toHaveAttribute(
      'aria-valuetext',
      '1.00 × 10 to the power of -10 horizon radii',
    )
    expect(valueUnder('Time runs slower by')).toBe('×100,000')
  })

  it('clears the preset when the slider moves', () => {
    render(<DropClock />)
    fireEvent.change(screen.getByRole('slider', { name: 'Clock height' }), { target: { value: '0' } })
    expect(screen.getByRole('button', { name: 'Photon ring' })).toHaveAttribute('aria-pressed', 'false')
    expect(valueUnder('Time runs slower by')).toBe('×1.00')
  })

  it('runs the Earth clock faster, then restarts both clocks', () => {
    render(<DropClock />)
    fireEvent.click(screen.getByRole('button', { name: 'Interstellar' }))
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(valueUnder('Near the black hole')).toBe('3.00 s')
    // 3 seconds × 61,362 is about 2.13 days.
    expect(valueUnder('On Earth')).toBe('2.13 days')
    expect(screen.getByText('Spinning too fast to see.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Restart clocks' }))
    expect(valueUnder('Near the black hole')).toBe('0 s')
    expect(valueUnder('On Earth')).toBe('0 s')
  })

  it('gives the hover height for the black hole at the centre of our galaxy', () => {
    render(<DropClock />)
    fireEvent.click(screen.getByRole('button', { name: 'Hair from the edge' }))
    expect(screen.getByText('1.27 m')).toBeInTheDocument()
  })
})
