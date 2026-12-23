import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Opens new pages at the top, and scrolls to the section named in the URL hash. */
export function ScrollManager() {
  const { pathname, key } = useLocation()
  const navigation = useNavigationType()

  useEffect(() => {
    // Leave Back and Forward alone so the browser can restore the old position.
    if (navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a page change should reset scroll
  }, [pathname])

  // Keyed on the navigation itself, so clicking the same section link twice still works.
  useEffect(() => {
    const section = window.location.hash.slice(1)
    if (section) document.getElementById(section)?.scrollIntoView()
  }, [key])

  return null
}
