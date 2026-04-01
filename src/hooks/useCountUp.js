import { useEffect, useRef, useState } from 'react'

export function useCountUp(targetValue, duration = 800) {
  const [displayValue, setDisplayValue] = useState(0)
  const previousValueRef = useRef(0)

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    let frameId = 0

    if (reduceMotion) {
      previousValueRef.current = targetValue
      frameId = window.requestAnimationFrame(() => {
        setDisplayValue(targetValue)
      })
      return () => window.cancelAnimationFrame(frameId)
    }

    const startValue = previousValueRef.current
    const startTime = performance.now()

    function updateValue(currentTime) {
      const progress = Math.min((currentTime - startTime) / duration, 1)
      const nextValue = startValue + (targetValue - startValue) * progress

      setDisplayValue(nextValue)

      if (progress < 1) {
        frameId = window.requestAnimationFrame(updateValue)
      } else {
        previousValueRef.current = targetValue
      }
    }

    frameId = window.requestAnimationFrame(updateValue)

    return () => window.cancelAnimationFrame(frameId)
  }, [duration, targetValue])

  return displayValue
}
