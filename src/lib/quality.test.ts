import { afterEach, describe, expect, it, vi } from 'vitest'
import { detectWebGL, hasWebGL, pickQualityTier, QUALITY_SETTINGS } from './quality'

describe('pickQualityTier', () => {
  it('shows the drawing when there is no WebGL', () => {
    expect(pickQualityTier({ webgl: false, touch: false, cores: 16, memoryGb: 32 })).toBe('none')
  })

  it('shows the drawing when WebGL only runs in slow software mode', () => {
    expect(pickQualityTier({ webgl: true, softwareGpu: true, touch: false, cores: 16, memoryGb: 32 })).toBe(
      'none',
    )
  })

  it('uses Lite on phones and tablets', () => {
    expect(pickQualityTier({ webgl: true, touch: true, cores: 8, memoryGb: 8 })).toBe('low')
  })

  it('uses Lite on computers with few cores or little memory', () => {
    expect(pickQualityTier({ webgl: true, touch: false, cores: 4 })).toBe('low')
    expect(pickQualityTier({ webgl: true, touch: false, cores: 12, memoryGb: 4 })).toBe('low')
  })

  it('uses High on a normal desktop, even when the browser hides its memory size', () => {
    expect(pickQualityTier({ webgl: true, touch: false, cores: 12, memoryGb: 16 })).toBe('high')
    expect(pickQualityTier({ webgl: true, touch: false, cores: 8 })).toBe('high')
  })
})

describe('QUALITY_SETTINGS', () => {
  it('make Lite cheaper than High in every way', () => {
    const { high, low } = QUALITY_SETTINGS
    expect(low.maxSteps).toBeLessThan(high.maxSteps)
    expect(low.octaves).toBeLessThan(high.octaves)
    expect(low.dpr[1]).toBeLessThan(high.dpr[1])
    expect(low.bloom).toBe(false)
  })
})

describe('detectWebGL', () => {
  function fakeCanvas(renderer: string | null, strictWorks: boolean) {
    const gl = {
      getExtension: (name: string) =>
        name === 'WEBGL_debug_renderer_info' && renderer !== null
          ? { UNMASKED_RENDERER_WEBGL: 1 }
          : name === 'WEBGL_lose_context'
            ? { loseContext: () => {} }
            : null,
      getParameter: () => renderer,
    }
    return vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(((_type: string, options?: WebGLContextAttributes) =>
        options?.failIfMajorPerformanceCaveat && !strictWorks ? null : gl) as never)
  }

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sees a real graphics card', () => {
    fakeCanvas('ANGLE (Intel, Mesa Intel(R) Iris(R) Xe Graphics)', true)
    expect(detectWebGL()).toBe('hardware')
  })

  it('treats a hidden renderer name as a graphics card', () => {
    fakeCanvas(null, true)
    expect(detectWebGL()).toBe('hardware')
  })

  it('spots software renderers by name', () => {
    fakeCanvas('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', true)
    expect(detectWebGL()).toBe('software')
    vi.restoreAllMocks()
    fakeCanvas('llvmpipe (LLVM 17.0.6, 256 bits)', true)
    expect(detectWebGL()).toBe('software')
  })

  it('spots software mode when the browser refuses a fast-only context', () => {
    fakeCanvas('Some GPU', false)
    expect(detectWebGL()).toBe('software')
  })
})

describe('hasWebGL', () => {
  it('says no when the browser cannot create a WebGL context', () => {
    // The test setup makes every canvas return null, like a browser without WebGL.
    expect(hasWebGL()).toBe(false)
    expect(detectWebGL()).toBe('none')
  })
})
