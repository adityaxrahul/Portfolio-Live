import { useEffect, useRef } from 'react'
import { SPHERE_SKILLS } from '../data'

export default function SkillSphere({
  reducedMotion,
  isLowPower = false,
  theme = 'dark',
}) {
  const wrapperRef = useRef(null)
  const canvasRef = useRef(null)
  const nodesRef = useRef([])
  const rotRef = useRef({ x: 0.2, y: 0 })
  const velRef = useRef({ x: 0.0025, y: 0.0055 })

  useEffect(() => {
    if (reducedMotion || isLowPower) return
    const container = canvasRef.current
    const wrapper = wrapperRef.current
    if (!container || !wrapper) return

    let disposed = false
    let rafId = 0
    let isVisible = true
    let isTabVisible = document.visibilityState === 'visible'
    let cleanup = () => {}

    import('three').then((THREE) => {
      if (disposed || !container) return
      const size = container.clientWidth || 300
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
      camera.position.z = 3.8

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(size, size)
      container.appendChild(renderer.domElement)

      const isLight = theme === 'light'
      const geo = new THREE.IcosahedronGeometry(1.35, 1)
      const mat = new THREE.MeshBasicMaterial({
        color: isLight ? '#4338ca' : '#7c3aed',
        wireframe: true,
        transparent: true,
        opacity: isLight ? 0.3 : 0.18,
      })
      const mesh = new THREE.Mesh(geo, mat)
      scene.add(mesh)

      const startLoop = () => {
        if (rafId || disposed || !isVisible || !isTabVisible) return
        const animate = () => {
          if (disposed || !isVisible || !isTabVisible) {
            rafId = 0
            return
          }
          mesh.rotation.x = rotRef.current.x
          mesh.rotation.y = rotRef.current.y
          renderer.render(scene, camera)
          rafId = requestAnimationFrame(animate)
        }
        rafId = requestAnimationFrame(animate)
      }

      const stopLoop = () => {
        if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting
          if (isVisible && isTabVisible) startLoop()
          else stopLoop()
        },
        { threshold: 0.02 }
      )
      observer.observe(wrapper)

      const onVisibility = () => {
        isTabVisible = document.visibilityState === 'visible'
        if (isVisible && isTabVisible) startLoop()
        else stopLoop()
      }
      document.addEventListener('visibilitychange', onVisibility)

      startLoop()

      cleanup = () => {
        stopLoop()
        observer.disconnect()
        document.removeEventListener('visibilitychange', onVisibility)
        geo.dispose()
        mat.dispose()
        renderer.dispose()
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement)
        }
      }
    })

    return () => {
      disposed = true
      cleanup()
    }
  }, [reducedMotion, isLowPower, theme])

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    let rafId = 0
    let isVisible = true
    let isTabVisible = document.visibilityState === 'visible'

    const count = SPHERE_SKILLS.length
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))

    const points = SPHERE_SKILLS.map((_, i) => {
      const y = 1 - (i / (count - 1)) * 2
      const radiusAtY = Math.sqrt(1 - y * y)
      const theta = goldenAngle * i
      return {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
      }
    })

    const drawNodes = () => {
      const cosX = Math.cos(rotRef.current.x)
      const sinX = Math.sin(rotRef.current.x)
      const cosY = Math.cos(rotRef.current.y)
      const sinY = Math.sin(rotRef.current.y)
      const radius = window.innerWidth < 360 ? 92 : window.innerWidth < 640 ? 112 : 140

      points.forEach((p, idx) => {
        const el = nodesRef.current[idx]
        if (!el) return
        const x1 = p.x * cosY - p.z * sinY
        const z1 = p.z * cosY + p.x * sinY
        const y2 = p.y * cosX - z1 * sinX
        const z2 = z1 * cosX + p.y * sinX

        const scale = (z2 + 1.8) / 2.8
        const opacity = Math.max(0.28, Math.min(1, (z2 + 1.2) / 2.1))
        el.style.transform = `translate3d(${x1 * radius}px, ${y2 * radius}px, 0) scale(${scale.toFixed(3)})`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(Math.round((z2 + 1) * 10))
      })
    }

    const startLoop = () => {
      if (reducedMotion || rafId || !isVisible || !isTabVisible) return
      const tick = () => {
        if (!isVisible || !isTabVisible) {
          rafId = 0
          return
        }
        rotRef.current.x += velRef.current.x
        rotRef.current.y += velRef.current.y
        drawNodes()
        rafId = requestAnimationFrame(tick)
      }
      rafId = requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    drawNodes()

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible && isTabVisible) startLoop()
        else stopLoop()
      },
      { threshold: 0.02 }
    )
    observer.observe(wrapper)

    const onVisibility = () => {
      isTabVisible = document.visibilityState === 'visible'
      if (isVisible && isTabVisible) startLoop()
      else stopLoop()
    }
    document.addEventListener('visibilitychange', onVisibility)

    startLoop()

    return () => {
      stopLoop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reducedMotion])

  const handlePointerMove = (e) => {
    if (reducedMotion || isLowPower) return
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    velRef.current = { x: ny * 0.018, y: nx * 0.025 }
  }

  const handlePointerLeave = () => {
    velRef.current = { x: 0.0025, y: 0.0055 }
  }

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex h-[250px] w-[250px] items-center justify-center sm:h-[340px] sm:w-[340px]"
    >
      <div
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      />
      <div className="heavy-glow pointer-events-none absolute h-44 w-44 rounded-full bg-gradient-to-tr from-blue-600/20 via-violet-600/20 to-red-600/20 blur-3xl" />

      {SPHERE_SKILLS.map((label, idx) => (
        <span
          key={label}
          ref={(el) => {
            nodesRef.current[idx] = el
          }}
          className="glass-card pointer-events-none absolute rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap will-change-transform sm:px-3 sm:text-sm"
        >
          {label}
        </span>
      ))}
    </div>
  )
}
