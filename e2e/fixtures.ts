import { test as base, expect, type Locator, type Page } from '@playwright/test'

/**
 * Every test fails if the page logs a console error or throws, so broken pages can't pass quietly.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('pageerror', (error) => errors.push(error.message))
      await use(errors)
      expect(errors, 'console errors on the page').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** The value shown right under a readout label. */
export function readout(page: Page, label: string): Locator {
  return page.getByText(label, { exact: true }).locator('xpath=following-sibling::*[1]')
}

/** Makes the browser act as if it has no WebGL, like an old phone or a locked-down computer. */
export async function disableWebGL(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      options?: unknown,
    ) {
      if (type.startsWith('webgl') || type === 'experimental-webgl') return null
      return original.call(this, type, options)
    } as typeof original
  })
}

/**
 * Headless Chrome draws WebGL in software (SwiftShader), which the site rightly treats as too slow for 3D.
 * This hides the renderer name and the slow-mode flag, so the site believes a graphics card is present
 * and the 3D path can be tested.
 */
export async function pretendGraphicsCard(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      options?: unknown,
    ) {
      if (options && typeof options === 'object' && 'failIfMajorPerformanceCaveat' in options) {
        const { failIfMajorPerformanceCaveat: _ignored, ...rest } = options as Record<string, unknown>
        return originalGetContext.call(this, type, rest)
      }
      return originalGetContext.call(this, type, options)
    } as typeof originalGetContext
    for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      // A loose function type: the real getExtension has one overload per extension name.
      const originalGetExtension = proto.getExtension as (this: unknown, name: string) => unknown
      proto.getExtension = function (this: unknown, name: string) {
        return name === 'WEBGL_debug_renderer_info' ? null : originalGetExtension.call(this, name)
      } as typeof proto.getExtension
    }
  })
}
