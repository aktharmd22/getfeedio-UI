/**
 * Image tools integration tests.
 *
 * Strategy:
 *  - imageUtils (resizeImage, convertImage, downloadBlob) are fully mocked
 *    so we test only the React component layer.
 *  - ImageCompressor does inline canvas work; we test its UI state only.
 *  - imageUtils.js unit tests cover all canvas/blob edge-cases separately.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

/* ── Global mocks ───────────────────────────────────────── */

vi.mock('@/hooks/useToolUsage', () => ({
  useToolUsage: () => ({
    showUpgrade: false,
    closeUpgrade: vi.fn(),
    tier: 'free',
    limit: 20,
    recordUsage: vi.fn().mockResolvedValue(true),
  }),
}))

vi.mock('@/components/tools/ToolWrapper', () => ({
  default: ({ children }) => <div data-testid="tool-wrapper">{children}</div>,
}))

vi.mock('@/components/ui/UpgradeModal', () => ({
  UpgradeModal: () => null,
}))

const mockDownloadBlob = vi.fn()
const mockResizeImage  = vi.fn()
const mockConvertImage = vi.fn()

vi.mock('@/lib/imageUtils', () => ({
  resizeImage:  (...a) => mockResizeImage(...a),
  convertImage: (...a) => mockConvertImage(...a),
  downloadBlob: (...a) => mockDownloadBlob(...a),
  formatBytes:  (b) => `${b} B`,
}))

/* ── Helpers ─────────────────────────────────────────────── */

function makeFile(name = 'img.png', type = 'image/png', size = 1024) {
  return new File([new Uint8Array(size)], name, { type })
}
function makeBlob(type = 'image/jpeg') {
  return new Blob([new Uint8Array(256)], { type })
}
function Wrapper({ children }) {
  return <MemoryRouter>{children}</MemoryRouter>
}

// Provide a fake Image that fires onload immediately
function stubImage({ w = 200, h = 100, fail = false } = {}) {
  vi.stubGlobal('Image', class {
    constructor() {
      this.width = w; this.height = h
      setTimeout(() => fail ? this.onerror?.() : this.onload?.(), 0)
    }
    set src(_) {}
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  // Spy on static URL methods without replacing the URL constructor
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

/* ══════════════════════════════════════════════════════════
   FileDropzone
══════════════════════════════════════════════════════════ */
describe('FileDropzone', () => {
  async function getDropzone() {
    const mod = await import('@/components/ui/FileDropzone')
    return mod.default
  }

  it('renders label and privacy note', async () => {
    const FileDropzone = await getDropzone()
    render(<FileDropzone accept="image/*" onFile={vi.fn()} label="Drop image here" />)
    expect(screen.getByText('Drop image here')).toBeTruthy()
    expect(screen.getByText(/never uploaded/i)).toBeTruthy()
  })

  it('calls onFile with valid image file', async () => {
    const FileDropzone = await getDropzone()
    const onFile = vi.fn()
    render(<FileDropzone accept="image/png,image/jpeg" onFile={onFile} label="Upload" />)
    const input = document.querySelector('input[type="file"]')
    const file = makeFile('photo.png', 'image/png')
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } })
    })
    expect(onFile).toHaveBeenCalledWith(file)
  })

  it('shows error and does NOT call onFile for wrong MIME', async () => {
    const FileDropzone = await getDropzone()
    const onFile = vi.fn()
    render(<FileDropzone accept="image/png" onFile={onFile} label="Upload" />)
    const input = document.querySelector('input[type="file"]')
    const pdfFile = new File(['data'], 'doc.pdf', { type: 'application/pdf' })
    await act(async () => {
      fireEvent.change(input, { target: { files: [pdfFile] } })
    })
    expect(onFile).not.toHaveBeenCalled()
    expect(screen.getByText(/unsupported file type/i)).toBeTruthy()
  })

  it('shows error for file over 20 MB', async () => {
    const FileDropzone = await getDropzone()
    const onFile = vi.fn()
    render(<FileDropzone accept="image/*" onFile={onFile} label="Upload" />)
    const input = document.querySelector('input[type="file"]')
    const bigFile = new File([new Uint8Array(21 * 1024 * 1024)], 'big.png', { type: 'image/png' })
    await act(async () => {
      fireEvent.change(input, { target: { files: [bigFile] } })
    })
    expect(onFile).not.toHaveBeenCalled()
    expect(screen.getByText(/too large/i)).toBeTruthy()
  })

  it('shows error when drop has no files (Windows drag error path)', async () => {
    const FileDropzone = await getDropzone()
    const onFile = vi.fn()
    render(<FileDropzone accept="image/*" onFile={onFile} label="Upload" />)

    // Find the drop target (the outer div with onDrop)
    const dropzone = document.querySelector('[data-placeholder], div[style]') || screen.getByText('Upload').closest('div').parentElement

    const dropEvent = new Event('drop', { bubbles: true })
    Object.defineProperty(dropEvent, 'dataTransfer', { value: { files: [] } })
    await act(async () => { fireEvent(dropzone, dropEvent) })

    expect(onFile).not.toHaveBeenCalled()
    expect(screen.getByText(/could not read dropped file/i)).toBeTruthy()
  })

  it('dismisses error when × is clicked', async () => {
    const FileDropzone = await getDropzone()
    render(<FileDropzone accept="image/png" onFile={vi.fn()} label="Upload" />)
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] } })
    })
    expect(screen.getByText(/unsupported/i)).toBeTruthy()
    fireEvent.click(screen.getByText('×'))
    expect(screen.queryByText(/unsupported/i)).toBeNull()
  })
})

