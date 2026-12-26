import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Journey from './components/Journey'
import Contact from './components/Contact'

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
      // Refresh ScrollTrigger after asset layout settles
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

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white">
      {/* Scroll progress bar */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-blue-600 via-blue-400 to-red-600"
        style={{ transform: 'scaleX(0)' }}
      />

      {!loaderDone && (
        <Loader
          onComplete={() => setLoaderDone(true)}
          reducedMotion={reducedMotion}
        />
      )}

      <Navbar hasResume={assets.hasResume} />

      <main>
        <Hero
          hasFrames={assets.hasFrames}
          hasPhoto={assets.hasPhoto}
          reducedMotion={reducedMotion}
        />
        <About hasPhoto={assets.hasPhoto} reducedMotion={reducedMotion} />
        <Skills reducedMotion={reducedMotion} />
        <Projects reducedMotion={reducedMotion} />
        <Journey reducedMotion={reducedMotion} />
      </main>

      <Contact hasResume={assets.hasResume} reducedMotion={reducedMotion} />
    </div>
  )
}
