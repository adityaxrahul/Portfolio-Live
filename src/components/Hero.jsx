import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HERO_SLIDES, PROFILE } from '../data'

gsap.registerPlugin(ScrollTrigger)

const FRAME_COUNT = 96

function frameUrl(index) {
  const num = String(index + 1).padStart(4, '0')
  return `/frames/frame_${num}.webp`
}

export default function Hero({ hasFrames, hasPhoto, reducedMotion }) {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const photoRef = useRef(null)
  const slidesRef = useRef([])
  const [framesReady, setFramesReady] = useState(false)
  const imagesRef = useRef([])
  const currentFrameRef = useRef(0)

  // Draw a given frame index onto the canvas with cover-fit
  const drawFrame = (index) => {
    const canvas = canvasRef.current
    const img = imagesRef.current[index]
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const cw = canvas.width
    const ch = canvas.height
    const iw = img.naturalWidth
    const ih = img.naturalHeight
    const scale = Math.max(cw / iw, ch / ih)
    const dw = iw * scale
    const dh = ih * scale
    const dx = (cw - dw) / 2
    const dy = (ch - dh) / 2

    ctx.clearRect(0, 0, cw, ch)
    ctx.drawImage(img, dx, dy, dw, dh)
  }

  // Preload 96 frames if available
  useEffect(() => {
    if (!hasFrames) return

    let cancelled = false
    const loaded = new Array(FRAME_COUNT)
    let firstLoaded = false

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image()
      img.src = frameUrl(i)
      img.onload = () => {
        if (cancelled) return
        if (i === 0 && !firstLoaded) {
          firstLoaded = true
          setFramesReady(true)
          drawFrame(0)
        } else if (i === currentFrameRef.current) {
          drawFrame(i)
        }
      }
      loaded[i] = img
    }

    imagesRef.current = loaded
    return () => {
      cancelled = true
    }
  }, [hasFrames])

  // Keep canvas sized to viewport
  useEffect(() => {
    if (!hasFrames) return
    const resize = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      drawFrame(currentFrameRef.current)
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [hasFrames, framesReady])

  // GSAP ScrollTrigger scrub for frames (or photo zoom fallback) + 3 text slides
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    if (reducedMotion) {
      // Static hero: show first slide cleanly, no pinning
      slidesRef.current.forEach((el, idx) => {
        if (!el) return
        el.style.opacity = idx === 0 ? '1' : '0'
        el.style.transform = 'translateY(0)'
      })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=240%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
        },
      })

      if (hasFrames) {
        const frameObj = { frame: 0 }
        tl.to(
          frameObj,
          {
            frame: FRAME_COUNT - 1,
            snap: 'frame',
            ease: 'none',
            duration: 1,
            onUpdate: () => {
              const idx = Math.round(frameObj.frame)
              if (idx !== currentFrameRef.current) {
                currentFrameRef.current = idx
                drawFrame(idx)
              }
            },
          },
          0
        )
      } else if (hasPhoto && photoRef.current) {
        tl.fromTo(
          photoRef.current,
          { scale: 1 },
          { scale: 1.14, ease: 'none', duration: 1 },
          0
        )
      }

      // Crossfade 3 slides with blur, never covering center face
      const [s0, s1, s2] = slidesRef.current
      if (s0 && s1 && s2) {
        gsap.set(s0, { opacity: 1, y: 0, filter: 'blur(0px)' })
        gsap.set([s1, s2], { opacity: 0, y: 24, filter: 'blur(10px)' })

        tl.to(
          s0,
          { opacity: 0, y: -20, filter: 'blur(10px)', duration: 0.16, ease: 'power2.in' },
          0.24
        )
          .to(
            s1,
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.16, ease: 'power2.out' },
            0.34
          )
          .to(
            s1,
            { opacity: 0, y: -20, filter: 'blur(10px)', duration: 0.16, ease: 'power2.in' },
            0.62
          )
          .to(
            s2,
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.16, ease: 'power2.out' },
            0.72
          )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [hasFrames, hasPhoto, reducedMotion])

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-end overflow-hidden bg-[#0a0a0c]"
    >
      {/* Background visual layer */}
      {hasFrames ? (
        <canvas
          ref={canvasRef}
          aria-label="Scroll-driven portrait animation"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : hasPhoto ? (
        <img
          ref={photoRef}
          src="/photo.jpg"
          alt={PROFILE.name}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] shadow-2xl backdrop-blur-2xl sm:h-80 sm:w-80">
            <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-blue-600/25 via-transparent to-red-600/25 blur-2xl" />
            <span className="relative text-6xl font-extrabold tracking-[0.2em] text-white/90 sm:text-7xl">
              {PROFILE.monogram}
            </span>
          </div>
        </div>
      )}

      {/* Cinematic vignette & bottom scrim so text never covers the face and remains legible */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/30 to-[#0a0a0c]/40" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-blue-600/20 blur-[140px]" />
      <div className="pointer-events-none absolute -right-40 top-1/4 h-96 w-96 rounded-full bg-red-600/15 blur-[140px]" />

      {/* Lower-third text slides (safe area away from face) */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-32 sm:pb-24">
        <div className="relative min-h-[140px] max-w-2xl sm:min-h-[170px]">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.title}
              ref={(el) => {
                slidesRef.current[idx] = el
              }}
              className={`${idx === 0 ? 'relative' : 'absolute inset-0'} will-change-transform`}
            >
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-zinc-300 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                <span>{PROFILE.university}</span>
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
                {slide.title}
              </h1>
              <p className="mt-3 text-base text-zinc-300 sm:text-xl">
                {slide.subtitle}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-zinc-400">
          <span className="inline-block h-5 w-[1px] bg-gradient-to-b from-blue-500 to-red-500" />
          <span>Scroll to explore</span>
        </div>
      </div>
    </section>
  )
}
