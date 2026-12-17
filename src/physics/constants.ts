/** Speed of light in a vacuum, in metres per second (exact by definition). */
export const SPEED_OF_LIGHT = 299_792_458

/** Newton's gravitational constant, in m³ / (kg · s²). */
export const GRAVITATIONAL_CONSTANT = 6.6743e-11

/** One Julian year (365.25 days) in seconds. Astronomers use this year for light years. */
export const SECONDS_PER_YEAR = 365.25 * 24 * 60 * 60

export const SECONDS_PER_DAY = 24 * 60 * 60

export const SECONDS_PER_HOUR = 60 * 60

/** One light year in metres. */
export const METRES_PER_LIGHT_YEAR = SPEED_OF_LIGHT * SECONDS_PER_YEAR

/** Mass of the Sun, in kilograms. */
export const SOLAR_MASS = 1.98847e30

/** Earth's gravitational parameter G·M, in m³/s². Known far more precisely than G or M alone. */
export const EARTH_GM = 3.986004418e14

/** Mean radius of the Earth, in metres. */
export const EARTH_RADIUS = 6.371e6

/** Mass of Sagittarius A*, the black hole at the centre of our galaxy, in solar masses. */
export const SAGITTARIUS_A_MASS_SOLAR = 4.3e6

/**
 * Rough yearly energy use of the whole world, in joules (about 620 exajoules of primary energy).
 * Used only for fun comparisons like "this trip needs X years of world energy".
 */
export const WORLD_ENERGY_PER_YEAR = 6.2e20
