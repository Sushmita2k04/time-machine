/**
 * Picks how hard the 3D black hole may work on this device.
 *  - high: full ray steps, sharp resolution, glow (bloom)
 *  - low: fewer steps, lower resolution, no glow, for phones and weaker computers
 *  - none: no WebGL, or WebGL drawn in software by the CPU (too slow for this shader), so we show a
 *    drawn picture instead
 */
export type QualityTier = 'high' | 'low' | 'none'

export interface DeviceInfo {
  webgl: boolean
  /** True when WebGL works but only in slow software mode (no graphics card, or it is turned off). */
  softwareGpu?: boolean
  /** Logical CPU cores, from navigator.hardwareConcurrency. */
  cores?: number
  /** Memory in GB, from navigator.deviceMemory (only some browsers share it). */
  memoryGb?: number
  /** True for touch-first devices like phones and tablets. */
  touch: boolean
}

export function pickQualityTier(device: DeviceInfo): QualityTier {
  if (!device.webgl || device.softwareGpu) return 'none'
  if (device.touch) return 'low'
  if (device.cores !== undefined && device.cores <= 4) return 'low'
  if (device.memoryGb !== undefined && device.memoryGb <= 4) return 'low'
  return 'high'
}

export interface QualitySettings {
  maxSteps: number
  stepScale: number
  octaves: number
  /** Allowed device pixel ratio range. The low end is used when the frame rate drops. */
  dpr: [number, number]
  bloom: boolean
}

export const QUALITY_SETTINGS: Record<Exclude<QualityTier, 'none'>, QualitySettings> = {
  high: { maxSteps: 360, stepScale: 1, octaves: 5, dpr: [0.75, 1.25], bloom: true },
  low: { maxSteps: 220, stepScale: 1.3, octaves: 3, dpr: [0.5, 0.85], bloom: false },
}

export type WebGLSupport = 'none' | 'software' | 'hardware'

/** Renderer names of WebGL drawn by the CPU: Chrome's SwiftShader, Mesa's llvmpipe and softpipe, Windows' basic driver. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i

interface ContextProbe {
  /** The graphics renderer's name, when the browser shares it. */
  renderer: string
}

function probeContext(options?: WebGLContextAttributes): ContextProbe | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', options) ?? canvas.getContext('webgl', options)
  if (!gl) return null
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  // Give the test context back straight away; browsers only allow a few at once.
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return { renderer }
}

/**
 * Checks whether this browser can draw WebGL, and whether a graphics card does the work. Software mode
 * shows up either as no context when failIfMajorPerformanceCaveat is set, or as a known software renderer.
 */
export function detectWebGL(): WebGLSupport {
  if (typeof document === 'undefined') return 'none'
  try {
    const fast = probeContext({ failIfMajorPerformanceCaveat: true })
    if (fast) return SOFTWARE_RENDERER.test(fast.renderer) ? 'software' : 'hardware'
    return probeContext() ? 'software' : 'none'
  } catch {
    return 'none'
  }
}

/** Checks whether this browser can draw WebGL at all. */
export function hasWebGL(): boolean {
  return detectWebGL() !== 'none'
}

/** Reads what the browser tells us about this device. */
export function readDeviceInfo(): DeviceInfo {
  const nav =
    typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { deviceMemory?: number })
  const touch =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false
  const webgl = detectWebGL()
  return {
    webgl: webgl !== 'none',
    softwareGpu: webgl === 'software',
    cores: nav?.hardwareConcurrency,
    memoryGb: nav?.deviceMemory,
    touch,
  }
}
