import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  it('shows the home page with the main nav', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { name: 'Jump into the future' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Black hole' })).toHaveAttribute('href', '/black-hole')
  })

  it('opens the calculator page', () => {
    renderAt('/calculator')
    expect(screen.getByRole('heading', { name: 'How far into the future?' })).toBeInTheDocument()
  })

  it('opens the trip planner page', () => {
    renderAt('/trip-planner')
    expect(screen.getByRole('heading', { name: 'Where do you want to go?' })).toBeInTheDocument()
  })

  it('shows a fallback for unknown pages', () => {
    renderAt('/nowhere')
    expect(screen.getByRole('heading', { name: 'Lost in spacetime' })).toBeInTheDocument()
  })
})
