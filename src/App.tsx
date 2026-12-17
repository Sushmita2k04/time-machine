import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { NavBar, Starfield, type NavItem } from './components/ui'
import BlackHole from './pages/BlackHole'
import Calculator from './pages/Calculator'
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

function ComingSoon({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold uppercase tracking-wider text-white">{title}</h1>
      <p className="mt-3 font-mono text-sm text-neon">Coming soon.</p>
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
            <Route path="/" element={<ComingSoon title="Jump into the future" />} />
            <Route path="/calculator" element={<Calculator />} />
            <Route path="/black-hole" element={<BlackHole />} />
            <Route path="/trip-planner" element={<TripPlanner />} />
            <Route path="/science" element={<ComingSoon title="Science" />} />
            {DesignPreview && <Route path="/design" element={<DesignPreview />} />}
            <Route path="*" element={<ComingSoon title="Lost in spacetime" />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}
