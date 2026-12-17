import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import Home from './Home'

function renderHome() {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )
}

describe('Home page', () => {
  it('opens with the big title and buttons to start', () => {
    renderHome()
    expect(screen.getByRole('heading', { level: 1, name: 'Jump into the future' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start the calculator' })).toHaveAttribute('href', '/calculator')
    expect(screen.getByRole('link', { name: 'Explore the black hole' })).toHaveAttribute(
      'href',
      '/black-hole',
    )
  })

  it('shows the drawn black hole, with no "can\'t show 3D" caption', () => {
    renderHome()
    expect(screen.getByRole('img', { name: /Drawing of a black hole/ })).toBeInTheDocument()
    expect(screen.queryByText(/can't show the 3D view/)).not.toBeInTheDocument()
  })

  it('gives real facts worked out by the physics engine', () => {
    renderHome()
    expect(screen.getByText('+38.5 µs')).toBeInTheDocument()
    expect(screen.getByText('−4.47 ms')).toBeInTheDocument()
    expect(screen.getByText('×70.7')).toBeInTheDocument()
    expect(screen.getByText(/drift about 11.5 km a day/)).toBeInTheDocument()
  })

  it('links to every tool', () => {
    renderHome()
    const tools = screen.getByRole('heading', { name: 'Pick your time machine' }).parentElement!
    const hrefs = within(tools)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
    expect(hrefs).toEqual(['/calculator', '/black-hole', '/trip-planner', '/science'])
  })
})
