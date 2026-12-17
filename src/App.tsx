import { NavLink, Route, Routes } from 'react-router'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/calculator', label: 'Calculator' },
  { to: '/black-hole', label: 'Black hole' },
  { to: '/trip-planner', label: 'Trip planner' },
  { to: '/science', label: 'Science' },
]

function ComingSoon({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-medium text-white">{title}</h1>
      <p className="mt-3 text-neon">Coming soon.</p>
    </section>
  )
}

export default function App() {
  return (
    <div className="min-h-screen bg-space">
      <header className="border-b border-neon-dim">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="font-mono text-sm uppercase tracking-widest text-neon">Chrono//Drive</span>
          <ul className="flex gap-5 font-mono text-xs uppercase tracking-wider">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  className={({ isActive }) => (isActive ? 'text-white' : 'text-gray-500 hover:text-neon')}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<ComingSoon title="Jump into the future" />} />
          <Route path="/calculator" element={<ComingSoon title="Calculator" />} />
          <Route path="/black-hole" element={<ComingSoon title="Black hole" />} />
          <Route path="/trip-planner" element={<ComingSoon title="Trip planner" />} />
          <Route path="/science" element={<ComingSoon title="Science" />} />
          <Route path="*" element={<ComingSoon title="Lost in spacetime" />} />
        </Routes>
      </main>
    </div>
  )
}
