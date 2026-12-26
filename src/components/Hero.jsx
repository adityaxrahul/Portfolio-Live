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
  const parallaxGlowRef = useRef(null)
  const slidesRef = useRef([])
  const [framesReady, setFramesReady] = useState(false)
  const imagesRef = useRef([])
  const currentFrameRef = useRef(0)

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
    // Bias slightly upward on narrow screens so face stays above bottom text
    const dy = (ch - dh) * 0.35

    ctx.clearRect(0, 0, cw, ch)
    ctx.drawImage(img, dx, dy, dw, dh)
  }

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

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    if (reducedMotion) {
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

      if (parallaxGlowRef.current) {
        tl.to(
          parallaxGlowRef.current,
          { yPercent: -16, ease: 'none', duration: 1 },
          0
        )
      }

      const [s0, s1, s2] = slidesRef.current
      if (s0 && s1 && s2) {
        gsap.set(s0, { opacity: 1, y: 0, filter: 'blur(0px)' })
        gsap.set([s1, s2], { opacity: 0, y: 20, filter: 'blur(10px)' })

        tl.to(
          s0,
          {
            opacity: 0,
            y: -16,
            filter: 'blur(10px)',
            duration: 0.16,
            ease: 'power2.in',
          },
          0.24
        )
          .to(
            s1,
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.16,
              ease: 'power2.out',
            },
            0.34
          )
          .to(
            s1,
            {
              opacity: 0,
              y: -16,
              filter: 'blur(10px)',
              duration: 0.16,
              ease: 'power2.in',
            },
            0.62
          )
          .to(
            s2,
            {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.16,
              ease: 'power2.out',
            },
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
      className="relative flex min-h-screen w-full items-end overflow-hidden bg-[#0a0a0c] text-white"
    >
      {/* Background visual layer (always dark) */}
      {hasFrames ? (
        <canvas
          ref={canvasRef}
          aria-label="Scroll-driven portrait animation"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      ) : hasPhoto ? (
        <img
          ref={photoRef}
          src="/photo.jpg"
          alt={PROFILE.name}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top will-change-transform"
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-24">
          <div className="relative flex h-52 w-52 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] shadow-2xl backdrop-blur-2xl sm:h-72 sm:w-72">
            <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-blue-600/25 via-violet-600/25 to-red-600/25 blur-2xl" />
            <span className="relative font-heading text-5xl font-bold tracking-[0.2em] text-white/90 sm:text-7xl">
              {PROFILE.monogram}
            </span>
          </div>
        </div>
      )}

      {/* Bottom-only scrim so text never covers the face in the center/upper frame */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44vh] bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/75 to-transparent" />
      <div
        ref={parallaxGlowRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <div className="absolute -left-36 bottom-0 h-80 w-80 rounded-full bg-blue-600/20 blur-[140px]" />
        <div className="absolute left-1/3 bottom-0 h-72 w-72 rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute -right-36 top-1/4 h-80 w-80 rounded-full bg-red-600/15 blur-[140px]" />
      </div>

      {/* Compact bottom-left text safe zone (never covers face on 360-1440px) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 sm:pb-10">
        <div className="relative min-h-[104px] max-w-xl sm:min-h-[124px]">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.title}
              ref={(el) => {
                slidesRef.current[idx] = el
              }}
              className={`${idx === 0 ? 'relative' : 'absolute inset-0'} will-change-transform`}
            >
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-200 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
                <span>{PROFILE.university}</span>
              </div>
              <h1 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {slide.title}
              </h1>
              <p className="mt-1.5 text-sm text-zinc-300 sm:text-base">
                {slide.subtitle}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-zinc-400">
          <span className="inline-block h-4 w-[1px] bg-gradient-to-b from-blue-500 via-violet-500 to-red-500" />
          <span>Scroll to explore</span>
        </div>
      </div>
    </section>
  )
}
