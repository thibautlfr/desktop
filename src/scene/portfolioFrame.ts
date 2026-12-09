import { useCallback, useEffect, useRef } from 'react'
import { PORTFOLIO_ORIGIN } from './view'

const SEATED_MESSAGE = 'desktop:seated'

/**
 * The portfolio's frame, on the monitor or flat on phones. It loads with
 * the room, seen or not, so the portfolio holds its visit count until it
 * hears that the visitor sat down: tell it on sitting, and again when the
 * frame finishes loading after that.
 */
export function usePortfolioFrame(seated: boolean) {
  const frame = useRef<HTMLIFrameElement>(null)
  const tell = useCallback(() => {
    if (seated) frame.current?.contentWindow?.postMessage(SEATED_MESSAGE, PORTFOLIO_ORIGIN)
  }, [seated])
  useEffect(tell, [tell])
  return { ref: frame, onLoad: tell }
}
