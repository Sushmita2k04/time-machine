import { METRES_PER_LIGHT_YEAR } from './constants'

export interface Destination {
  id: string
  name: string
  /** Distance from Earth in light years. */
  distanceLy: number
  /** One short line for the UI. */
  note: string
}

const KM = 1000

/**
 * Real places, nearest first. Distances are rounded values from public astronomy sources.
 * Planet distances change as they orbit, so those use an average.
 */
export const DESTINATIONS: readonly Destination[] = [
  {
    id: 'moon',
    name: 'The Moon',
    distanceLy: (384_400 * KM) / METRES_PER_LIGHT_YEAR,
    note: 'About 1.3 light seconds away. Apollo astronauts took 3 days.',
  },
  {
    id: 'mars',
    name: 'Mars',
    distanceLy: (225_000_000 * KM) / METRES_PER_LIGHT_YEAR,
    note: 'Average distance. Light takes about 12.5 minutes.',
  },
  {
    id: 'proxima-centauri',
    name: 'Proxima Centauri',
    distanceLy: 4.2465,
    note: 'The nearest star to the Sun. It has a planet that may hold water.',
  },
  {
    id: 'alpha-centauri',
    name: 'Alpha Centauri A and B',
    distanceLy: 4.37,
    note: 'Two Sun-like stars, the brightest in the southern sky.',
  },
  {
    id: 'barnards-star',
    name: "Barnard's Star",
    distanceLy: 5.96,
    note: 'A small red star that moves fast across our sky.',
  },
  {
    id: 'sirius',
    name: 'Sirius',
    distanceLy: 8.6,
    note: 'The brightest star in the night sky.',
  },
  {
    id: 'trappist-1',
    name: 'TRAPPIST-1',
    distanceLy: 40.7,
    note: 'A star with seven Earth-sized planets.',
  },
  {
    id: 'betelgeuse',
    name: 'Betelgeuse',
    distanceLy: 550,
    note: 'A red supergiant that will one day explode. Its distance is not known exactly.',
  },
  {
    id: 'sagittarius-a',
    name: 'Sagittarius A* (galaxy centre)',
    distanceLy: 26_670,
    note: 'The giant black hole at the centre of the Milky Way.',
  },
  {
    id: 'andromeda',
    name: 'Andromeda Galaxy',
    distanceLy: 2_537_000,
    note: 'The nearest big galaxy. You can see it without a telescope.',
  },
]

export function findDestination(id: string): Destination | undefined {
  return DESTINATIONS.find((destination) => destination.id === id)
}
