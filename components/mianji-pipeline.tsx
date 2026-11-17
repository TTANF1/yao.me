'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Locale } from '@/lib/locale'
import { getMianjiCopy } from '@/lib/mianji-data'
import styles from './mianji-project.module.css'

const motionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (callback: () => void) => {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}
const getReducedMotion = () => window.matchMedia(motionQuery).matches
const getServerReducedMotion = () => true

export function MianjiPipeline({ locale }: { locale: Locale }) {
  const t = getMianjiCopy(locale)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const reducedMotion = useSyncExternalStore(subscribe, getReducedMotion, getServerReducedMotion)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element) return
    let visible = false
    let timer: ReturnType<typeof setInterval> | undefined
    const update = () => {
      clearInterval(timer)
      const running = visible && !document.hidden && playing && !reducedMotion
      element.dataset.running = String(running)
      if (running) timer = setInterval(() => setStep((current) => (current + 1) % 4), 3000)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }, { threshold: .15 })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      clearInterval(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [playing, reducedMotion])

  const active = t.steps[step]
  const automatic = playing && !reducedMotion

  return (
    <div ref={root} className={styles.pipeline} data-running="false" data-mianji-demo>
      <div className={styles.demoToolbar}>
        <span><i aria-hidden="true" />{t.demoLabel}</span>
        <button type="button" aria-pressed={automatic} disabled={reducedMotion}
          onClick={() => setPlaying(!playing)}>{automatic ? 'Ⅱ' : '▷'} {automatic ? t.pause : t.play}</button>
      </div>
      <ol className={styles.pipelineTrack} aria-label={t.nav[0]}>
        {t.steps.map((item, index) => (
          <li key={item.title} data-active={step === index} data-complete={index < step}>
            <button type="button" aria-pressed={step === index} onClick={() => { setStep(index); setPlaying(false) }}>
              <span className={styles.nodeNumber}>{index < step ? '✓' : `0${index + 1}`}</span>
              <strong>{item.title}</strong>
              <span className={styles.nodeBody}>{item.body}</span>
              <span className={styles.nodeLine} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.stageDetail} aria-live={automatic ? 'off' : 'polite'} aria-atomic="true">
        <div className={styles.stageCopy}>
          <span className={styles.smallLabel}>{t.activeStage} / 0{step + 1}</span>
          <h3>{active.title}</h3>
          <p>{active.result}</p>
          <button type="button" className={styles.nextStep} onClick={() => { setStep((step + 1) % 4); setPlaying(false) }}>{t.next} <span aria-hidden="true">→</span></button>
        </div>
        <div className={styles.stageSample}>
          <div><span>{active.label}</span><strong>{active.value}</strong></div>
          <ul key={step}>{active.items.map((item, index) => <li key={item} style={{ animationDelay: `${index * 70}ms` }}><span aria-hidden="true">{step === 3 ? '↗' : '✓'}</span>{item}</li>)}</ul>
        </div>
      </div>
      <p className={styles.demoNote}>{t.workflowNote}</p>
    </div>
  )
}
