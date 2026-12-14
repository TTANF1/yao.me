'use client'

import { useEffect, useRef } from 'react'

export function GrillCampfire({ className }: { className: string }) {
  const host = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = host.current
    if (!element) return
    let active = true
    let started = false
    const abort = new AbortController()
    let release: (() => void) | undefined

    async function load() {
      if (!element || started || !active) return
      started = true
      try {
        const [T, { GLTFLoader }, response] = await Promise.all([
          import('three'),
          import('three/addons/loaders/GLTFLoader.js'),
          fetch('/projects/grill/campfire.glb', { signal: abort.signal }),
        ])
        if (!response.ok) throw new Error('Campfire model unavailable')
        const bytes = await response.arrayBuffer()
        if (!active) return
        const { scene: model } = await new GLTFLoader().parseAsync(bytes, '')
        function disposeModel() {
          const geometries = new Set<InstanceType<typeof T.BufferGeometry>>()
          const materials = new Set<InstanceType<typeof T.Material>>()
          model.traverse((part) => {
            if (!(part instanceof T.Mesh)) return
            geometries.add(part.geometry)
            for (const material of Array.isArray(part.material) ? part.material : [part.material]) {
              materials.add(material)
            }
          })
          geometries.forEach((geometry) => geometry.dispose())
          materials.forEach((material) => material.dispose())
        }
        release = disposeModel
        if (!active) { disposeModel(); return }

        const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
        renderer.setClearColor(0x000000, 0)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
        renderer.toneMapping = T.ACESFilmicToneMapping
        const scene = new T.Scene()
        const bounds = new T.Box3().setFromObject(model)
        const center = bounds.getCenter(new T.Vector3())
        const size = bounds.getSize(new T.Vector3())
        const extent = Math.max(size.x, size.y, size.z)
        model.position.sub(center)
        scene.add(model, new T.HemisphereLight(0xffe9cf, 0x604036, 2.4))
        const key = new T.DirectionalLight(0xffddaa, 2.7)
        key.position.set(-3, 5, 4)
        scene.add(key)

        const camera = new T.OrthographicCamera()
        camera.position.set(extent * 1.7, extent * 1.5, extent * 3)
        camera.lookAt(0, 0, 0)
        const canvas = renderer.domElement
        function draw() {
          if (!active || !element) return
          const { width, height } = element.getBoundingClientRect()
          if (!width || !height) return
          const aspect = width / height
          const span = extent * .60
          const horizontal = span * Math.max(1, aspect)
          const vertical = span * Math.max(1, 1 / aspect)
          camera.left = -horizontal
          camera.right = horizontal
          camera.top = vertical
          camera.bottom = -vertical
          camera.updateProjectionMatrix()
          renderer.setSize(Math.round(width), Math.round(height), false)
          renderer.render(scene, camera)
          element.dataset.rendered = 'true'
        }
        const resize = new ResizeObserver(draw)
        function onContextLost(event: Event) {
          event.preventDefault()
          if (element) delete element.dataset.rendered
        }
        release = () => {
          resize.disconnect()
          canvas.removeEventListener('webglcontextlost', onContextLost)
          canvas.removeEventListener('webglcontextrestored', draw)
          canvas.remove()
          delete element.dataset.rendered
          disposeModel()
          renderer.dispose()
          renderer.forceContextLoss()
        }
        canvas.addEventListener('webglcontextlost', onContextLost)
        canvas.addEventListener('webglcontextrestored', draw)
        element.append(canvas)
        draw()
        resize.observe(element)
      } catch {
        release?.()
        release = undefined
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect()
        void load()
      }
    }, { rootMargin: '64px' })
    observer.observe(element)
    return () => {
      active = false
      abort.abort()
      observer.disconnect()
      release?.()
    }
  }, [])

  return (
    <span ref={host} className={className} aria-hidden="true">
      <svg viewBox="0 0 100 80" width="100" height="80">
        <ellipse cx="50" cy="68" rx="37" ry="8" fill="#3f2619" opacity=".27" />
        <path d="M24 65l44-13 7 8-44 12zM29 53l47 13-4 7-47-13z" fill="#684233" stroke="#3d281d" strokeWidth="2" strokeLinejoin="round" />
        <path d="M50 10c-4 13-18 17-18 33 0 11 8 17 19 17s19-8 19-18c0-8-4-14-10-20 0 8-4 11-6 13 2-9 0-18-4-25z" fill="#ec7336" />
        <path d="M51 33c0 7-8 10-8 16a9 9 0 0018 0c0-5-2-7-4-10-1 6-5 4-6-6z" fill="#ffd279" />
      </svg>
    </span>
  )
}