/* ══════════════════════════════════════════════════════════
   ImageResizer
══════════════════════════════════════════════════════════ */
describe('ImageResizer', () => {
  async function mount() {
    const { default: ImageResizer } = await import('@/pages/tools/ImageResizer')
    return render(<Wrapper><ImageResizer /></Wrapper>)
  }

  it('shows dropzone initially', async () => {
    await mount()
    expect(screen.getByText(/drop an image/i)).toBeTruthy()
  })

  it('shows resize controls after file selected', async () => {
    await mount()
    stubImage({ w: 800, h: 600 })
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('photo.jpg', 'image/jpeg')] } })
      await new Promise(r => setTimeout(r, 30))
    })
    expect(screen.getByText(/pixels/i)).toBeTruthy()
    expect(screen.getByText(/percentage/i)).toBeTruthy()
    expect(screen.getByText(/lock aspect ratio/i)).toBeTruthy()
  })

  it('calls resizeImage then downloadBlob on button click', async () => {
    mockResizeImage.mockResolvedValue(makeBlob())
    await mount()
    stubImage({ w: 400, h: 300 })
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('img.jpg', 'image/jpeg')] } })
      await new Promise(r => setTimeout(r, 30))
    })
    await act(async () => {
      fireEvent.click(screen.getByText(/download resized image/i))
    })
    await waitFor(() => expect(mockResizeImage).toHaveBeenCalled())
    await waitFor(() => expect(mockDownloadBlob).toHaveBeenCalled())
  })

  it('shows alert when resizeImage rejects', async () => {
    mockResizeImage.mockRejectedValue(new Error('Canvas error'))
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    await mount()
    stubImage({ w: 100, h: 100 })
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile()] } })
      await new Promise(r => setTimeout(r, 30))
    })
    await act(async () => { fireEvent.click(screen.getByText(/download resized image/i)) })
    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith(expect.stringMatching(/failed to resize/i)))
    expect(mockDownloadBlob).not.toHaveBeenCalled()
  })

  it('allows changing mode to percentage', async () => {
    await mount()
    stubImage()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile()] } })
      await new Promise(r => setTimeout(r, 30))
    })
    fireEvent.click(screen.getByText(/percentage/i))
    expect(screen.getByLabelText ? screen.queryByText(/scale/i) : screen.queryByText(/scale/i)).toBeTruthy()
  })
})

/* ══════════════════════════════════════════════════════════
   ImageCompressor  (inline canvas — test UI only)
══════════════════════════════════════════════════════════ */
describe('ImageCompressor', () => {
  async function mount() {
    const { default: ImageCompressor } = await import('@/pages/tools/ImageCompressor')
    return render(<Wrapper><ImageCompressor /></Wrapper>)
  }

  it('shows dropzone initially', async () => {
    await mount()
    expect(screen.getByText(/drop jpg, png/i)).toBeTruthy()
  })

  it('shows quality slider and compress button after file selected', async () => {
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('photo.jpg', 'image/jpeg')] } })
    })
    expect(screen.getByText('Quality')).toBeTruthy()
    expect(screen.getByText(/compress image/i)).toBeTruthy()
  })

  it('shows "Change image" button to reset', async () => {
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('a.jpg', 'image/jpeg')] } })
    })
    expect(screen.getByText(/change image/i)).toBeTruthy()
    fireEvent.click(screen.getByText(/change image/i))
    expect(screen.getByText(/drop jpg, png/i)).toBeTruthy()
  })

  it('quality slider updates displayed percentage', async () => {
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('a.jpg', 'image/jpeg')] } })
    })
    const slider = document.querySelector('input[type="range"]')
    fireEvent.change(slider, { target: { value: '50' } })
    expect(screen.getByText('50%')).toBeTruthy()
  })
})

