import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SplitHeading({
  text,
  as: Tag = 'h2',
  className = '',
  reducedMotion = false,
}) {
  const containerRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const chars = el.querySelectorAll('.split-char')
    if (!chars.length) return

    if (reducedMotion) {
      gsap.set(chars, { opacity: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.015,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            once: true,
          },
        }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [reducedMotion, text])

  const words = text.split(' ')

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
          {word.split('').map((char, cIdx) => (
            <span
              key={`${char}-${cIdx}`}
              aria-hidden="true"
              className="split-char inline-block will-change-transform"
            >
              {char}
            </span>
          ))}
          {wIdx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  )
}
