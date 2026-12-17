import { EARTH_GM, EARTH_RADIUS, SECONDS_PER_DAY, SPEED_OF_LIGHT } from './constants'
import { rateDifference } from './gravity'
import { findSpeedPreset } from './presets'
import { timeGained } from './relativity'

/** Radius of a GPS satellite orbit, from the centre of the Earth, in metres. */
export const GPS_ORBIT_RADIUS = 26_561_750

/** Radius of the International Space Station's orbit (about 420 km up), in metres. */
export const ISS_ORBIT_RADIUS = EARTH_RADIUS + 420_000

/** The Earth's Schwarzschild radius, about 9 mm: the size it would be squeezed into a black hole. */
export const EARTH_SCHWARZSCHILD_RADIUS = (2 * EARTH_GM) / (SPEED_OF_LIGHT * SPEED_OF_LIGHT)

export interface ClockDrift {
  /** Seconds a day the orbiting clock gains because gravity is weaker up there. */
  gravityGain: number
  /** Seconds a day it loses because it moves fast. */
  speedLoss: number
  /** gravityGain − speedLoss: positive means the clock in orbit runs ahead of one on the ground. */
  net: number
}

/**
 * How far a clock in orbit drifts each day compared with a clock on the ground, from both effects.
 * Simplified: the ground clock is treated as still (the Earth's spin adds well under 1% to the answer).
 */
export function orbitClockDrift(orbitRadius: number, beta: number): ClockDrift {
  const gravityGain = rateDifference(EARTH_RADIUS, orbitRadius, EARTH_SCHWARZSCHILD_RADIUS) * SECONDS_PER_DAY
  const speedLoss = timeGained(SECONDS_PER_DAY, beta)
  return { gravityGain, speedLoss, net: gravityGain - speedLoss }
}

/** GPS satellites: about 45.7 µs a day ahead from gravity, 7.2 µs behind from speed, 38.5 µs ahead in all. */
export const GPS_DRIFT = orbitClockDrift(GPS_ORBIT_RADIUS, findSpeedPreset('gps').beta)

/** The space station: low and fast, so speed wins and its clocks fall behind. */
export const ISS_DRIFT = orbitClockDrift(ISS_ORBIT_RADIUS, findSpeedPreset('iss').beta)
