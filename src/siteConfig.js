// ─────────────────────────────────────────────────────────────
// 사이트 설정 — Google Analytics 4 / Google AdSense
// ─────────────────────────────────────────────────────────────
//
// 아래 MANUAL 값에 ID를 직접 적거나, 빌드할 때 Vite 환경변수로 넣으면 됩니다.
// (환경변수: VITE_GA_MEASUREMENT_ID, VITE_ADSENSE_CLIENT_ID, VITE_ADSENSE_SLOT_ID)
// 예) .env.local
//     VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
//     VITE_ADSENSE_CLIENT_ID=ca-pub-0000000000000000
//     VITE_ADSENSE_SLOT_ID=1234567890
//
// ▸ GA4 측정 ID (`G-...`) — Google Analytics > 관리 > 데이터 스트림 > 측정 ID
// ▸ 애드센스 게시자 ID (`ca-pub-...`) — AdSense > 계정 > 계정 정보
// ▸ 애드센스 슬롯 ID (숫자) — AdSense > 광고 > 광고 단위별 > 디스플레이 광고 단위의 data-ad-slot
//
// 기본값(빈 문자열)에서는 외부 스크립트를 전혀 불러오지 않고 광고 자리도 그리지 않습니다.
// 따라서 ID가 없어도 콘솔 오류나 깨진 빈 광고 박스가 생기지 않습니다.
// 형식이 맞지 않는 값(예: 'G-', 'ca-pub-123')도 무시되어 안전하게 꺼진 상태로 동작합니다.

const MANUAL = {
  gaMeasurementId: 'G-Q270830YQQ',
  adsenseClientId: '',
  adsenseSlotId: '',
}

const env = import.meta.env || {}

export const siteConfig = {
  gaMeasurementId: MANUAL.gaMeasurementId || env.VITE_GA_MEASUREMENT_ID || '',
  adsenseClientId: MANUAL.adsenseClientId || env.VITE_ADSENSE_CLIENT_ID || '',
  adsenseSlotId: MANUAL.adsenseSlotId || env.VITE_ADSENSE_SLOT_ID || '',
}

const GA_ID_RE = /^G-[A-Z0-9]{4,20}$/i
const ADSENSE_CLIENT_RE = /^ca-pub-\d{10,20}$/
const ADSENSE_SLOT_RE = /^\d{4,20}$/

/**
 * 유효한 ID만 통과시킨 설정. 빈 값·형식 오류는 모두 ''이 되어 꺼진 상태가 됩니다.
 * @returns {{gaId: string, adsenseClient: string, adsenseSlot: string, adsEnabled: boolean}}
 */
export function getIntegrationIds() {
  const gaId = String(siteConfig.gaMeasurementId || '').trim()
  const client = String(siteConfig.adsenseClientId || '').trim()
  const slot = String(siteConfig.adsenseSlotId || '').trim()

  const safeGa = GA_ID_RE.test(gaId) ? gaId : ''
  const safeClient = ADSENSE_CLIENT_RE.test(client) ? client : ''
  const safeSlot = ADSENSE_SLOT_RE.test(slot) ? slot : ''

  return {
    gaId: safeGa,
    adsenseClient: safeClient,
    adsenseSlot: safeSlot,
    // 광고는 게시자 ID와 슬롯 ID가 모두 있어야 그립니다.
    adsEnabled: Boolean(safeClient && safeSlot),
  }
}
