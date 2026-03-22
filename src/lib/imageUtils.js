/**
 * Resize an image file to the given pixel dimensions.
 * Returns a Blob in the same format as the source.
 */
export function resizeImage(file, targetWidth, targetHeight, quality = 0.9) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width  = targetWidth  || img.width
        canvas.height = targetHeight || img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        URL.revokeObjectURL(url)

        // Always preserve the original MIME so extension matches
        const mime = file.type || 'image/jpeg'
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob)
            else reject(new Error('Canvas toBlob returned null — browser may not support this format'))
          },
          mime,
          quality,
        )
      } catch (err) {
        URL.revokeObjectURL(url)
        reject(err)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not load image — file may be corrupt or unsupported'))
    }

    img.src = url
  })
}

/**
 * Convert an image file to a different MIME type (e.g. PNG → JPEG).
 * For JPEG output, fills transparent areas with bgColor.
 */
export function convertImage(file, targetType, bgColor = '#ffffff') {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width  = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')

        // Fill background for JPEG (no transparency support)
        if (targetType === 'image/jpeg') {
          ctx.fillStyle = bgColor
          ctx.fillRect(0, 0, canvas.width, canvas.height)
        }

        ctx.drawImage(img, 0, 0)
        URL.revokeObjectURL(url)

        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob)
            else reject(new Error('Conversion failed — canvas toBlob returned null'))
          },
          targetType,
          targetType === 'image/jpeg' ? 0.92 : undefined, // quality only applies to JPEG
        )
      } catch (err) {
        URL.revokeObjectURL(url)
        reject(err)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not load image — file may be corrupt or unsupported'))
    }

    img.src = url
  })
}

/**
 * Trigger a file download in the browser.
 * Uses a data URL (via FileReader) as primary strategy to bypass the Windows
 * Shell "Not implemented" error that occurs with blob: URLs in Chrome/Windows.
 */
export function downloadBlob(blob, filename) {
  if (!blob) {
    console.error('downloadBlob: blob is null')
    return
  }

  // Strategy 1: msSaveBlob for older Edge / IE
  if (window.navigator && window.navigator.msSaveBlob) {
    window.navigator.msSaveBlob(blob, filename)
    return
  }

  // Strategy 2: Convert to data URL via FileReader.
  // data: URLs bypass the Windows Shell handler that causes "Not implemented"
  // errors when Chrome tries to download blob: URLs on Windows.
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = reader.result   // data:image/png;base64,...
      a.download = filename
      document.body.appendChild(a)
      a.click()
      setTimeout(() => document.body.removeChild(a), 100)
    } catch (err) {
      // Strategy 3: fall back to blob URL opened in new tab
      console.warn('downloadBlob data URL click failed, opening in new tab:', err)
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank')
      setTimeout(() => URL.revokeObjectURL(url), 10000)
    }
  }
  reader.onerror = () => {
    // Strategy 3: FileReader failed, try blob URL in new tab
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }
  reader.readAsDataURL(blob)
}

export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
