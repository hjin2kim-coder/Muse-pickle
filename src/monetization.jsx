import { useEffect, useRef } from 'react'
import { getIntegrationIds } from './siteConfig'

// Everything here is inert until an ID is filled in siteConfig.js:
// no script is requested, no empty ad box is drawn, and no console error appears.

const GA_SCRIPT_FLAG = 'data-sellerresize-ga'
const ADS_SCRIPT_FLAG = 'data-sellerresize-adsense'

/** Loads gtag.js and sends one page_view when a GA4 measurement ID is configured. */
export function useGoogleAnalytics() {
  const { gaId } = getIntegrationIds()

  useEffect(() => {
    if (!gaId || typeof document === 'undefined') return
    if (document.querySelector(`script[${GA_SCRIPT_FLAG}]`)) return

    window.dataLayer = window.dataLayer || []
    window.gtag =
      window.gtag ||
      function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer.push(arguments)
      }
    window.gtag('js', new Date())
    window.gtag('config', gaId, { anonymize_ip: true })

    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
    script.setAttribute(GA_SCRIPT_FLAG, gaId)
    document.head.appendChild(script)

    return () => {
      // The tag survives route-free single-page life; nothing to tear down.
    }
  }, [gaId])
}

/**
 * Bottom responsive AdSense unit. Renders nothing at all while the IDs are empty,
 * so the layout and the console stay clean.
 */
export function AdSlot({ t }) {
  const { adsenseClient, adsenseSlot, adsEnabled } = getIntegrationIds()
  const pushed = useRef(false)
  const insRef = useRef(null)

  useEffect(() => {
    if (!adsEnabled || typeof document === 'undefined') return undefined
    if (!document.querySelector(`script[${ADS_SCRIPT_FLAG}]`)) {
      const script = document.createElement('script')
      script.async = true
      script.crossOrigin = 'anonymous'
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        adsenseClient,
      )}`
      script.setAttribute(ADS_SCRIPT_FLAG, adsenseClient)
      document.head.appendChild(script)
    }
    if (pushed.current || !insRef.current) return undefined
    try {
      window.adsbygoogle = window.adsbygoogle || []
      window.adsbygoogle.push({})
      pushed.current = true
    } catch {
      // A blocked or not-yet-loaded ad script must never break the app.
    }
    return undefined
  }, [adsEnabled, adsenseClient, adsenseSlot])

  if (!adsEnabled) return null

  return (
    <aside className="mt-6 border-t border-ink-100 pt-4" aria-label={t('adLabel')}>
      <p className="mb-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-300">
        {t('adLabel')}
      </p>
      <ins
        ref={insRef}
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client={adsenseClient}
        data-ad-slot={adsenseSlot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  )
}
