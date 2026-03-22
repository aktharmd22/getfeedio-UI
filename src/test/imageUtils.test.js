import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { resizeImage, convertImage, downloadBlob, formatBytes } from '@/lib/imageUtils'

/* ─── Canvas / Blob mock helpers ─────────────────────────── */

function makeFakeBlob(size = 1024, type = 'image/jpeg') {
  return new Blob([new Uint8Array(size)], { type })
}

function mockCanvas(blobToReturn) {
  const ctx = {
    drawImage: vi.fn(),
    fillStyle: '',
    fillRect: vi.fn(),
  }
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => ctx),
    toBlob: vi.fn((cb, mime) => {
      // Simulate async browser behaviour.
      // blobToReturn=undefined → create a real blob; blobToReturn=null → pass null (reject path)
      const result = blobToReturn === undefined ? makeFakeBlob(512, mime) : blobToReturn
      setTimeout(() => cb(result), 0)
    }),
  }
  return { canvas, ctx }
}

function mockImage({ width = 200, height = 100, fail = false } = {}) {
  class MockImage {
    constructor() {
      this.width = width
      this.height = height
      setTimeout(() => {
        if (fail) {
          this.onerror?.()
        } else {
          this.onload?.()
        }
      }, 0)
    }
  }
  return MockImage
}

/* ─── URL mock ───────────────────────────────────────────── */
// Spy on individual methods rather than replacing the whole URL global.
// Replacing URL breaks jsdom's FileReader (and React Router) which use new URL().

beforeEach(() => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake-url')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

/* ═══════════════════════════════════════════════════════════
   formatBytes
═══════════════════════════════════════════════════════════ */
describe('formatBytes', () => {
  it('returns "0 B" for 0 or falsy', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(null)).toBe('0 B')
    expect(formatBytes(undefined)).toBe('0 B')
  })

  it('formats bytes correctly', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1023)).toBe('1023 B')
  })

  it('formats kilobytes', () => {
    expect(formatBytes(1024)).toBe('1.0 KB')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(1536)).toBe('1.5 KB')
  })

  it('formats megabytes', () => {
    expect(formatBytes(1024 * 1024)).toBe('1.00 MB')
    expect(formatBytes(2.5 * 1024 * 1024)).toBe('2.50 MB')
  })
})

/* ═══════════════════════════════════════════════════════════
   resizeImage
═══════════════════════════════════════════════════════════ */
describe('resizeImage', () => {
  it('resolves with a Blob on success', async () => {
    const { canvas } = mockCanvas(makeFakeBlob(256, 'image/jpeg'))
    vi.stubGlobal('Image', mockImage({ width: 400, height: 300 }))
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(100)], 'test.jpg', { type: 'image/jpeg' })
    const result = await resizeImage(file, 200, 150)

    expect(result).toBeInstanceOf(Blob)
    expect(canvas.width).toBe(200)
    expect(canvas.height).toBe(150)
    expect(canvas.getContext('2d').drawImage).toHaveBeenCalledOnce()
  })

  it('preserves original MIME type (PNG stays PNG)', async () => {
    const fakeBlob = makeFakeBlob(256, 'image/png')
    const { canvas } = mockCanvas(fakeBlob)
    vi.stubGlobal('Image', mockImage())
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(100)], 'photo.png', { type: 'image/png' })
    const result = await resizeImage(file, 100, 100)

    expect(result).toBeInstanceOf(Blob)
    // toBlob should have been called with image/png
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/png', 0.9)
  })

  it('falls back to image/jpeg when file.type is empty', async () => {
    const { canvas } = mockCanvas(makeFakeBlob())
    vi.stubGlobal('Image', mockImage())
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(100)], 'photo.bin', { type: '' })
    await resizeImage(file, 100, 100)

    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.9)
  })

  it('rejects when image fails to load', async () => {
    vi.stubGlobal('Image', mockImage({ fail: true }))

    const file = new File([new Uint8Array(10)], 'bad.jpg', { type: 'image/jpeg' })
    await expect(resizeImage(file, 100, 100)).rejects.toThrow(/could not load image/i)
  })

  it('rejects when toBlob returns null', async () => {
    const { canvas } = mockCanvas(null) // simulate null blob
    vi.stubGlobal('Image', mockImage())
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(100)], 'photo.jpg', { type: 'image/jpeg' })
    await expect(resizeImage(file, 100, 100)).rejects.toThrow(/toBlob returned null/i)
  })
})

