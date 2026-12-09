/**
 * Umami counts the visits (its tag in index.html, on the production domain
 * only) and the events sent here. The room shares the portfolio's Umami
 * site, its hostname telling them apart: events carry a `desktop:` prefix
 * so they stay apart from the portfolio's own. Each property sent with an
 * event counts as one more event against the monthly quota.
 */
declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string | number>) => void }
  }
}

export function track(event: string, data?: Record<string, string | number>) {
  window.umami?.track(event, data)
}
