/**
 * Numbers shared by the black hole page and the 3D scene. Kept in their own file so the page can use
 * them without loading three.js. All distances are in horizon radii (the event horizon has radius 1).
 */

/** Inner edge of the disk: 3 horizon radii, the innermost stable orbit around a black hole. */
export const DISK_INNER = 3
export const DISK_OUTER = 14

export const DEFAULT_DISTANCE = 22
export const MIN_DISTANCE = 6
export const MAX_DISTANCE = 45
