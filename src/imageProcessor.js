// Client-side image resizing. Nothing in here touches the network.

export const PRESETS = [
  { id: 'etsy', name: 'Etsy Listing', width: 2000, height: 1500, ratio: '4:3' },
  { id: 'kmong', name: 'Kmong Thumbnail', width: 652, height: 488, ratio: '4:3' },
  { id: 'smartstore', name: 'SmartStore Square', width: 1000, height: 1000, ratio: '1:1' },
  { id: 'pinterest', name: 'Pinterest Pin', width: 1000, height: 1500, ratio: '2:3' },
  { id: 'instagram', name: 'Instagram Post', width: 1080, height: 1080, ratio: '1:1' },
  { id: 'story', name: 'Instagram Story', width: 1080, height: 1920, ratio: '9:16' },
  { id: 'youtube', name: 'YouTube Thumbnail', width: 1280, height: 720, ratio: '16:9' },
  { id: 'naverblog', name: 'Naver Blog', width: 1000, height: 750, ratio: '4:3' },
]

// Direct size input (Custom W×H)
export const CUSTOM_ID = 'custom'
export const CUSTOM_MIN = 50
export const CUSTOM_MAX = 4096
export const CUSTOM_DEFAULT = { width: 1080, height: 1080 }

export function clampDim(value) {
  const n = Math.round(Number(value))
  if (!Number.isFinite(n)) return null
  if (n < CUSTOM_MIN || n > CUSTOM_MAX) return null
  return n
}

function gcd(a, b) {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y) {
    const t = x % y
    x = y
    y = t
  }
  return x || 1
}

/** "16:9" for near-simple ratios, otherwise a decimal such as "2.33:1". */
export function ratioLabel(width, height) {
  if (!width || !height) return '—'
  const g = gcd(width, height)
  const rw = width / g
  const rh = height / g
  if (rw <= 32 && rh <= 32) return `${rw}:${rh}`
  return `${(width / height).toFixed(2)}:1`
}

export function customPreset(width, height) {
  const w = clampDim(width) ?? CUSTOM_DEFAULT.width
  const h = clampDim(height) ?? CUSTOM_DEFAULT.height
  return { id: CUSTOM_ID, name: 'Custom', width: w, height: h, ratio: ratioLabel(w, h) }
}

export const FORMATS = [
  { id: 'jpg', label: 'JPG', mime: 'image/jpeg', ext: 'jpg' },
  { id: 'webp', label: 'WebP', mime: 'image/webp', ext: 'webp' },
  { id: 'png', label: 'PNG', mime: 'image/png', ext: 'png' },
]

export const POSITIONS = ['tl', 'tr', 'bl', 'br', 'center']

// Crop anchor for "cover" mode: which edge of the photo survives the trim.
// 'start' = top / left, 'center' = middle, 'end' = bottom / right.
export const CROP_ANCHORS = ['start', 'center', 'end']
export const CROP_ANCHOR_DEFAULT = 'center'

/** 0, 0.5 or 1 — the share of the overflow that is cut from the leading edge. */
export function anchorFraction(anchor) {
  if (anchor === 'start') return 0
  if (anchor === 'end') return 1
  return 0.5
}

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

/** Makes a typed prefix safe for every OS: no path characters, no stray separators. */
export function cleanPrefix(prefix) {
  if (!prefix) return ''
  return String(prefix)
    .trim()
    .replace(/[^\w\-.가-힣]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-_.]+|[-_.]+$/g, '')
    .slice(0, 40)
}

/**
 * Output file name for one image.
 * Without a prefix: `{원본명}_{w}x{h}.{ext}` (unchanged behaviour).
 * With a prefix:    `{접두어}_{01}_{w}x{h}.{ext}` — 2-digit order, both for single
 * downloads and for entries inside the ZIP.
 */
export function outputFileName({ sourceName, prefix, index, width, height, ext }) {
  const p = cleanPrefix(prefix)
  if (p) {
    const order = String(Math.max(1, Math.round(Number(index) || 1))).padStart(2, '0')
    return `${p}_${order}_${width}x${height}.${ext}`
  }
  return `${baseName(sourceName)}_${width}x${height}.${ext}`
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
  const alpha = Math.min(0.8, Math.max(0.1, opacity / 100))
  ctx.save()
  ctx.font = `700 ${fontSize}px -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  ctx.textBaseline = 'alphabetic'

  const w = ctx.measureText(text).width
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
  x = Math.max(margin / 2, Math.min(x, width - w - margin / 2))

  // A soft dark plate keeps white text readable on white product photos as well as on dark ones.
  const padX = Math.round(h * 0.5)
  const padY = Math.round(h * 0.3)
  const rx = x - padX
  const ry = y - h - padY
  const rw = w + padX * 2
  const rh = h + padY * 2
  const radius = Math.min(h * 0.3, rh / 2)
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(rx, ry, rw, rh, radius)
  } else {
    ctx.moveTo(rx + radius, ry)
    ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, radius)
    ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, radius)
    ctx.arcTo(rx, ry + rh, rx, ry, radius)
    ctx.arcTo(rx, ry, rx + rw, ry, radius)
    ctx.closePath()
  }
  ctx.fillStyle = `rgba(15, 23, 42, ${(alpha * 0.5).toFixed(3)})`
  ctx.fill()

  ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`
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
 *          cropAnchor: 'start'|'center'|'end', prefix: string, index: number,
 *          outputName: string|undefined,
 *          format: object, quality: number, lang: string}} opts
 */
export async function processImage(file, opts) {
  const {
    preset,
    mode,
    bgColor,
    padding,
    cropAnchor,
    prefix,
    index,
    outputName,
    watermark,
    format,
    quality,
    lang,
  } = opts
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
    // Only the overflowing axis can be anchored: tall photos trim top/bottom,
    // wide photos trim left/right. The other axis has nothing to cut.
    const f = anchorFraction(cropAnchor)
    const dx = boxX - Math.max(0, dw - boxW) * f
    const dy = boxY - Math.max(0, dh - boxH) * f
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
    name:
      outputName ||
      outputFileName({
        sourceName: file.name,
        prefix,
        index,
        width: W,
        height: H,
        ext: format.ext,
      }),
  }
}
