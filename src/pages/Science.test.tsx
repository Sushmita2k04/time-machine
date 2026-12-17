import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import Science from './Science'

function renderScience() {
  render(
    <MemoryRouter>
      <Science />
    </MemoryRouter>,
  )
}

describe('Science page', () => {
  it('explains both ways to travel forward, with links to the tools', () => {
    renderScience()
    expect(screen.getByRole('heading', { level: 1, name: 'The science' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '1. Go fast' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '2. Get close to something heavy' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Try the speed calculator' })).toHaveAttribute(
      'href',
      '/calculator',
    )
    expect(screen.getByRole('link', { name: 'Drop a clock into a black hole' })).toHaveAttribute(
      'href',
      '/black-hole',
    )
  })

  it('lists real proof with numbers from the physics engine', () => {
    renderScience()
    expect(screen.getByText('+38.5 µs a day')).toBeInTheDocument()
    expect(screen.getByText(/gain 45.7 µs a day. Their speed takes 7.21 µs back/)).toBeInTheDocument()
    expect(screen.getByText('8.32 ms younger')).toBeInTheDocument()
    expect(screen.getByText('10.4 km instead of 657 m')).toBeInTheDocument()
    expect(screen.getByText(/about 89.9 ns/)).toBeInTheDocument()
  })

  it('explains why the past stays closed and what the site keeps simple', () => {
    renderScience()
    expect(screen.getByRole('heading', { name: 'Why not the past?' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Wormholes need the impossible' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What this site keeps simple' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })
})
