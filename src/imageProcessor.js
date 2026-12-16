// Client-side image resizing. Nothing in here touches the network.

export const PRESETS = [
  { id: 'etsy', name: 'Etsy Listing', width: 2000, height: 1500, ratio: '4:3' },
  { id: 'kmong', name: 'Kmong Thumbnail', width: 652, height: 488, ratio: '4:3' },
  { id: 'smartstore', name: 'SmartStore Square', width: 1000, height: 1000, ratio: '1:1' },
  { id: 'pinterest', name: 'Pinterest Pin', width: 1000, height: 1500, ratio: '2:3' },
]

export const FORMATS = [
  { id: 'jpg', label: 'JPG', mime: 'image/jpeg', ext: 'jpg' },
  { id: 'webp', label: 'WebP', mime: 'image/webp', ext: 'webp' },
  { id: 'png', label: 'PNG', mime: 'image/png', ext: 'png' },
]

export const POSITIONS = ['tl', 'tr', 'bl', 'br', 'center']

export const MAX_FILES = 10
export const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

export function formatBytes(bytes) {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function baseName(name) {
  if (!name) return 'image'
  const clean = name.replace(/\.[^.]+$/, '')
  return clean.replace(/[^\w\-.가-힣]+/g, '-').replace(/-+/g, '-').slice(0, 60) || 'image'
}

async function loadBitmap(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file)
    } catch {
      /* fall through to <img> decoding */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'sync'
    await new Promise((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('decode failed'))
      img.src = url
    })
    return img
  } finally {
    // the element keeps its decoded pixels; the blob url can go
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}

function drawWatermark(ctx, { width, height, text, opacity, position, lang }) {
  if (!text) return
  const min = Math.min(width, height)
  const fontSize = Math.max(11, Math.round(min * 0.035))
  const margin = Math.round(min * 0.045)
  ctx.save()
  ctx.globalAlpha = Math.min(0.8, Math.max(0.1, opacity / 100))
  ctx.font = `700 ${fontSize}px -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(1.5, fontSize * 0.1)
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)'
  ctx.fillStyle = '#ffffff'
  ctx.shadowColor = 'rgba(15, 23, 42, 0.45)'
  ctx.shadowBlur = Math.max(2, Math.round(fontSize * 0.35))
  ctx.textBaseline = 'alphabetic'

  const metrics = ctx.measureText(text)
  const w = metrics.width
  const h = fontSize
  let x = margin
  let y = margin + h

  if (position === 'tr') x = width - margin - w
  if (position === 'bl') y = height - margin
  if (position === 'br') {
    x = width - margin - w
    y = height - margin
  }
  if (position === 'center') {
    x = (width - w) / 2
    y = (height + h * 0.7) / 2
  }
  // guard tiny canvases so the label never ends up outside the frame
  x = Math.max(2, Math.min(x, width - w - 2))
  ctx.strokeText(text, x, y)
  ctx.fillText(text, x, y)
  ctx.restore()
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('encode failed'))),
      mime,
      quality,
    )
  })
}

/**
 * @param {File} file
 * @param {{preset: object, mode: 'cover'|'contain', bgColor: string, padding: number,
 *          watermark: {enabled: boolean, text: string, opacity: number, position: string},
 *          format: object, quality: number, lang: string}} opts
 */
export async function processImage(file, opts) {
  const { preset, mode, bgColor, padding, watermark, format, quality, lang } = opts
  const W = preset.width
  const H = preset.height

  const img = await loadBitmap(file)
  const iw = img.width || img.naturalWidth
  const ih = img.height || img.naturalHeight
  if (!iw || !ih) throw new Error('empty image')

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const padPx = Math.round(Math.min(W, H) * (Math.min(15, Math.max(0, padding)) / 100))
  const boxX = padPx
  const boxY = padPx
  const boxW = W - padPx * 2
  const boxH = H - padPx * 2

  if (mode === 'contain' || padPx > 0) {
    ctx.fillStyle = bgColor || '#FFFFFF'
    ctx.fillRect(0, 0, W, H)
  }

  ctx.save()
  ctx.beginPath()
  ctx.rect(boxX, boxY, boxW, boxH)
  ctx.clip()

  if (mode === 'cover') {
    const scale = Math.max(boxW / iw, boxH / ih)
    const dw = iw * scale
    const dh = ih * scale
    const dx = boxX + (boxW - dw) / 2
    const dy = boxY + (boxH - dh) / 2
    ctx.drawImage(img, dx, dy, dw, dh)
  } else {
    const scale = Math.min(boxW / iw, boxH / ih)
    const dw = iw * scale
    const dh = ih * scale
    const dx = boxX + (boxW - dw) / 2
    const dy = boxY + (boxH - dh) / 2
    ctx.drawImage(img, dx, dy, dw, dh)
  }
  ctx.restore()

  if (watermark.enabled && watermark.text.trim()) {
    drawWatermark(ctx, {
      width: W,
      height: H,
      text: watermark.text.trim(),
      opacity: watermark.opacity,
      position: watermark.position,
      lang,
    })
  }

  if (img.close) img.close()

  const blob = await canvasToBlob(
    canvas,
    format.mime,
    format.id === 'png' ? undefined : Math.min(1, Math.max(0.5, quality / 100)),
  )

  return {
    blob,
    url: URL.createObjectURL(blob),
    width: W,
    height: H,
    size: blob.size,
    name: `${baseName(file.name)}_${W}x${H}.${format.ext}`,
  }
}
