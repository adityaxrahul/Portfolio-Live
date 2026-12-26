import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { PROFILE } from '../data'

export default function Loader({ onComplete, reducedMotion }) {
  const [percent, setPercent] = useState(reducedMotion ? 100 : 0)
  const containerRef = useRef(null)

  useEffect(() => {
    if (reducedMotion) {
      onComplete?.()
      return
    }

    const counter = { val: 0 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete?.()
        },
      })

      tl.to(counter, {
        val: 100,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: () => setPercent(Math.round(counter.val)),
      }).to(
        containerRef.current,
        {
          yPercent: -100,
          duration: 0.75,
          ease: 'power3.inOut',
        },
        '+=0.15'
      )
    }, containerRef)

    return () => ctx.revert()
  }, [onComplete, reducedMotion])

  if (reducedMotion) return null

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0a0a0c] text-white"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-red-600/15 blur-[120px]" />
      </div>

      <div className="relative flex flex-col items-center gap-4">
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-zinc-400">
          {PROFILE.monogram}
        </span>
        <div className="text-6xl font-bold tabular-nums tracking-tight sm:text-7xl">
          {percent}%
        </div>
        <div className="h-[2px] w-44 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full origin-left bg-gradient-to-r from-blue-600 to-red-600 transition-transform duration-75"
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>
      </div>
    </div>
  )
}
