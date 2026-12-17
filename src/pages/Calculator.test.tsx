import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { motionPreference } from '../test/setup'
import Calculator from './Calculator'

const THIS_YEAR = new Date().getFullYear()

function renderCalculator() {
  render(
    <MemoryRouter>
      <Calculator />
    </MemoryRouter>,
  )
}

/** The value shown under a readout label. */
function readout(label: string): string {
  const labelElement = screen.getByText(label)
  return labelElement.nextElementSibling?.textContent ?? ''
}

describe('Calculator page', () => {
  beforeEach(() => {
    // Numbers jump straight to their final value, so tests don't wait for the rolling animation.
    motionPreference.reduce = true
  })

  it('starts at 99% of light for a 3-year trip', () => {
    renderCalculator()
    expect(screen.getByRole('slider', { name: 'Velocity' })).toHaveAttribute('aria-valuetext', '99.00% c')
    expect(screen.getByRole('button', { name: '99% of light' })).toHaveAttribute('aria-pressed', 'true')
    expect(readout('Your clock')).toBe('3.00 years')
    expect(readout('Earth clock')).toBe('21.27 years')
    expect(readout('Arrival year')).toBe(String(THIS_YEAR + 21))
    expect(readout('Time stretch')).toBe('×7.09')
  })

  it('updates the results when a preset is picked', () => {
    renderCalculator()
    fireEvent.click(screen.getByRole('button', { name: '90% of light' }))
    expect(readout('Earth clock')).toBe('6.88 years')
    expect(screen.getByRole('button', { name: '90% of light' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '99% of light' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('status')).toHaveTextContent(
      'About 2.3 Earth years per ship year. No ship can go this fast yet.',
    )
  })

  it('shows the tiny real effect for the space station', () => {
    renderCalculator()
    fireEvent.click(screen.getByRole('button', { name: 'Space station (ISS)' }))
    fireEvent.change(screen.getByRole('slider', { name: 'Your trip' }), { target: { value: '1' } })
    expect(screen.getByRole('slider', { name: 'Velocity' })).toHaveAttribute('aria-valuetext', '7.66 km/s')
    expect(readout('Time gained')).toBe('10.3 ms')
    expect(readout('Time stretch')).toBe('×1 + 3.26 × 10to the power of -10')
    expect(screen.getByText('-10', { exact: false }).tagName).toBe('SUP')
    expect(screen.getByRole('status')).toHaveTextContent('7.66 km/s, once around the Earth every 90 minutes.')
  })

  it('moves to a custom speed with the slider and warns that it is not possible today', () => {
    renderCalculator()
    fireEvent.change(screen.getByRole('slider', { name: 'Velocity' }), { target: { value: '750' } })
    expect(screen.getByRole('slider', { name: 'Velocity' })).toHaveAttribute('aria-valuetext', '99.90% c')
    expect(readout('Time stretch')).toBe('×22.37')
    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0)
    expect(screen.getByRole('status')).toHaveTextContent('No ship can go this fast yet')
  })

  it('tells the trip as a short story', () => {
    renderCalculator()
    const story = screen.getByText(/You travel for/)
    expect(within(story).getByText('21.27 years')).toBeInTheDocument()
    expect(story).toHaveTextContent(`it's ${THIS_YEAR + 21}`)
  })

  it('draws the clock curve with a readable description', () => {
    renderCalculator()
    expect(screen.getByRole('img', { name: 'How fast your clock ticks at each speed' })).toBeInTheDocument()
    expect(screen.getByText(/Your clock ticks at/)).toHaveTextContent('14.1%')
  })
})