/* ══════════════════════════════════════════════════════════
   PngToJpg
══════════════════════════════════════════════════════════ */
describe('PngToJpg', () => {
  async function mount() {
    const { default: PngToJpg } = await import('@/pages/tools/PngToJpg')
    return render(<Wrapper><PngToJpg /></Wrapper>)
  }

  it('shows dropzone initially', async () => {
    await mount()
    expect(screen.getByText(/drop a png/i)).toBeTruthy()
  })

  it('shows convert button after file selected', async () => {
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('img.png', 'image/png')] } })
    })
    expect(screen.getByText(/convert to jpg/i)).toBeTruthy()
  })

  it('calls convertImage with image/jpeg and shows download', async () => {
    mockConvertImage.mockResolvedValue(makeBlob('image/jpeg'))
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('logo.png', 'image/png')] } })
    })
    await act(async () => { fireEvent.click(screen.getByText(/convert to jpg/i)) })

    await waitFor(() => expect(mockConvertImage).toHaveBeenCalledWith(
      expect.any(File), 'image/jpeg', expect.any(String)
    ))
    await waitFor(() => expect(screen.getByText(/download jpg/i)).toBeTruthy())
  })

  it('downloadBlob is called with .jpg extension', async () => {
    mockConvertImage.mockResolvedValue(makeBlob('image/jpeg'))
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('banner.png', 'image/png')] } })
    })
    await act(async () => { fireEvent.click(screen.getByText(/convert to jpg/i)) })
    await waitFor(() => screen.getByText(/download jpg/i))
    fireEvent.click(screen.getByText(/download jpg/i))
    expect(mockDownloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'banner.jpg')
  })

  it('shows alert when conversion fails', async () => {
    mockConvertImage.mockRejectedValue(new Error('Canvas toBlob returned null'))
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile()] } })
    })
    await act(async () => { fireEvent.click(screen.getByText(/convert to jpg/i)) })
    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith(expect.stringMatching(/conversion failed/i)))
    expect(mockDownloadBlob).not.toHaveBeenCalled()
  })
})

/* ══════════════════════════════════════════════════════════
   JpgToPng
══════════════════════════════════════════════════════════ */
describe('JpgToPng', () => {
  async function mount() {
    const { default: JpgToPng } = await import('@/pages/tools/JpgToPng')
    return render(<Wrapper><JpgToPng /></Wrapper>)
  }

  it('shows dropzone initially', async () => {
    await mount()
    expect(screen.getByText(/drop a jpg/i)).toBeTruthy()
  })

  it('calls convertImage with image/png', async () => {
    mockConvertImage.mockResolvedValue(makeBlob('image/png'))
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('shot.jpg', 'image/jpeg')] } })
    })
    await act(async () => { fireEvent.click(screen.getByText(/convert to png/i)) })
    await waitFor(() => expect(mockConvertImage).toHaveBeenCalledWith(expect.any(File), 'image/png'))
  })

  it('downloadBlob called with .png extension', async () => {
    mockConvertImage.mockResolvedValue(makeBlob('image/png'))
    await mount()
    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('photo.jpg', 'image/jpeg')] } })
    })
    await act(async () => { fireEvent.click(screen.getByText(/convert to png/i)) })
    await waitFor(() => screen.getByText(/download png/i))
    fireEvent.click(screen.getByText(/download png/i))
    expect(mockDownloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'photo.png')
  })
})

/* ══════════════════════════════════════════════════════════
   ImageToBase64
══════════════════════════════════════════════════════════ */
describe('ImageToBase64', () => {
  it('converts file to base64 data URI via FileReader', async () => {
    const { default: ImageToBase64 } = await import('@/pages/tools/ImageToBase64')
    render(<Wrapper><ImageToBase64 /></Wrapper>)

    const DATA_URI = 'data:image/png;base64,iVBORw0KGgo='
    vi.stubGlobal('FileReader', vi.fn().mockImplementation(function () {
      this.result = ''
      this.readAsDataURL = () => {
        this.result = DATA_URI
        setTimeout(() => this.onload?.({ target: this }), 0)
      }
    }))

    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('img.png', 'image/png')] } })
      await new Promise(r => setTimeout(r, 50))
    })

    await waitFor(() => {
      const textarea = document.querySelector('textarea')
      expect(textarea?.value).toContain(DATA_URI)
    })
  })

  it('shows raw base64 mode when toggled', async () => {
    const { default: ImageToBase64 } = await import('@/pages/tools/ImageToBase64')
    render(<Wrapper><ImageToBase64 /></Wrapper>)

    const DATA_URI = 'data:image/png;base64,abc123def456'
    vi.stubGlobal('FileReader', vi.fn().mockImplementation(function () {
      this.result = ''
      this.readAsDataURL = () => {
        this.result = DATA_URI
        setTimeout(() => this.onload?.({ target: this }), 0)
      }
    }))

    const input = document.querySelector('input[type="file"]')
    await act(async () => {
      fireEvent.change(input, { target: { files: [makeFile('img.png', 'image/png')] } })
      await new Promise(r => setTimeout(r, 50))
    })

    await waitFor(() => screen.getByText(/raw base64/i))
    fireEvent.click(screen.getByText(/raw base64/i))

    const textarea = document.querySelector('textarea')
    // Raw base64 should NOT contain the data: prefix
    expect(textarea?.value).not.toContain('data:')
    expect(textarea?.value).toBe('abc123def456')
  })
})
