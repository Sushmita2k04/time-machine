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

  it('opens the science page', () => {
    renderAt('/science')
    expect(screen.getByRole('heading', { level: 1, name: 'The science' })).toBeInTheDocument()
  })

  it('shows a 404 page with a way home for unknown pages', () => {
    renderAt('/nowhere')
    expect(screen.getByRole('heading', { name: 'Lost in spacetime' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the present' })).toHaveAttribute('href', '/')
  })
})
