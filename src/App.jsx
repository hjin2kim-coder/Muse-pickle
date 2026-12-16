import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ACCEPTED,
  CROP_ANCHORS,
  CROP_ANCHOR_DEFAULT,
  CUSTOM_DEFAULT,
  CUSTOM_ID,
  CUSTOM_MAX,
  CUSTOM_MIN,
  FORMATS,
  MAX_FILES,
  POSITIONS,
  PRESETS,
  clampDim,
  customPreset,
  formatBytes,
  outputFileName,
  processImage,
  ratioLabel,
} from './imageProcessor'
import { LANGS, makeT } from './i18n'
import { AdSlot, useGoogleAnalytics } from './monetization'

const SHOP_URL = 'https://www.etsy.com/shop/PangyoPaperCo'

const checkerStyle = {
  backgroundImage:
    'linear-gradient(45deg,#f1f5f9 25%,transparent 25%),linear-gradient(-45deg,#f1f5f9 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#f1f5f9 75%),linear-gradient(-45deg,transparent 75%,#f1f5f9 75%)',
  backgroundSize: '14px 14px',
  backgroundPosition: '0 0,0 7px,7px -7px,-7px 0px',
}

function triggerDownload(url, name) {
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function LockIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <rect x="4.5" y="9" width="11" height="7.5" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7 9V6.8a3 3 0 0 1 6 0V9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function LogoMark() {
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-indigo-700 shadow-sm sm:h-9 sm:w-9 sm:rounded-xl">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] sm:h-5 sm:w-5" fill="none" aria-hidden="true">
        <path
          d="M5 9h11.5L13.5 6M19 15H7.5L10.5 18"
          stroke="white"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

function Header({ t, lang, setLang }) {
  return (
    <header className="sticky top-0 z-20 border-b border-ink-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <LogoMark />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-extrabold tracking-tight text-ink-900 sm:text-base">
            Seller<span className="text-indigo-700">Resize</span>
          </h1>
          <p className="hidden text-[11px] text-ink-400 sm:block">{t('tagline')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="seg w-[104px] p-1" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                aria-pressed={lang === l.id}
                className={`seg-btn ${lang === l.id ? 'seg-btn-active' : 'hover:text-ink-700'}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-indigo-100 bg-indigo-50/60">
        <p className="mx-auto flex max-w-6xl items-start justify-center gap-1.5 px-3 py-1.5 text-center text-[10.5px] font-medium leading-snug text-indigo-700 sm:items-center sm:px-4 sm:text-[11px]">
          <span className="mt-px shrink-0">
            <LockIcon />
          </span>
          <span>{t('badge')}</span>
        </p>
      </div>
    </header>
  )
}

function Uploader({ t, items, onAdd, onRemove, onClear, notice }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleFiles = useCallback(
    (fileList) => {
      const picked = Array.from(fileList || []).filter(
        (f) => ACCEPTED.includes(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name),
      )
      if (picked.length) onAdd(picked)
    },
    [onAdd],
  )

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <span className="section-label">{t('step1')}</span>
        <span className="text-[11px] font-medium text-ink-400">
          {t('countLabel', { n: items.length })}
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFiles(e.dataTransfer?.files)
        }}
        className={`cursor-pointer rounded-xl border-2 border-dashed px-3 py-5 text-center transition sm:px-4 sm:py-6 ${
          dragging
            ? 'border-indigo-500 bg-indigo-50/70'
            : 'border-ink-200 bg-ink-50/60 hover:border-indigo-300 hover:bg-indigo-50/40'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="mx-auto mb-2 h-6 w-6 text-indigo-600"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 16V5m0 0L8 9m4-4 4 4M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-[13px] font-semibold leading-snug text-ink-800 sm:text-sm">
          {t('dropTitle')}
        </p>
        <p className="mt-1 text-[11px] text-ink-400">{t('dropHint')}</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          data-testid="file-input"
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {notice ? <p className="mt-2 text-[11px] font-medium text-amber-600">{notice}</p> : null}

      {items.length > 0 && (
        <div className="mt-3">
          <ul className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {items.map((it) => (
              <li key={it.id} className="group relative">
                <div
                  className="aspect-square overflow-hidden rounded-lg border border-ink-200"
                  style={checkerStyle}
                >
                  <img
                    src={it.srcUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(it.id)}
                  aria-label={t('remove')}
                  title={t('remove')}
                  className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border border-ink-200 bg-white text-ink-500 shadow-sm transition hover:border-rose-300 hover:text-rose-600"
                >
                  <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
                    <path
                      d="M2 2l8 8M10 2l-8 8"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onClear}
            className="mt-1.5 inline-flex min-h-[2.5rem] items-center text-xs font-semibold text-ink-400 underline-offset-2 hover:text-rose-600 hover:underline"
          >
            {t('clearAll')}
          </button>
        </div>
      )}
    </div>
  )
}

function PresetPicker({ t, presetId, setPresetId, customW, customH, onCustomSize }) {
  const customActive = presetId === CUSTOM_ID
  return (
    <div>
      <span className="section-label">{t('step2')}</span>
      <div className="mt-2 grid grid-cols-2 gap-1.5 sm:gap-2">
        {PRESETS.map((p) => {
          const active = p.id === presetId
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPresetId(p.id)}
              aria-pressed={active}
              className={`min-h-[3.25rem] rounded-xl border px-2.5 py-2.5 text-left transition sm:px-3 ${
                active
                  ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600'
                  : 'border-ink-200 bg-white hover:border-ink-300 hover:bg-ink-50'
              }`}
            >
              <span
                className={`block text-[11.5px] font-bold leading-tight sm:text-xs ${
                  active ? 'text-indigo-800' : 'text-ink-800'
                }`}
              >
                {p.name}
              </span>
              <span className="mt-0.5 block text-[10.5px] tabular-nums text-ink-400 sm:text-[11px]">
                {p.width}×{p.height} · {p.ratio}
              </span>
            </button>
          )
        })}
      </div>

      <CustomPresetCard
        t={t}
        active={customActive}
        width={customW}
        height={customH}
        onSelect={() => setPresetId(CUSTOM_ID)}
        onApply={onCustomSize}
      />
    </div>
  )
}

function CustomPresetCard({ t, active, width, height, onSelect, onApply }) {
  // Text is kept as typed so a half-finished number is never rewritten mid-keystroke;
  // only in-range values are committed to the canvas.
  const [draft, setDraft] = useState({ w: String(width), h: String(height) })

  const edit = (key, value) => {
    const next = { ...draft, [key]: value }
    setDraft(next)
    const w = clampDim(next.w)
    const h = clampDim(next.h)
    if (w && h) onApply(w, h)
  }

  const snap = () => {
    setDraft({ w: String(width), h: String(height) })
  }

  return (
    <div
      className={`mt-1.5 rounded-xl border transition ${
        active
          ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
          : 'border-dashed border-ink-300 bg-white'
      }`}
    >
      <div className="flex items-center gap-1.5 px-2.5 py-2">
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={active}
          className="flex min-h-[2.25rem] min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border ${
              active
                ? 'border-indigo-600 bg-white text-indigo-700'
                : 'border-ink-200 bg-ink-50 text-ink-400'
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path
                d="M2.5 5.5V2.5H5.5M10.5 2.5h3v3M13.5 10.5v3h-3M5.5 13.5h-3v-3"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="min-w-0">
            <span
              className={`block text-[11.5px] font-bold leading-tight sm:text-xs ${
                active ? 'text-indigo-800' : 'text-ink-800'
              }`}
            >
              {t('customTitle')}
            </span>
            <span className="mt-0.5 block truncate text-[10.5px] tabular-nums text-ink-400 sm:text-[11px]">
              {active ? `${width}×${height} · ${ratioLabel(width, height)}` : t('customSub')}
            </span>
          </span>
        </button>
        {active ? (
          <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-indigo-700 ring-1 ring-indigo-200">
            {ratioLabel(width, height)}
          </span>
        ) : null}
      </div>

      {active ? (
        <div className="border-t border-indigo-100 px-2.5 py-2.5">
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-semibold text-ink-500">
                {t('customWidth')}
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={CUSTOM_MIN}
                max={CUSTOM_MAX}
                step="1"
                value={draft.w}
                onChange={(e) => edit('w', e.target.value)}
                onBlur={snap}
                aria-label={t('customWidth')}
                data-testid="custom-width"
                className="field tabular-nums"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-semibold text-ink-500">
                {t('customHeight')}
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={CUSTOM_MIN}
                max={CUSTOM_MAX}
                step="1"
                value={draft.h}
                onChange={(e) => edit('h', e.target.value)}
                onBlur={snap}
                aria-label={t('customHeight')}
                data-testid="custom-height"
                className="field tabular-nums"
              />
            </label>
          </div>
          <p className="mt-1.5 text-[10.5px] text-ink-400">{t('customHint')}</p>
        </div>
      ) : null}
    </div>
  )
}

function FitControls({
  t,
  mode,
  setMode,
  cropAnchor,
  setCropAnchor,
  bgColor,
  setBgColor,
  padding,
  setPadding,
}) {
  return (
    <div>
      <span className="section-label">{t('step3')}</span>
      <div className="seg mt-2" role="group" aria-label={t('step3')}>
        <button
          type="button"
          onClick={() => setMode('cover')}
          aria-pressed={mode === 'cover'}
          className={`seg-btn ${mode === 'cover' ? 'seg-btn-active' : 'hover:text-ink-700'}`}
        >
          {t('cover')}
        </button>
        <button
          type="button"
          onClick={() => setMode('contain')}
          aria-pressed={mode === 'contain'}
          className={`seg-btn ${mode === 'contain' ? 'seg-btn-active' : 'hover:text-ink-700'}`}
        >
          {t('contain')}
        </button>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">
        {mode === 'cover' ? t('coverHint') : t('containHint')}
      </p>

      {mode === 'cover' ? (
        <div className="mt-3 rounded-xl border border-ink-200 bg-ink-50/60 p-2 sm:p-2.5">
          <span className="block text-[11px] font-semibold text-ink-500">{t('cropAnchor')}</span>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5" role="group" aria-label={t('cropAnchor')}>
            {CROP_ANCHORS.map((a) => {
              const active = cropAnchor === a
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => setCropAnchor(a)}
                  aria-pressed={active}
                  data-testid={`crop-${a}`}
                  className={`flex min-h-[2.5rem] flex-col items-center justify-center gap-1 rounded-lg border px-1 py-1.5 text-[10.5px] font-bold leading-tight transition ${
                    active
                      ? 'border-indigo-600 bg-white text-indigo-700 ring-1 ring-indigo-600'
                      : 'border-ink-200 bg-white text-ink-500 hover:border-ink-300'
                  }`}
                >
                  <CropGlyph anchor={a} active={active} />
                  <span className="text-center">{t(`crop-${a}`)}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-400">{t('cropAnchorHint')}</p>
        </div>
      ) : null}

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-ink-500">{t('bgColor')}</span>
          <span className="flex items-center gap-2">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              aria-label={t('bgColor')}
              className="h-8 w-10 cursor-pointer rounded-lg"
            />
            <span className="text-[11px] font-medium uppercase tabular-nums text-ink-500">
              {bgColor}
            </span>
          </span>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-ink-500">
            {t('padding')} <span className="tabular-nums text-indigo-700">{padding}%</span>
          </span>
          <input
            type="range"
            min="0"
            max="15"
            step="1"
            value={padding}
            onChange={(e) => setPadding(Number(e.target.value))}
            className="range mt-2"
            aria-label={t('padding')}
          />
        </label>
      </div>
    </div>
  )
}

function CropGlyph({ anchor, active }) {
  // A little frame with the surviving band filled in, so the choice reads at a glance.
  const bandY = anchor === 'start' ? 1 : anchor === 'end' ? 6 : 3.5
  const bandX = anchor === 'start' ? 1 : anchor === 'end' ? 6 : 3.5
  return (
    <svg viewBox="0 0 14 14" className="h-3.5 w-3.5" aria-hidden="true">
      <rect
        x="0.7"
        y="0.7"
        width="12.6"
        height="12.6"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        opacity={active ? 0.9 : 0.45}
      />
      <rect
        x={bandX}
        y={bandY}
        width="7"
        height="7"
        rx="1.5"
        fill="currentColor"
        opacity={active ? 1 : 0.5}
      />
    </svg>
  )
}

function WatermarkControls({
  t,
  enabled,
  setEnabled,
  text,
  setText,
  opacity,
  setOpacity,
  position,
  setPosition,
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="section-label">{t('step4')}</span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => setEnabled(!enabled)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${
            enabled ? 'bg-indigo-700' : 'bg-ink-200'
          }`}
          aria-label={t('watermarkOn')}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              enabled ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>

      <div className={`mt-2 space-y-3 ${enabled ? '' : 'pointer-events-none opacity-40'}`}>
        <input
          type="text"
          value={text}
          maxLength={60}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('watermarkPlaceholder')}
          aria-label={t('watermarkText')}
          className="field"
        />
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-ink-500">
            {t('opacity')} <span className="tabular-nums text-indigo-700">{opacity}%</span>
          </span>
          <input
            type="range"
            min="10"
            max="80"
            step="5"
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="range"
            aria-label={t('opacity')}
          />
        </label>
        <div>
          <span className="mb-1 block text-[11px] font-semibold text-ink-500">{t('position')}</span>
          <div className="grid grid-cols-5 gap-1.5">
            {POSITIONS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPosition(p)}
                aria-pressed={position === p}
                title={t(`pos-${p}`)}
                aria-label={t(`pos-${p}`)}
                className={`grid h-10 place-items-center rounded-lg border text-[10px] font-semibold transition sm:h-9 ${
                  position === p
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-ink-200 bg-white text-ink-400 hover:border-ink-300'
                }`}
              >
                <span
                  className={`block h-3 w-3 rounded-[2px] ${
                    position === p ? 'bg-indigo-600' : 'bg-ink-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function OutputControls({
  t,
  formatId,
  setFormatId,
  quality,
  setQuality,
  prefix,
  setPrefix,
  nameExample,
}) {
  const isPng = formatId === 'png'
  return (
    <div>
      <span className="section-label">{t('step5')}</span>
      <div className="mt-2 seg" role="group" aria-label={t('format')}>
        {FORMATS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFormatId(f.id)}
            aria-pressed={formatId === f.id}
            className={`seg-btn ${formatId === f.id ? 'seg-btn-active' : 'hover:text-ink-700'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <label className={`mt-3 block ${isPng ? 'opacity-40' : ''}`}>
        <span className="mb-1 block text-[11px] font-semibold text-ink-500">
          {t('quality')}{' '}
          <span className="tabular-nums text-indigo-700">
            {quality}
            {t('qualitySuffix')}
          </span>
        </span>
        <input
          type="range"
          min="70"
          max="100"
          step="1"
          value={quality}
          disabled={isPng}
          onChange={(e) => setQuality(Number(e.target.value))}
          className="range"
          aria-label={t('quality')}
        />
        <span className="mt-1 block text-[10px] text-ink-400">{t('qualityHint')}</span>
      </label>

      <label className="mt-3 block">
        <span className="mb-1 flex items-baseline justify-between gap-2">
          <span className="text-[11px] font-semibold text-ink-500">{t('prefixLabel')}</span>
          <span className="text-[10px] text-ink-400">{t('prefixOptional')}</span>
        </span>
        <input
          type="text"
          value={prefix}
          maxLength={40}
          onChange={(e) => setPrefix(e.target.value)}
          placeholder={t('prefixPlaceholder')}
          aria-label={t('prefixLabel')}
          autoComplete="off"
          spellCheck={false}
          data-testid="prefix-input"
          className="field"
        />
        <span className="mt-1 block break-all text-[10px] leading-relaxed text-ink-400">
          {t('prefixHint')}
        </span>
        <span
          className="mt-1 block break-all rounded-md bg-ink-50 px-1.5 py-1 font-mono text-[10px] text-indigo-700"
          data-testid="prefix-example"
        >
          {nameExample}
        </span>
      </label>
    </div>
  )
}

function ResultCard({ t, item, result, badgeText, outputName }) {
  const savedPct = result && item.srcSize > 0
    ? Math.round((1 - result.size / item.srcSize) * 100)
    : null
  return (
    <article className="card overflow-hidden">
      <div className="relative" style={checkerStyle}>
        {result ? (
          <img src={result.url} alt={result.name} className="block h-36 w-full object-contain sm:h-40" />
        ) : (
          <div className="grid h-36 w-full place-items-center text-[11px] text-ink-400 sm:h-40">
            {t('processing')}
          </div>
        )}
        {badgeText ? (
          <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 shadow-sm">
            {badgeText}
          </span>
        ) : null}
      </div>
      <div className="space-y-2 p-3 sm:p-3.5">
        <p className="truncate text-xs font-semibold text-ink-800" title={result?.name || item.name}>
          {item.name}
        </p>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg bg-ink-50 px-2 py-1.5">
            <p className="font-semibold text-ink-400">{t('original')}</p>
            <p className="mt-0.5 tabular-nums text-ink-600">
              {item.srcW}×{item.srcH}
            </p>
            <p className="tabular-nums text-ink-500">{formatBytes(item.srcSize)}</p>
          </div>
          <div className="rounded-lg bg-indigo-50 px-2 py-1.5">
            <p className="font-semibold text-indigo-500">{t('converted')}</p>
            <p className="mt-0.5 tabular-nums text-indigo-800">
              {result ? `${result.width}×${result.height}` : '—'}
            </p>
            <p className="tabular-nums text-indigo-700">
              {result ? formatBytes(result.size) : '—'}
            </p>
          </div>
        </div>
        {savedPct != null && savedPct > 0 ? (
          <p className="text-[11px] font-semibold text-emerald-600">
            {t('saved', { n: savedPct })}
          </p>
        ) : null}
        <div className="rounded-lg border border-ink-100 bg-white px-2 py-1.5">
          <p className="text-[10px] font-semibold text-ink-400">{t('outputName')}</p>
          <p
            className="mt-0.5 break-all font-mono text-[10.5px] leading-snug text-ink-700"
            title={outputName}
            data-testid="output-name"
          >
            {outputName}
          </p>
        </div>
        <button
          type="button"
          disabled={!result}
          onClick={() => result && triggerDownload(result.url, result.name)}
          className="btn-ghost w-full"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <path
              d="M8 2v8m0 0L5 7m3 3 3-3M3 13h10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {t('download')}
        </button>
      </div>
    </article>
  )
}

function PromoCard({ t }) {
  return (
    <a
      href={SHOP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="card group mt-4 flex items-center gap-3 p-3 transition hover:border-indigo-300 hover:shadow-md sm:p-4"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white sm:h-11 sm:w-11">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M4 8.5 6.2 4h11.6L20 8.5m-16 0v9.5A1.5 1.5 0 0 0 5.5 19.5h13A1.5 1.5 0 0 0 20 18V8.5m-16 0h16M9 12h6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-500">
          {t('promoTag')}
        </p>
        <p className="truncate text-sm font-bold text-ink-900">{t('promoTitle')}</p>
        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-ink-500">
          {t('promoBody')}
        </p>
        <p className="mt-1 text-[11px] font-semibold text-indigo-700 group-hover:underline">
          {t('promoCta')} →
        </p>
      </div>
    </a>
  )
}

async function readImageSize(file) {
  try {
    if (typeof createImageBitmap === 'function') {
      const bmp = await createImageBitmap(file)
      const size = { w: bmp.width, h: bmp.height }
      bmp.close?.()
      return size
    }
  } catch {
    /* fall back below */
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({ w: img.naturalWidth, h: img.naturalHeight })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      resolve({ w: 0, h: 0 })
      URL.revokeObjectURL(url)
    }
    img.src = url
  })
}

export default function App() {
  const [lang, setLang] = useState('ko')
  const t = useMemo(() => makeT(lang), [lang])

  const [items, setItems] = useState([])
  const [presetId, setPresetId] = useState('etsy')
  const [customSize, setCustomSize] = useState(CUSTOM_DEFAULT)
  const [mode, setMode] = useState('cover')
  const [cropAnchor, setCropAnchor] = useState(CROP_ANCHOR_DEFAULT)
  const [bgColor, setBgColor] = useState('#FFFFFF')
  const [padding, setPadding] = useState(0)
  const [wmEnabled, setWmEnabled] = useState(false)
  const [wmText, setWmText] = useState('')
  const [wmOpacity, setWmOpacity] = useState(45)
  const [wmPos, setWmPos] = useState('br')
  const [formatId, setFormatId] = useState('jpg')
  const [quality, setQuality] = useState(90)
  const [prefix, setPrefix] = useState('')

  const [results, setResults] = useState({})
  const [busy, setBusy] = useState(false)
  const [zipping, setZipping] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const resultsRef = useRef({})
  const runIdRef = useRef(0)
  const noticeTimer = useRef(null)

  const activePreset = useMemo(
    () =>
      presetId === CUSTOM_ID
        ? customPreset(customSize.width, customSize.height)
        : PRESETS.find((p) => p.id === presetId) || PRESETS[0],
    [presetId, customSize],
  )
  const activeW = activePreset.width
  const activeH = activePreset.height

  const applyCustomSize = useCallback((width, height) => {
    setCustomSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    )
  }, [])

  // Keep the document language in step with the interface language.
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useGoogleAnalytics()

  const flash = useCallback((msg) => {
    setNotice(msg)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 4000)
  }, [])

  const addFiles = useCallback(
    async (files) => {
      setError('')
      const room = MAX_FILES - items.length
      const accepted = files.slice(0, Math.max(0, room))
      if (files.length > room) flash(t('maxReached'))
      const prepared = []
      for (const file of accepted) {
        const { w, h } = await readImageSize(file)
        prepared.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          name: file.name || t('fileNameMissing'),
          srcSize: file.size,
          srcW: w,
          srcH: h,
          srcUrl: URL.createObjectURL(file),
        })
      }
      if (prepared.length) setItems((prev) => [...prev, ...prepared])
    },
    [items.length, flash, t],
  )

  const removeItem = useCallback((id) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id)
      if (target) setTimeout(() => URL.revokeObjectURL(target.srcUrl), 0)
      return prev.filter((i) => i.id !== id)
    })
  }, [])

  const clearAll = useCallback(() => {
    setItems((prev) => {
      prev.forEach((i) => setTimeout(() => URL.revokeObjectURL(i.srcUrl), 0))
      return []
    })
  }, [])

  // Re-run the conversion whenever an input changes.
  useEffect(() => {
    if (items.length === 0) {
      Object.values(resultsRef.current).forEach((r) => URL.revokeObjectURL(r.url))
      resultsRef.current = {}
      setResults({})
      setBusy(false)
      return undefined
    }
    const runId = ++runIdRef.current
    setBusy(true)
    const timer = setTimeout(async () => {
      const preset = activePreset
      const format = FORMATS.find((f) => f.id === formatId) || FORMATS[0]
      const out = {}
      for (const [position, item] of items.entries()) {
        if (runIdRef.current !== runId) return
        const outputName = outputFileName({
          sourceName: item.name,
          prefix,
          index: position + 1,
          width: preset.width,
          height: preset.height,
          ext: format.ext,
        })
        try {
          out[item.id] = await processImage(item.file, {
            preset,
            mode,
            cropAnchor,
            bgColor,
            padding,
            watermark: {
              enabled: wmEnabled,
              text: wmText,
              opacity: wmOpacity,
              position: wmPos,
            },
            format,
            quality,
            prefix,
            index: position + 1,
            outputName,
          })
        } catch {
          if (runIdRef.current === runId) setError(t('errorLoad', { name: item.name }))
        }
        if (runIdRef.current !== runId) {
          Object.values(out).forEach((r) => URL.revokeObjectURL(r.url))
          return
        }
      }
      if (runIdRef.current !== runId) {
        Object.values(out).forEach((r) => URL.revokeObjectURL(r.url))
        return
      }
      const previous = resultsRef.current
      resultsRef.current = out
      setResults(out)
      setBusy(false)
      // Give React a frame to swap the <img> sources before freeing the old blobs.
      setTimeout(() => Object.values(previous).forEach((r) => URL.revokeObjectURL(r.url)), 1500)
    }, 180)

    return () => {
      clearTimeout(timer)
    }
  }, [items, activePreset, activeW, activeH, mode, cropAnchor, bgColor, padding, wmEnabled, wmText, wmOpacity, wmPos, formatId, quality, prefix])

  const downloadAll = useCallback(async () => {
    const ready = items.map((i) => resultsRef.current[i.id]).filter(Boolean)
    if (!ready.length || zipping) return
    setZipping(true)
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      const used = new Map()
      items.forEach((item) => {
        const res = resultsRef.current[item.id]
        if (!res) return
        let name = res.name
        if (used.has(name)) {
          const n = used.get(name) + 1
          used.set(name, n)
          name = name.replace(/(\.[^.]+)$/, `-${n}$1`)
        } else {
          used.set(name, 1)
        }
        zip.file(name, res.blob)
      })
      const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' })
      const url = URL.createObjectURL(blob)
      triggerDownload(url, `seller-resize_${activePreset.id}_${activeW}x${activeH}_${ready.length}.zip`)
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    } catch {
      setError('ZIP failed')
    } finally {
      setZipping(false)
    }
  }, [items, activePreset, activeW, activeH, zipping])

  const preset = activePreset
  const readyCount = items.filter((i) => results[i.id]).length

  const activeFormat = FORMATS.find((f) => f.id === formatId) || FORMATS[0]
  const previewNameFor = (item, index) =>
    outputFileName({
      sourceName: item ? item.name : 'cover_mockup.png',
      prefix,
      index,
      width: activeW,
      height: activeH,
      ext: activeFormat.ext,
    })
  const nameExample = previewNameFor(items[0], 1)

  return (
    <div className="min-h-screen bg-white">
      <Header t={t} lang={lang} setLang={setLang} />

      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6 lg:py-8">
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(320px,380px)_1fr]">
          {/* Settings */}
          <section className="card h-fit p-3.5 sm:p-5 lg:sticky lg:top-[92px]">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-tight text-ink-900 sm:mb-4">
              <span className="h-4 w-1 rounded-full bg-indigo-700" />
              {t('settings')}
            </h2>
            <div className="space-y-4 sm:space-y-5">
              <Uploader
                t={t}
                items={items}
                onAdd={addFiles}
                onRemove={removeItem}
                onClear={clearAll}
                notice={notice}
              />
              <div className="h-px bg-ink-100" />
              <PresetPicker
                t={t}
                presetId={presetId}
                setPresetId={setPresetId}
                customW={customSize.width}
                customH={customSize.height}
                onCustomSize={applyCustomSize}
              />
              <div className="h-px bg-ink-100" />
              <FitControls
                t={t}
                mode={mode}
                setMode={setMode}
                cropAnchor={cropAnchor}
                setCropAnchor={setCropAnchor}
                bgColor={bgColor}
                setBgColor={setBgColor}
                padding={padding}
                setPadding={setPadding}
              />
              <div className="h-px bg-ink-100" />
              <WatermarkControls
                t={t}
                enabled={wmEnabled}
                setEnabled={setWmEnabled}
                text={wmText}
                setText={setWmText}
                opacity={wmOpacity}
                setOpacity={setWmOpacity}
                position={wmPos}
                setPosition={setWmPos}
              />
              <div className="h-px bg-ink-100" />
              <OutputControls
                t={t}
                formatId={formatId}
                setFormatId={setFormatId}
                quality={quality}
                setQuality={setQuality}
                prefix={prefix}
                setPrefix={setPrefix}
                nameExample={nameExample}
              />
            </div>
          </section>

          {/* Results */}
          <section>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-ink-900">{t('step6')}</h2>
              {preset ? (
                <span className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-ink-600">
                  {preset.name} · {preset.width}×{preset.height}
                </span>
              ) : null}
              <span className="ml-auto text-[11px] font-semibold text-ink-400">
                {busy ? t('processing') : `${readyCount}/${items.length || 0}`}
              </span>
            </div>

            {error ? (
              <p className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
                {error}
              </p>
            ) : null}

            {items.length === 0 ? (
              <div className="card grid place-items-center px-4 py-12 text-center sm:px-6 sm:py-16">
                <svg viewBox="0 0 24 24" className="mb-3 h-8 w-8 text-ink-300" fill="none" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
                  <path d="m6.5 15 3.2-4 2.4 2.8 2-2.2 3.4 3.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p className="text-sm font-bold text-ink-700">{t('emptyTitle')}</p>
                <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-ink-400">{t('emptyBody')}</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {items.map((item, index) => (
                  <ResultCard
                    key={item.id}
                    t={t}
                    item={item}
                    result={results[item.id]}
                    badgeText={results[item.id] ? `${preset.width}×${preset.height}` : ''}
                    outputName={results[item.id]?.name || previewNameFor(item, index + 1)}
                  />
                ))}
              </div>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={downloadAll}
                disabled={readyCount === 0 || zipping}
                className="btn-primary w-full min-h-[3rem] py-3.5 text-sm shadow-sm"
                data-testid="download-all"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
                  <path
                    d="M8 2v8m0 0L5 7m3 3 3-3M2.5 13.5h11"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {zipping ? t('zipping') : t('downloadAllCount', { n: readyCount })}
              </button>
            </div>

            <PromoCard t={t} />
          </section>
        </div>

        <AdSlot t={t} />

        <footer className="mt-8 border-t border-ink-100 pt-4 text-center">
          <p className="text-[11px] text-ink-400">{t('footer')}</p>
        </footer>
      </main>
    </div>
  )
}
