import { useEffect, useRef } from 'react'
import { SPHERE_SKILLS } from '../data'

export default function SkillSphere({ reducedMotion }) {
  const wrapperRef = useRef(null)
  const canvasRef = useRef(null)
  const nodesRef = useRef([])
  const rotRef = useRef({ x: 0.2, y: 0 })
  const velRef = useRef({ x: 0.0025, y: 0.0055 })

  // Lazy-loaded Three.js wireframe globe behind the skill nodes
  useEffect(() => {
    if (reducedMotion) return
    const container = canvasRef.current
    if (!container) return

    let disposed = false
    let rafId = 0
    let cleanup = () => {}

    import('three').then((THREE) => {
      if (disposed || !container) return
      const size = container.clientWidth || 320
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
      camera.position.z = 3.8

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(size, size)
      container.appendChild(renderer.domElement)

      const geo = new THREE.IcosahedronGeometry(1.35, 1)
      const mat = new THREE.MeshBasicMaterial({
        color: '#7c3aed',
        wireframe: true,
        transparent: true,
        opacity: 0.18,
      })
      const mesh = new THREE.Mesh(geo, mat)
      scene.add(mesh)

      const animate = () => {
        if (disposed) return
        mesh.rotation.x = rotRef.current.x
        mesh.rotation.y = rotRef.current.y
        renderer.render(scene, camera)
        rafId = requestAnimationFrame(animate)
      }
      animate()

      cleanup = () => {
        cancelAnimationFrame(rafId)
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
  }, [reducedMotion])

  // 3D Fibonacci sphere projection for skill labels
  useEffect(() => {
    let rafId = 0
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

    const renderFrame = () => {
      if (!reducedMotion) {
        rotRef.current.x += velRef.current.x
        rotRef.current.y += velRef.current.y
      }

      const cosX = Math.cos(rotRef.current.x)
      const sinX = Math.sin(rotRef.current.x)
      const cosY = Math.cos(rotRef.current.y)
      const sinY = Math.sin(rotRef.current.y)

      const radius = window.innerWidth < 640 ? 115 : 145

      points.forEach((p, idx) => {
        const el = nodesRef.current[idx]
        if (!el) return

        // Rotate Y then X
        const x1 = p.x * cosY - p.z * sinY
        const z1 = p.z * cosY + p.x * sinY
        const y2 = p.y * cosX - z1 * sinX
        const z2 = z1 * cosX + p.y * sinX

        const scale = (z2 + 1.8) / 2.8
        const opacity = Math.max(0.28, Math.min(1, (z2 + 1.2) / 2.1))
        const tx = x1 * radius
        const ty = y2 * radius

        el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale.toFixed(3)})`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(Math.round((z2 + 1) * 10))
      })

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame)
      }
    }

    renderFrame()
    return () => cancelAnimationFrame(rafId)
  }, [reducedMotion])

  const handlePointerMove = (e) => {
    if (reducedMotion) return
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    velRef.current = {
      x: ny * 0.018,
      y: nx * 0.025,
    }
  }

  const handlePointerLeave = () => {
    velRef.current = { x: 0.0025, y: 0.0055 }
  }

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex h-[300px] w-[300px] items-center justify-center sm:h-[360px] sm:w-[360px]"
    >
      <div
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      />
      <div className="pointer-events-none absolute h-44 w-44 rounded-full bg-gradient-to-tr from-blue-600/20 via-violet-600/20 to-red-600/20 blur-3xl" />

      {SPHERE_SKILLS.map((label, idx) => (
        <span
          key={label}
          ref={(el) => {
            nodesRef.current[idx] = el
          }}
          className="glass-card pointer-events-none absolute rounded-full px-3 py-1 text-xs font-semibold tracking-wide whitespace-nowrap will-change-transform sm:text-sm"
        >
          {label}
        </span>
      ))}
    </div>
  )
}
