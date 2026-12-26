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
    if (reducedMotion || !containerRef.current) return

    const ctx = gsap.context(() => {
      const chars = containerRef.current.querySelectorAll('.split-char')
      if (!chars.length) return

      gsap.from(chars, {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.022,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 85%',
          once: true,
        },
      })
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
