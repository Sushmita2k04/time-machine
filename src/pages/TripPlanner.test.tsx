import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { motionPreference } from '../test/setup'
import TripPlanner from './TripPlanner'

const THIS_YEAR = new Date().getFullYear()

/** The value shown under a readout label, with its unit. */
function readout(label: string): string {
  return screen.getByText(label).nextElementSibling?.textContent ?? ''
}

function pick(name: string) {
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${name}`) }))
}

describe('Trip planner page', () => {
  beforeEach(() => {
    // Readouts jump straight to their value, so tests don't wait for the rolling animation.
    motionPreference.reduce = true
  })

  it('starts with a crew ship to Proxima Centauri at 99% of light', () => {
    render(<TripPlanner />)
    expect(screen.getByRole('button', { name: /^Proxima Centauri/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Crew ship' })).toHaveAttribute('aria-pressed', 'true')
    expect(readout('Trip for you')).toBe('221 days')
    expect(readout('Trip on Earth')).toBe('4.29 years')
    expect(readout('You land in')).toBe(String(Math.floor(THIS_YEAR + 4.2894)))
    // The radio message home takes another 4.25 years.
    expect(readout('Earth hears in')).toBe(String(Math.floor(THIS_YEAR + 4.2894 + 4.2465)))
    expect(readout("All Earth's energy for")).toBe('88.26 years')
  })

  it('shows each destination with its distance in light time', () => {
    render(<TripPlanner />)
    expect(screen.getByRole('button', { name: 'The Moon, 1.28 light seconds' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mars, 12.5 light minutes' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Andromeda Galaxy, 2.54 million light years' }),
    ).toBeInTheDocument()
  })

  it('updates the trip when a new place is picked', () => {
    render(<TripPlanner />)
    pick('The Moon')
    expect(readout('Trip on Earth')).toBe('1.30 s')
    expect(
      screen.getByText('About 1.3 light seconds away. Apollo astronauts took 3 days.'),
    ).toBeInTheDocument()
  })

  it('changes only the energy when the ship size changes', () => {
    render(<TripPlanner />)
    const earthTime = readout('Trip on Earth')
    pick('Light sail chip')
    expect(readout('Trip on Earth')).toBe(earthTime)
    expect(readout('Energy needed')).toBe('547.24 trillionjoules')
    expect(screen.getByText(/Breakthrough Starshot/)).toBeInTheDocument()
  })

  it('handles a walk to Andromeda without breaking', () => {
    render(<TripPlanner />)
    pick('Andromeda Galaxy')
    pick('Walking')
    expect(readout('Trip on Earth')).toBe('547.61 trillion years')
    expect(readout('You land in')).toBe('547.61 trillion')
    expect(readout('Energy needed')).toBe('96,451joules')
  })

  it('keeps the speed slider above zero, because a stopped ship never arrives', () => {
    render(<TripPlanner />)
    const slider = screen.getByRole('slider', { name: 'Velocity' })
    expect(slider).toHaveAttribute('min', '1')
    fireEvent.change(slider, { target: { value: '1' } })
    expect(readout('Trip on Earth')).not.toBe('∞')
  })

  it('tells the trip as a short story', () => {
    render(<TripPlanner />)
    expect(screen.getByText(/so Earth hears the news in/)).toBeInTheDocument()
    expect(screen.getByText(/Getting a crew ship up to speed/)).toBeInTheDocument()
  })
})
