import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HERO_SLIDES, PROFILE } from '../data'

gsap.registerPlugin(ScrollTrigger)

function getLayoutMode() {
  if (typeof window === 'undefined') return 'desktop'
  const w = window.innerWidth
  const h = window.innerHeight
  if (w > h && h < 520) return 'short-landscape'
  if (w < 1024 || h > w) return 'portrait-compact'
  return 'desktop'
}

export default function Hero({
  hasFrames,
  hasPhoto,
  reducedMotion,
  isLowPower,
}) {
  const sectionRef = useRef(null)
  const canvasWrapRef = useRef(null)
  const canvasRef = useRef(null)
  const photoRef = useRef(null)
  const parallaxGlowRef = useRef(null)
  const slidesRef = useRef([])
  const imagesRef = useRef([])
  const currentFrameRef = useRef(0)

  const [layoutMode, setLayoutMode] = useState(getLayoutMode)
  const [framesReady, setFramesReady] = useState(false)

  const useSmallFrames = isLowPower || layoutMode !== 'desktop'
  const frameCount = useSmallFrames ? 48 : 96

  const frameUrl = useCallback(
    (index) => {
      const num = String(index + 1).padStart(4, '0')
      return useSmallFrames
        ? `/frames-sm/frame_${num}.webp`
        : `/frames/frame_${num}.webp`
    },
    [useSmallFrames]
  )

  const drawFrame = useCallback(
    (index) => {
      const canvas = canvasRef.current
      const img = imagesRef.current[index]
      if (!canvas || !img || !img.complete || img.naturalWidth === 0) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const cw = canvas.width
      const ch = canvas.height
      const iw = img.naturalWidth
      const ih = img.naturalHeight

      if (layoutMode === 'portrait-compact') {
        // Crop baked-in top/bottom black bars (5% each) without stretching
        const sy = Math.round(ih * 0.05)
        const sh = Math.round(ih * 0.9)
        const sw = iw

        const screenW = window.innerWidth
        const drawW = (screenW < 600 ? screenW * 2 : screenW * 1.4) * (cw / screenW)
        const drawH = drawW * (sh / sw)

        // Interpolate head X position across first (0.485), middle (0.50), last (0.515)
        const p = frameCount > 1 ? index / (frameCount - 1) : 0
        const headX =
          p <= 0.5
            ? 0.485 + (0.5 - 0.485) * (p / 0.5)
            : 0.5 + (0.515 - 0.5) * ((p - 0.5) / 0.5)

        const rawDx = cw / 2 - headX * drawW
        const dx = Math.min(0, Math.max(cw - drawW, rawDx))
        const dy = (ch - drawH) / 2

        ctx.clearRect(0, 0, cw, ch)
        ctx.drawImage(img, 0, sy, sw, sh, dx, dy, drawW, drawH)
        return
      }

      const isContain = layoutMode === 'short-landscape'
      const scale = isContain
        ? Math.min(cw / iw, ch / ih)
        : Math.max(cw / iw, ch / ih)

      const dw = iw * scale
      const dh = ih * scale
      const dx = (cw - dw) / 2
      const dy = isContain ? (ch - dh) * 0.35 : (ch - dh) * 0.32

      ctx.clearRect(0, 0, cw, ch)
      ctx.drawImage(img, dx, dy, dw, dh)
    },
    [layoutMode]
  )

  // Track resize and orientationchange
  useEffect(() => {
    const onResizeOrRotate = () => {
      setLayoutMode(getLayoutMode())
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    window.addEventListener('resize', onResizeOrRotate)
    window.addEventListener('orientationchange', onResizeOrRotate)
    return () => {
      window.removeEventListener('resize', onResizeOrRotate)
      window.removeEventListener('orientationchange', onResizeOrRotate)
    }
  }, [])

  // Preload frames (48 smaller frames on mobile/low-power, 96 on desktop)
  useEffect(() => {
    if (!hasFrames) return

    let cancelled = false
    const loaded = new Array(frameCount)
    let firstLoaded = false

    for (let i = 0; i < frameCount; i++) {
      const img = new Image()
      img.src = frameUrl(i)
      img.onload = () => {
        if (cancelled) return
        if (i === 0 && !firstLoaded) {
          firstLoaded = true
          setFramesReady(true)
          drawFrame(0)
          requestAnimationFrame(() => ScrollTrigger.refresh())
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
  }, [hasFrames, frameCount, frameUrl, drawFrame])

  // Size canvas to its container with DPR capped at 1.5
  useEffect(() => {
    if (!hasFrames) return
    const resizeCanvas = () => {
      const canvas = canvasRef.current
      const wrap = canvasWrapRef.current
      if (!canvas || !wrap) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

      if (layoutMode === 'portrait-compact') {
        const screenW = window.innerWidth
        const firstImg = imagesRef.current[0]
        const aspect =
          firstImg && firstImg.naturalWidth > 0
            ? (firstImg.naturalHeight * 0.9) / firstImg.naturalWidth
            : (9 * 0.9) / 16
        const drawWCss = screenW < 600 ? screenW * 2 : screenW * 1.4
        const drawHCss = Math.round(drawWCss * aspect)
        wrap.style.height = `${drawHCss}px`
        canvas.width = Math.max(1, Math.floor(screenW * dpr))
        canvas.height = Math.max(1, Math.floor(drawHCss * dpr))
      } else {
        wrap.style.height = ''
        const rect = wrap.getBoundingClientRect()
        canvas.width = Math.max(1, Math.floor(rect.width * dpr))
        canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      }

      drawFrame(Math.min(currentFrameRef.current, frameCount - 1))
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    window.addEventListener('orientationchange', resizeCanvas)
    return () => {
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('orientationchange', resizeCanvas)
    }
  }, [hasFrames, framesReady, layoutMode, frameCount, drawFrame])

  // GSAP ScrollTrigger scrub for frames + 3 text slides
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
          end: '+=200%',
          pin: true,
          pinSpacing: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      if (hasFrames) {
        const frameObj = { frame: 0 }
        tl.to(
          frameObj,
          {
            frame: frameCount - 1,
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
          { scale: 1.12, ease: 'none', duration: 1 },
          0
        )
      }

      if (parallaxGlowRef.current && !isLowPower) {
        tl.to(
          parallaxGlowRef.current,
          { yPercent: -14, ease: 'none', duration: 1 },
          0
        )
      }

      const [s0, s1, s2] = slidesRef.current
      if (s0 && s1 && s2) {
        gsap.set(s0, { opacity: 1, y: 0 })
        gsap.set([s1, s2], { opacity: 0, y: 12 })

        tl.to(s0, { opacity: 0, y: -10, duration: 0.12, ease: 'power2.in' }, 0.18)
          .to(s1, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.32)
          .to(s1, { opacity: 0, y: -10, duration: 0.12, ease: 'power2.in' }, 0.56)
          .to(s2, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.7)
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [hasFrames, hasPhoto, reducedMotion, isLowPower, frameCount, drawFrame, layoutMode])

  const isPortraitCompact = layoutMode === 'portrait-compact'
  const isShortLandscape = layoutMode === 'short-landscape'

  return (
    <section
      id="hero"
      ref={sectionRef}
      className={`relative h-[100svh] w-full overflow-hidden bg-[#0a0a0c] text-white ${
        isShortLandscape
          ? 'flex flex-row items-center'
          : isPortraitCompact
            ? 'flex flex-col justify-center pt-14 pb-4'
            : 'flex items-end'
      }`}
    >
      {/* Visual container: dynamic drawn height on portrait, right 50% on short landscape, full-screen on desktop */}
      <div
        ref={canvasWrapRef}
        className={`relative overflow-hidden ${
          isShortLandscape
            ? 'order-2 h-full w-1/2 shrink-0'
            : isPortraitCompact
              ? 'w-full shrink-0'
              : 'pointer-events-none absolute inset-0 h-full w-full'
        }`}
      >
        {hasFrames ? (
          <canvas
            ref={canvasRef}
            aria-label="Scroll-driven portrait animation"
            className="block h-full w-full"
          />
        ) : hasPhoto ? (
          <img
            ref={photoRef}
            src="/photo.jpg"
            alt={PROFILE.name}
            className={`h-full w-full will-change-transform ${
              isShortLandscape
                ? 'object-contain object-center'
                : 'object-cover object-top'
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] sm:h-56 sm:w-56">
              <span className="font-heading text-4xl font-bold tracking-[0.2em] text-white/90 sm:text-6xl">
                {PROFILE.monogram}
              </span>
            </div>
          </div>
        )}

        {/* Soft edge fades into #0a0a0c */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0a0a0c] to-transparent" />
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/80 to-transparent ${
            isPortraitCompact ? 'h-28' : 'h-20'
          }`}
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#0a0a0c] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0a0a0c] to-transparent" />
      </div>

      {/* Desktop-only ambient glows */}
      <div
        ref={parallaxGlowRef}
        className="heavy-glow pointer-events-none absolute inset-0 will-change-transform"
      >
        <div className="absolute -left-36 bottom-0 h-80 w-80 rounded-full bg-blue-600/20 blur-[140px]" />
        <div className="absolute left-1/3 bottom-0 h-72 w-72 rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute -right-36 top-1/4 h-80 w-80 rounded-full bg-red-600/15 blur-[140px]" />
      </div>

      {/* Text container: overlapping bottom fade by 16px on portrait, left 50% on short landscape, bottom-left on desktop */}
      <div
        className={`relative z-10 w-full ${
          isShortLandscape
            ? 'order-1 flex h-full w-1/2 flex-col justify-center px-5 pt-12'
            : isPortraitCompact
              ? '-mt-4 flex flex-col justify-start px-5 sm:px-8'
              : 'mx-auto max-w-7xl px-6 pb-10'
        }`}
      >
        <div className="relative min-h-[115px] max-w-xl sm:min-h-[130px]">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.title}
              ref={(el) => {
                slidesRef.current[idx] = el
              }}
              className={`${idx === 0 ? 'relative' : 'absolute inset-0'} will-change-transform`}
            >
              <div className="xs-badge mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-200">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
                <span>{PROFILE.university}</span>
              </div>
              <h1
                className={`font-heading font-bold tracking-tight text-white leading-[1.08] ${
                  isPortraitCompact
                    ? 'text-[clamp(2rem,10vw,3rem)]'
                    : 'fluid-h1'
                }`}
              >
                {slide.title}
              </h1>
              <p
                className={`mt-1.5 text-zinc-300 ${
                  isPortraitCompact ? 'text-[15px] sm:text-base' : 'text-xs sm:text-base'
                }`}
              >
                {slide.subtitle}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2.5 text-[10px] uppercase tracking-[0.22em] text-zinc-400 sm:text-[11px]">
          <span className="inline-block h-4 w-[1px] bg-gradient-to-b from-blue-500 via-violet-500 to-red-500" />
          <span>Scroll to explore</span>
        </div>
      </div>
    </section>
  )
}
