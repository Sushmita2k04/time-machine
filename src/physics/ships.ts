export interface Ship {
  id: string
  label: string
  /** Mass at full speed, in kilograms. */
  massKg: number
  note: string
}

/** Ship sizes for the trip planner, lightest first. */
export const SHIPS: readonly Ship[] = [
  {
    id: 'sail',
    label: 'Light sail chip',
    massKg: 0.001,
    note: '1 gram, the size planned for Breakthrough Starshot, pushed by giant lasers from Earth.',
  },
  {
    id: 'probe',
    label: 'Robot probe',
    massKg: 1_000,
    note: '1 tonne, a little heavier than a Voyager probe (722 kg).',
  },
  {
    id: 'crew',
    label: 'Crew ship',
    massKg: 100_000,
    note: '100 tonnes, about as heavy as a Space Shuttle orbiter, with room for a small crew.',
  },
]

export function findShip(id: string): Ship | undefined {
  return SHIPS.find((ship) => ship.id === id)
}
