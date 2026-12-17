import { useState } from 'react'
import { NavLink } from 'react-router'
import { cx } from '../../lib/cx'

export interface NavItem {
  to: string
  label: string
}

interface NavBarProps {
  items: readonly NavItem[]
}

function linkClasses({ isActive }: { isActive: boolean }): string {
  return cx(
    'block font-mono text-xs uppercase tracking-[0.2em] transition-colors',
    isActive ? 'text-white text-glow' : 'text-dust hover:text-neon',
  )
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  )
}

/** Top bar with the logo and page links. On small screens the links fold into a menu button. */
export function NavBar({ items }: NavBarProps) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-20 border-b border-neon-dim/70 bg-space/80 backdrop-blur-md">
      <nav aria-label="Main">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <NavLink
            to="/"
            onClick={close}
            className="font-display text-sm font-bold uppercase tracking-[0.25em] text-neon"
          >
            Chrono<span className="text-pulse">//</span>Drive
          </NavLink>

          <ul className="hidden gap-6 md:flex">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end className={linkClasses}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="rounded-md border border-neon-dim p-2 text-neon md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <MenuIcon open={open} />
          </button>
        </div>

        {open && (
          <ul id="mobile-menu" className="space-y-4 border-t border-neon-dim/70 px-5 py-5 md:hidden">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end className={linkClasses} onClick={close}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  )
}
