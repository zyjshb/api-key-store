import { useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

export default function PageTransition({ children }) {
  const ref = useRef(null)
  const location = useLocation()

  useGSAP(() => {
    gsap.fromTo(
      ref.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
    )
  }, { scope: ref, dependencies: [location.pathname] })

  return <div ref={ref}>{children}</div>
}
