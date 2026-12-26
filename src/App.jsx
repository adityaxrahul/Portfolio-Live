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

export default function App() {
  const progressRef = useRef(null)
  const [loaderDone, setLoaderDone] = useState(false)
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
    return () => window.removeEventListener('scroll', onScroll)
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
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      )
    })
  }

  return (
    <div className="theme-surface min-h-screen">
      {/* Subtle film grain overlay */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[45]"
      />

      {/* Desktop custom cursor glow */}
      <CursorGlow reducedMotion={reducedMotion} />

      {/* Scroll progress bar */}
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

      <main>
        <Hero
          hasFrames={assets.hasFrames}
          hasPhoto={assets.hasPhoto}
          reducedMotion={reducedMotion}
        />
        <About reducedMotion={reducedMotion} />
        <WhatIDo reducedMotion={reducedMotion} />
        <Skills reducedMotion={reducedMotion} />
        <Projects reducedMotion={reducedMotion} />
        <Education reducedMotion={reducedMotion} />
        <Journey reducedMotion={reducedMotion} />
        <GitHubSection reducedMotion={reducedMotion} />
      </main>

      <Contact hasResume={assets.hasResume} reducedMotion={reducedMotion} />
    </div>
  )
}
