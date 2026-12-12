import { useEffect, useRef } from 'react'
import { characterHeight, characterWidth, loadCharacterFrames } from '@/lib/archive-character-webp'
import styles from './archive-character.module.css'

const enterMs = 480
const exitMs = 400
const hiddenMs = 12_000

export function ArchiveCharacter() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const folder = canvas?.closest('button')
    if (!canvas || !context || !folder) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false
    let loading: AbortController | undefined
    let frames: Awaited<ReturnType<typeof loadCharacterFrames>> | undefined
    let slide: Animation | undefined
    let frameRequest = 0
    let timer = 0
    let nextPeekAt = 0

    const shouldPlay = () => inView && !document.hidden && !reducedMotion.matches
    const stop = () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frameRequest)
      slide?.cancel()
      slide = undefined
      context.clearRect(0, 0, characterWidth, characterHeight)
    }

    const play = () => {
      if (!frames || !shouldPlay()) return
      const cycleFrames = frames
      const actionMs = cycleFrames.reduce((total, frame) => total + frame.duration, 0)
      const duration = enterMs + actionMs + exitMs
      const tucked = 'translateX(0) rotate(0deg)'
      const peek = 'translateX(var(--archive-character-slide)) rotate(-16deg)'
      const motion = canvas.animate([
        { transform: tucked, easing: 'cubic-bezier(.22,.68,.26,1)' },
        { transform: peek, offset: enterMs / duration },
        { transform: peek, offset: (enterMs + actionMs) / duration, easing: 'cubic-bezier(.5,0,.75,.45)' },
        { transform: tucked },
      ], { duration })
      slide = motion

      let nextFrame = 0
      let nextFrameAt = 0
      const draw = () => {
        const elapsed = Number(motion.currentTime)
        const actionTime = Math.max(0, elapsed - enterMs)
        // Apply intermediate rectangles even when a delayed paint skips frames.
        while (nextFrame < cycleFrames.length && nextFrameAt <= actionTime) {
          const previous = cycleFrames[nextFrame - 1]
          if (previous?.dispose) {
            context.clearRect(previous.x, previous.y, previous.bitmap.width, previous.bitmap.height)
          }
          const { bitmap, x, y, duration } = cycleFrames[nextFrame]
          context.clearRect(x, y, bitmap.width, bitmap.height)
          context.drawImage(bitmap, x, y)
          nextFrameAt += duration
          nextFrame++
        }

        if (elapsed >= duration) {
          stop()
          nextPeekAt = performance.now() + hiddenMs
          timer = window.setTimeout(play, hiddenMs)
        } else {
          frameRequest = requestAnimationFrame(draw)
        }
      }
      draw()
    }

    const update = () => {
      if (!shouldPlay()) {
        stop()
        loading?.abort()
        loading = undefined
        return
      }
      if (slide || loading) return
      if (frames) {
        window.clearTimeout(timer)
        const delay = nextPeekAt - performance.now()
        if (delay > 0) timer = window.setTimeout(play, delay)
        else play()
        return
      }

      const request = new AbortController()
      loading = request
      void loadCharacterFrames(request.signal).then((decoded) => {
        if (request.signal.aborted) {
          decoded.forEach(({ bitmap }) => bitmap.close())
          return
        }
        frames = decoded
        play()
      }).catch(() => {
        // The folder stays usable if the decorative asset fails to load.
      }).finally(() => {
        if (loading === request) loading = undefined
      })
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    observer.observe(folder)
    reducedMotion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
      stop()
      loading?.abort()
      frames?.forEach(({ bitmap }) => bitmap.close())
    }
  }, [])

  return (
    <span className={styles.mask} aria-hidden="true">
      <canvas ref={canvasRef} width={characterWidth} height={characterHeight} className={styles.character} />
    </span>
  )
}
