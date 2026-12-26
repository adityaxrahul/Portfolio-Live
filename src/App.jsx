import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import WhatIDo from './components/WhatIDo'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Education from './components/Education'
import Journey from './components/Journey'
import GitHubSection from './components/GitHubSection'
import Contact from './components/Contact'
import CursorGlow from './components/CursorGlow'

gsap.registerPlugin(ScrollTrigger)

async function probeAsset(url, expectedMimePrefix) {
  try {
    const res = await fetch(url, { method: 'HEAD' })
    if (!res.ok) return false
    const ct = res.headers.get('content-type') || ''
    return ct.toLowerCase().includes(expectedMimePrefix)
  } catch {
    return false
  }
}

function detectLowPower() {
  if (typeof window === 'undefined') return false
  const narrow = window.innerWidth < 768
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4
  const lowMem =
    typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4
  const saveData = Boolean(navigator.connection?.saveData)
  return narrow || lowCores || lowMem || saveData
}

export default function App() {
  const progressRef = useRef(null)
  const [loaderDone, setLoaderDone] = useState(false)
  const [isLowPower, setIsLowPower] = useState(detectLowPower)
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return document.documentElement.classList.contains('light')
      ? 'light'
      : 'dark'
  })
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )
  const [assets, setAssets] = useState({
    hasFrames: true,
    hasPhoto: false,
    hasResume: false,
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const updatePower = () => {
      const lp = detectLowPower()
      setIsLowPower(lp)
      document.documentElement.classList.toggle('low-power', lp)
    }
    updatePower()
    window.addEventListener('resize', updatePower)
    return () => window.removeEventListener('resize', updatePower)
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      probeAsset('/frames/frame_0001.webp', 'image/'),
      probeAsset('/photo.jpg', 'image/'),
      probeAsset('/resume.pdf', 'pdf'),
    ]).then(([hasFrames, hasPhoto, hasResume]) => {
      if (!active) return
      setAssets({ hasFrames, hasPhoto, hasResume })
      requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    return () => {
      active = false
    }
  }, [])

  // Refresh ScrollTrigger after fonts, images, and resize settle
  useEffect(() => {
    const refresh = () => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    }
    document.fonts?.ready?.then(refresh)
    window.addEventListener('load', refresh)
    window.addEventListener('resize', refresh)
    return () => {
      window.removeEventListener('load', refresh)
      window.removeEventListener('resize', refresh)
    }
  }, [])

  useEffect(() => {
    const bar = progressRef.current
    if (!bar) return

    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0
      bar.style.transform = `scaleX(${progress})`
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      ScrollTrigger.getAll().forEach((st) => st.kill())
    }
  }, [])

  const applyThemeClass = (nextTheme) => {
    const root = document.documentElement
    root.classList.remove('dark', 'light')
    root.classList.add(nextTheme)
    try {
      localStorage.setItem('portfolio-theme', nextTheme)
    } catch {
      // ignore storage errors
    }
    setTheme(nextTheme)
  }

  const handleToggleTheme = (e) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'

    if (
      reducedMotion ||
      typeof document.startViewTransition !== 'function'
    ) {
      applyThemeClass(nextTheme)
      return
    }

    const rect = e.currentTarget?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const y = rect ? rect.top + rect.height / 2 : 32
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    const transition = document.startViewTransition(() => {
      applyThemeClass(nextTheme)
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 560,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      )
    })
  }

  return (
    <div className="theme-surface relative min-h-[100svh]">
      {/* Lavender-peach drifting gradient blobs in light mode */}
      <div
        aria-hidden="true"
        className="light-blobs pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="blob-drift-a absolute -left-32 top-24 h-[420px] w-[420px] rounded-full blur-[120px]"
          style={{
            background:
              'radial-gradient(circle, rgba(167,139,250,0.28) 0%, rgba(196,181,253,0.12) 60%, transparent 100%)',
          }}
        />
        <div
          className="blob-drift-b absolute -right-28 top-1/2 h-[440px] w-[440px] rounded-full blur-[130px]"
          style={{
            background:
              'radial-gradient(circle, rgba(251,146,60,0.2) 0%, rgba(244,114,182,0.18) 55%, transparent 100%)',
          }}
        />
      </div>

      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[45]"
      />

      <CursorGlow reducedMotion={reducedMotion} isLowPower={isLowPower} />

      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-blue-600 via-violet-500 to-red-600"
        style={{ transform: 'scaleX(0)' }}
      />

      {!loaderDone && (
        <Loader
          onComplete={() => setLoaderDone(true)}
          reducedMotion={reducedMotion}
        />
      )}

      <Navbar
        hasResume={assets.hasResume}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        reducedMotion={reducedMotion}
      />

      <main className="relative z-[1]">
        <Hero
          hasFrames={assets.hasFrames}
          hasPhoto={assets.hasPhoto}
          reducedMotion={reducedMotion}
          isLowPower={isLowPower}
        />
        <About reducedMotion={reducedMotion} />
        <WhatIDo
          reducedMotion={reducedMotion}
          isLowPower={isLowPower}
          theme={theme}
        />
        <Skills
          reducedMotion={reducedMotion}
          isLowPower={isLowPower}
          theme={theme}
        />
        <Projects reducedMotion={reducedMotion} isLowPower={isLowPower} />
        <Education reducedMotion={reducedMotion} />
        <Journey reducedMotion={reducedMotion} />
        <GitHubSection reducedMotion={reducedMotion} />
      </main>

      <Contact
        hasResume={assets.hasResume}
        reducedMotion={reducedMotion}
        isLowPower={isLowPower}
        theme={theme}
      />
    </div>
  )
}
