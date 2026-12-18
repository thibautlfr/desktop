/**
 * Christmas: from 1 December to Epiphany (6 January), by the visitor's
 * own calendar, back every year by itself. ?season=xmas or ?season=off
 * forces it either way. Outside a page (the tests), never: the room keeps
 * its usual size whatever the date.
 */
function isChristmas(date: Date) {
  const month = date.getMonth()
  const day = date.getDate()
  return month === 11 || (month === 0 && day <= 6)
}

function season() {
  if (typeof window === 'undefined') return false
  const forced = new URLSearchParams(window.location.search).get('season')
  if (forced === 'xmas') return true
  if (forced === 'off') return false
  return isChristmas(new Date())
}

export const XMAS = season()
