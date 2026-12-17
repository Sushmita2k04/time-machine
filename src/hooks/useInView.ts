import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * True while the element is on screen. Used to stop drawing the 3D scene when it is scrolled away.
 * Without IntersectionObserver (old browsers, tests) it always says true.
 */
export function useInView<T extends HTMLElement>(): [(element: T | null) => void, boolean] {
  const [inView, setInView] = useState(true)
  const observerRef = useRef<IntersectionObserver | null>(null)

  const ref = useCallback((element: T | null) => {
    observerRef.current?.disconnect()
    observerRef.current = null
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '100px',
    })
    observer.observe(element)
    observerRef.current = observer
  }, [])

  useEffect(() => () => observerRef.current?.disconnect(), [])

  return [ref, inView]
}
