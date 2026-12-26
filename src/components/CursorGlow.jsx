import { useEffect, useRef, useState } from 'react'

export default function CursorGlow({ reducedMotion, isLowPower = false }) {
  const glowRef = useRef(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (reducedMotion || isLowPower) {
      setEnabled(false)
      return
    }
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [reducedMotion, isLowPower])

  useEffect(() => {
    if (!enabled) return
    const el = glowRef.current
    if (!el) return

    let rafId = 0
    let targetX = -400
    let targetY = -400
    let currentX = -400
    let currentY = -400

    const onMove = (e) => {
      targetX = e.clientX
      targetY = e.clientY
    }

    const tick = () => {
      currentX += (targetX - currentX) * 0.16
      currentY += (targetY - currentY) * 0.16
      el.style.transform = `translate3d(${currentX - 180}px, ${currentY - 180}px, 0)`
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[5] h-[360px] w-[360px] rounded-full opacity-45 blur-[80px] will-change-transform"
      style={{
        background:
          'radial-gradient(circle, rgba(37,99,235,0.28) 0%, rgba(124,58,237,0.22) 45%, rgba(220,38,38,0.12) 75%, transparent 100%)',
      }}
    />
  )
}
