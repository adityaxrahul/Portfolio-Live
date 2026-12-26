import { useEffect, useRef } from 'react'

export default function ParticleField({ reducedMotion, className = '' }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (reducedMotion) return
    const container = containerRef.current
    if (!container) return

    let disposed = false
    let rafId = 0
    let cleanup = () => {}

    import('three').then((THREE) => {
      if (disposed || !container) return

      const isMobile = window.innerWidth < 768
      const count = isMobile ? 55 : 150

      const width = container.clientWidth || window.innerWidth
      const height = container.clientHeight || 420

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100)
      camera.position.z = 5

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'low-power',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(width, height)
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'
      renderer.domElement.style.display = 'block'
      container.appendChild(renderer.domElement)

      const positions = new Float32Array(count * 3)
      const colors = new Float32Array(count * 3)

      const palette = [
        new THREE.Color('#2563eb'),
        new THREE.Color('#7c3aed'),
        new THREE.Color('#dc2626'),
      ]

      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 12
        positions[i * 3 + 1] = (Math.random() - 0.5) * 7
        positions[i * 3 + 2] = (Math.random() - 0.5) * 6

        const col = palette[i % palette.length]
        colors[i * 3] = col.r
        colors[i * 3 + 1] = col.g
        colors[i * 3 + 2] = col.b
      }

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

      const material = new THREE.PointsMaterial({
        size: isMobile ? 0.055 : 0.048,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })

      const points = new THREE.Points(geometry, material)
      scene.add(points)

      const onResize = () => {
        if (!container) return
        const w = container.clientWidth || window.innerWidth
        const h = container.clientHeight || 420
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }

      window.addEventListener('resize', onResize)

      const clock = new THREE.Clock()
      const animate = () => {
        if (disposed) return
        const t = clock.getElapsedTime()
        points.rotation.y = t * 0.045
        points.rotation.x = Math.sin(t * 0.15) * 0.08
        renderer.render(scene, camera)
        rafId = requestAnimationFrame(animate)
      }
      animate()

      cleanup = () => {
        window.removeEventListener('resize', onResize)
        cancelAnimationFrame(rafId)
        geometry.dispose()
        material.dispose()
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

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  )
}