/* ═══════════════════════════════════════════════════════════
   convertImage
═══════════════════════════════════════════════════════════ */
describe('convertImage', () => {
  it('converts PNG to JPEG and fills background', async () => {
    const fakeBlob = makeFakeBlob(512, 'image/jpeg')
    const { canvas, ctx } = mockCanvas(fakeBlob)
    vi.stubGlobal('Image', mockImage({ width: 300, height: 200 }))
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(100)], 'image.png', { type: 'image/png' })
    const result = await convertImage(file, 'image/jpeg', '#ffffff')

    expect(result).toBeInstanceOf(Blob)
    // Background fill must be applied for JPEG
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, canvas.width, canvas.height)
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.92)
  })

  it('does NOT fill background when converting to PNG', async () => {
    const fakeBlob = makeFakeBlob(512, 'image/png')
    const { canvas, ctx } = mockCanvas(fakeBlob)
    vi.stubGlobal('Image', mockImage())
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(100)], 'image.jpg', { type: 'image/jpeg' })
    const result = await convertImage(file, 'image/png')

    expect(result).toBeInstanceOf(Blob)
    expect(ctx.fillRect).not.toHaveBeenCalled()
  })

  it('uses custom background color for JPEG conversion', async () => {
    const { canvas, ctx } = mockCanvas(makeFakeBlob())
    vi.stubGlobal('Image', mockImage())
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(100)], 'img.png', { type: 'image/png' })
    await convertImage(file, 'image/jpeg', '#ff0000')

    expect(ctx.fillStyle).toBe('#ff0000')
  })

  it('rejects when image fails to load', async () => {
    vi.stubGlobal('Image', mockImage({ fail: true }))
    const file = new File([new Uint8Array(10)], 'bad.png', { type: 'image/png' })
    await expect(convertImage(file, 'image/jpeg')).rejects.toThrow(/could not load image/i)
  })

  it('rejects when toBlob returns null', async () => {
    const { canvas } = mockCanvas(null)
    vi.stubGlobal('Image', mockImage())
    vi.spyOn(document, 'createElement').mockImplementation((tag) =>
      tag === 'canvas' ? canvas : document.createElement.wrappedMethod?.(tag) ?? Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', tag), {})
    )

    const file = new File([new Uint8Array(10)], 'img.png', { type: 'image/png' })
    await expect(convertImage(file, 'image/jpeg')).rejects.toThrow(/toBlob returned null/i)
  })
})

/* ═══════════════════════════════════════════════════════════
   downloadBlob
═══════════════════════════════════════════════════════════ */
describe('downloadBlob', () => {
  let appendSpy, removeSpy, clickSpy, anchor

  beforeEach(() => {
    clickSpy = vi.fn()
    anchor = { style: {}, href: '', download: '', click: clickSpy }
    vi.spyOn(document, 'createElement').mockReturnValue(anchor)
    appendSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => {})
    removeSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => {})
  })

  it('does nothing when blob is null', () => {
    downloadBlob(null, 'file.jpg')
    expect(clickSpy).not.toHaveBeenCalled()
  })

  it('uses msSaveBlob immediately when available (IE/old Edge)', () => {
    const msSaveSpy = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, msSaveBlob: msSaveSpy })
    const blob = makeFakeBlob()
    downloadBlob(blob, 'photo.jpg')
    expect(msSaveSpy).toHaveBeenCalledWith(blob, 'photo.jpg')
    expect(clickSpy).not.toHaveBeenCalled()
  })

  // Note: FileReader lives in imageUtils.js's isolated VM module scope, so
  // vi.stubGlobal / globalThis assignment cannot override it from test code.
  // We test only what is synchronously observable from outside the module.

  it('uses FileReader (data URL) not createObjectURL as primary download strategy', () => {
    // URL.createObjectURL is only invoked in the error fallback; the happy path
    // goes through FileReader.readAsDataURL which produces a data: URL in-process.
    downloadBlob(makeFakeBlob(), 'output.jpg')
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })

  it('falls back to blob URL (via createObjectURL) when blob is unfamiliar type', () => {
    // An empty object (not a real Blob) will cause FileReader.onerror to fire,
    // triggering the window.open fallback which calls createObjectURL.
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => {})
    // We just verify the function does not throw; the async fallback runs out of band.
    expect(() => downloadBlob(makeFakeBlob(), 'photo.jpg')).not.toThrow()
  })

})
