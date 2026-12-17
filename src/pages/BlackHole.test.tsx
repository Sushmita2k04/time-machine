import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import BlackHole from './BlackHole'

// jsdom has no WebGL, so these tests see the page the way a browser without WebGL would.
// The 3D view itself is checked by hand in a real browser.
describe('Black hole page', () => {
  it('shows the drawn black hole instead of the 3D view when WebGL is missing', () => {
    render(<BlackHole />)
    expect(screen.getByRole('heading', { name: 'Black hole' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Drawing of a black hole/ })).toBeInTheDocument()
    expect(
      screen.getByText("This device can't draw the 3D view smoothly, so here is a drawing instead."),
    ).toBeInTheDocument()
  })

  it('hides the 3D controls when there is no 3D view', () => {
    render(<BlackHole />)
    expect(screen.queryByRole('button', { name: 'Zoom in' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Quality:/)).not.toBeInTheDocument()
    expect(screen.queryByText('Bending spacetime…')).not.toBeInTheDocument()
  })

  it('explains the four things you see', () => {
    render(<BlackHole />)
    for (const name of ['Event horizon', 'Photon ring', 'Bent light', 'One side brighter']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
  })

  it('works out real horizon sizes from the physics engine', () => {
    render(<BlackHole />)
    expect(screen.getByText('5.9 km')).toBeInTheDocument()
    expect(screen.getByText('25.4 million km')).toBeInTheDocument()
  })
})
