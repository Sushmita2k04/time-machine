import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { motionPreference } from '../../test/setup'
import { Button } from './Button'
import { HudPanel } from './HudPanel'
import { LinkButton } from './LinkButton'
import { NavBar } from './NavBar'
import { Readout } from './Readout'
import { Slider } from './Slider'

describe('HudPanel', () => {
  it('shows its title as a heading and its content', () => {
    render(
      <HudPanel title="Readouts">
        <p>Inside</p>
      </HudPanel>,
    )
    expect(screen.getByRole('heading', { name: 'Readouts' })).toBeInTheDocument()
    expect(screen.getByText('Inside')).toBeInTheDocument()
  })
})

describe('Button', () => {
  it('is a plain button by default, so it never submits a form by accident', () => {
    render(<Button>Launch</Button>)
    expect(screen.getByRole('button', { name: 'Launch' })).toHaveAttribute('type', 'button')
  })

  it('reports a pressed toggle', () => {
    render(<Button pressed>99% of light</Button>)
    expect(screen.getByRole('button', { name: '99% of light' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls onClick', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Go</Button>)
    fireEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})

describe('LinkButton', () => {
  it('is a real link that looks like a button', () => {
    render(
      <MemoryRouter>
        <LinkButton to="/calculator" variant="ghost" size="lg">
          Go
        </LinkButton>
      </MemoryRouter>,
    )
    const link = screen.getByRole('link', { name: 'Go' })
    expect(link).toHaveAttribute('href', '/calculator')
    expect(link.className).toContain('border-neon-dim')
    expect(link.className).toContain('px-6')
  })
})

describe('Slider', () => {
  function Controlled() {
    const [value, setValue] = useState(50)
    return (
      <Slider
        label="Velocity"
        value={value}
        min={10}
        max={99.9}
        step={0.1}
        onChange={setValue}
        formatValue={(v) => `${v.toFixed(1)}% c`}
        hint="Percent of light speed"
      />
    )
  }

  it('is labelled, shows its value and reads it out', () => {
    render(<Controlled />)
    const slider = screen.getByRole('slider', { name: 'Velocity' })
    expect(slider).toHaveAttribute('aria-valuetext', '50.0% c')
    expect(slider).toHaveAccessibleDescription('Percent of light speed')
    expect(screen.getByText('50.0% c')).toBeInTheDocument()
  })

  it('sends the new number when moved', () => {
    render(<Controlled />)
    const slider = screen.getByRole('slider', { name: 'Velocity' })
    fireEvent.change(slider, { target: { value: '99' } })
    expect(slider).toHaveAttribute('aria-valuetext', '99.0% c')
  })
})

describe('Readout', () => {
  it('shows the label, number and unit', () => {
    render(<Readout label="Earth clock" value={21.27} unit="yr" />)
    expect(screen.getByText('Earth clock')).toBeInTheDocument()
    expect(screen.getByText('21.27')).toBeInTheDocument()
    expect(screen.getByText('yr')).toBeInTheDocument()
  })

  it('jumps straight to a new value when the visitor prefers reduced motion', () => {
    motionPreference.reduce = true
    const { rerender } = render(<Readout label="Earth clock" value={2} />)
    rerender(<Readout label="Earth clock" value={22.37} />)
    expect(screen.getByText('22.37')).toBeInTheDocument()
  })

  it('uses a custom format', () => {
    render(<Readout label="Arrival year" value={2047.4} format={(v) => String(Math.round(v))} />)
    expect(screen.getByText('2047')).toBeInTheDocument()
  })

  it('rolls to exactly the new value, even from a huge number to a small one', () => {
    vi.useFakeTimers()
    try {
      const { rerender } = render(<Readout label="Energy" value={5.47e22} />)
      rerender(<Readout label="Energy" value={96_450} />)
      act(() => {
        vi.advanceTimersByTime(1000)
      })
      // Rounding inside the animation used to leave this at 0.
      expect(screen.getByText('96,450')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('NavBar', () => {
  const items = [
    { to: '/', label: 'Home' },
    { to: '/calculator', label: 'Calculator' },
  ]

  it('marks the current page', () => {
    render(
      <MemoryRouter initialEntries={['/calculator']}>
        <NavBar items={items} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Calculator' })).toHaveAttribute('aria-current', 'page')
  })

  it('opens and closes the mobile menu', () => {
    render(
      <MemoryRouter>
        <NavBar items={items} />
      </MemoryRouter>,
    )
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    // The phone menu links belong to the main navigation landmark too.
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getAllByRole('link', { name: 'Calculator' })).toHaveLength(2)

    fireEvent.click(screen.getAllByRole('link', { name: 'Calculator' })[1])
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  })
})
