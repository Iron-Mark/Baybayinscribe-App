import * as React from "react"

const MOBILE_BREAKPOINT = 768
const SHORT_BREAKPOINT = 500

function isCompactViewport() {
  return (
    window.innerWidth < MOBILE_BREAKPOINT ||
    window.innerHeight < SHORT_BREAKPOINT
  )
}

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const widthQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const heightQuery = window.matchMedia(`(max-height: ${SHORT_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(isCompactViewport())
    }
    widthQuery.addEventListener("change", onChange)
    heightQuery.addEventListener("change", onChange)
    window.addEventListener("resize", onChange)
    onChange()
    return () => {
      widthQuery.removeEventListener("change", onChange)
      heightQuery.removeEventListener("change", onChange)
      window.removeEventListener("resize", onChange)
    }
  }, [])

  return !!isMobile
}
