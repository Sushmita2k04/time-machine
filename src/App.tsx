import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { LinkButton, NavBar, Starfield, type NavItem } from './components/ui'
import BlackHole from './pages/BlackHole'
import Calculator from './pages/Calculator'
import Home from './pages/Home'
import Science from './pages/Science'
import TripPlanner from './pages/TripPlanner'

const navItems: readonly NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/calculator', label: 'Calculator' },
  { to: '/black-hole', label: 'Black hole' },
  { to: '/trip-planner', label: 'Trip planner' },
  { to: '/science', label: 'Science' },
]

// The design preview page exists only in development, so it never ships to visitors.
const DesignPreview = import.meta.env.DEV ? lazy(() => import('./pages/DesignPreview')) : null

function NotFound() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-20">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">Error 404</p>
      <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-wider text-white">
        Lost in spacetime
      </h1>
      <p className="mt-3 text-dust">This page doesn't exist, in this time or any other.</p>
      <LinkButton to="/" className="mt-6">
        Back to the present
      </LinkButton>
    </section>
  )
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Starfield />
      <NavBar items={navItems} />
      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/calculator" element={<Calculator />} />
            <Route path="/black-hole" element={<BlackHole />} />
            <Route path="/trip-planner" element={<TripPlanner />} />
            <Route path="/science" element={<Science />} />
            {DesignPreview && <Route path="/design" element={<DesignPreview />} />}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}
