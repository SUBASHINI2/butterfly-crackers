'use client'

import React, { useEffect, useRef } from 'react'
import type { FireworksOptions } from 'fireworks-js'

export default function FireworksWithSound() {
  const containerRef = useRef<HTMLDivElement | null>(null)

  // HTMLAudio path (desktop)
  const ambientRef = useRef<HTMLAudioElement | null>(null)

  // WebAudio path (desktop)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const audioBufferRef = useRef<AudioBuffer | null>(null)

  // Mobile manual audio
  const mobileAudioRef = useRef<HTMLAudioElement | null>(null)
  const mobileAudioPlayed = useRef(false)
  const mobileUnlocked = useRef(false) // new: whether a touch unlocked audio permissions

  const interacted = useRef(false)
  const minPlayTimer = useRef<number | null>(null)
  const stopTimer = useRef<number | null>(null)
  const fireworksRef = useRef<any | null>(null)

  // gesture handler refs so we can remove them
  const onPointerDownRef = useRef<(...args: any[]) => Promise<void> | void>(() => { })
  const onTouchStartRef = useRef<(...args: any[]) => Promise<void> | void>(() => { })
  const onTouchEndRef = useRef<(...args: any[]) => Promise<void> | void>(() => { })
  const onScrollRef = useRef<(...args: any[]) => Promise<void> | void>(() => { })
  const onClickRef = useRef<(...args: any[]) => Promise<void> | void>(() => { })

  useEffect(() => {
    let mounted = true
    const startedAt = Date.now()
    const isMobile = window.innerWidth < 767
    const intensityValue = isMobile ? 20 : 60

    // Helper: unlock mobile audio permission (play briefly then pause — no audible playback)
    const unlockMobileAudio = async () => {
      if (mobileUnlocked.current) return
      try {
        const a = new Audio('/assets/sounds/skyshots.mp3')
        a.preload = 'auto'
        a.loop = false
        a.volume = 0
        // attempt to play/pause inside gesture to unlock audio
        await a.play().catch(() => { })
        try {
          a.pause()
          a.currentTime = 0
        } catch { }
        // store a small reference so we can re-use if needed for immediate play
        mobileAudioRef.current = a
        mobileUnlocked.current = true
      } catch (e) {
        // ignore errors; unlocking failed
      }
    }

    // Helper: play mobile audio for 5s (only called after unlock + scroll)
    const playMobileAudioForFiveSeconds = async () => {
      if (mobileAudioPlayed.current) return
      mobileAudioPlayed.current = true

      try {
        // Prefer re-using the unlocked audio element if available; otherwise create
        const a = mobileAudioRef.current ?? new Audio('/assets/sounds/skyshots.mp3')
        a.preload = 'auto'
        a.loop = false
        a.currentTime = 0
        // set volume to normal before play
        a.volume = 1
        await a.play().catch(() => { })
        mobileAudioRef.current = a

        // stop after 5s
        const stopAfter = window.setTimeout(() => {
          try {
            a.pause()
            a.currentTime = 0
          } catch { }
        }, 5000)
          ; (mobileAudioRef as any).__stopTimeout = stopAfter
      } catch (e) {
        // swallow play errors
      }
    }

    // Desktop: existing attemptStartAudio (unchanged behavior)
    async function startAll() {
      const module = await import('fireworks-js')
      const Fireworks = module.Fireworks ?? module.default ?? module
      if (!mounted || !containerRef.current) return

      // If mobile -> skip preloading library audio and webaudio entirely
      if (!isMobile) {
        // Preload HTMLAudio (muted) as a fast attempt
        try {
          const a = new Audio('/assets/sounds/skyshots.mp3')
          a.preload = 'auto'
          a.loop = true
          a.muted = true
          a.volume = 0
          await a.play().catch(() => { })
          ambientRef.current = a
        } catch {
          // ignore
        }

        // Preload raw audio data for WebAudio fallback
        fetch('/assets/sounds/skyshots.mp3')
          .then((r) => r.arrayBuffer())
          .then((buf) => {
            ; (audioBufferRef as any).__raw = buf
          })
          .catch(() => { })
      }

      // Handler that attempts to start audible audio (desktop only).
      const attemptStartAudio = async (): Promise<boolean> => {
        if (interacted.current) return false

        // Only run desktop path
        if (isMobile) return false

        // First try HTMLAudio
        const tryHtmlAudio = async (): Promise<boolean> => {
          const a = ambientRef.current
          if (!a) return false
          try {
            a.pause()
            a.currentTime = 0
            await a.play()
            a.muted = false
            a.volume = 0
            let vol = 0
            const fade = window.setInterval(() => {
              vol += 0.12
              if (!a) {
                clearInterval(fade)
                return
              }
              a.volume = Math.min(vol, 1)
              if (vol >= 1) clearInterval(fade)
            }, 60)
            return true
          } catch (err) {
            return false
          }
        }

        const htmlOk = await tryHtmlAudio()
        if (htmlOk) {
          interacted.current = true
          minPlayTimer.current = window.setTimeout(() => { }, 5000)
          return true
        }

        // WebAudio fallback
        try {
          const AudioContextCtor =
            (window as any).AudioContext || (window as any).webkitAudioContext
          if (!AudioContextCtor) return false

          let ctx: any = audioCtxRef.current
          if (!ctx) {
            ctx = new AudioContextCtor()
            audioCtxRef.current = ctx
          }

          let gain: any = gainNodeRef.current
          if (!gain) {
            gain = ctx.createGain()
            gain.gain.value = 0
            gain.connect(ctx.destination)
            gainNodeRef.current = gain
          }

          if (!audioBufferRef.current) {
            const raw = (audioBufferRef as any).__raw
            if (raw) {
              try {
                audioBufferRef.current = await ctx.decodeAudioData(raw.slice(0))
              } catch {
                const resp = await fetch('/assets/sounds/skyshots.mp3')
                const ab = await resp.arrayBuffer()
                audioBufferRef.current = await ctx.decodeAudioData(ab)
              }
            } else {
              const resp = await fetch('/assets/sounds/skyshots.mp3')
              const ab = await resp.arrayBuffer()
              audioBufferRef.current = await ctx.decodeAudioData(ab)
            }
          }

          const src = ctx.createBufferSource()
          src.buffer = audioBufferRef.current!
          src.loop = true
          src.connect(gainNodeRef.current!)
          src.start(0)
          sourceRef.current = src

          const now = ctx.currentTime
          gain.gain.cancelScheduledValues(now)
          gain.gain.setValueAtTime(0, now)
          gain.gain.linearRampToValueAtTime(1, now + 0.6)

          if (ctx.state === 'suspended') {
            try {
              await ctx.resume()
            } catch { }
          }

          interacted.current = true
          minPlayTimer.current = window.setTimeout(() => { }, 5000)
          return true
        } catch (e) {
          console.warn('WebAudio fallback failed', e)
          return false
        }
      }

      // Named listeners (mobile: touch -> unlock only; scroll -> play if unlocked)
      onPointerDownRef.current = async () => {
        if (isMobile) {
          // touch/pointerdown unlocks audio permission but does NOT play sound
          if (Date.now() - startedAt <= 10000) {
            await unlockMobileAudio()
          }
          return
        }
        await attemptStartAudio()
      }
      onTouchStartRef.current = async () => {
        if (isMobile) {
          if (Date.now() - startedAt <= 10000) {
            await unlockMobileAudio()
          }
          return
        }
        await attemptStartAudio()
      }
      onTouchEndRef.current = async () => {
        if (isMobile) {
          // don't play on touchend; only unlock
          if (Date.now() - startedAt <= 10000) {
            await unlockMobileAudio()
          }
          return
        }
        await attemptStartAudio()
      }
      onScrollRef.current = async () => {
        if (isMobile) {
          // On scroll, only play if we've unlocked permission earlier and within the 10s window
          if (Date.now() - startedAt <= 10000 && mobileUnlocked.current && !mobileAudioPlayed.current) {
            await playMobileAudioForFiveSeconds()
          }
          return
        }
        await attemptStartAudio()
      }
      onClickRef.current = async () => {
        if (isMobile) {
          // treat click like touch: unlock only
          if (Date.now() - startedAt <= 10000) {
            await unlockMobileAudio()
          }
          return
        }
        await attemptStartAudio()
      }

      // add listeners (passive where appropriate)
      document.addEventListener('pointerdown', onPointerDownRef.current as EventListener, { passive: true })
      document.addEventListener('touchstart', onTouchStartRef.current as EventListener, { passive: true })
      document.addEventListener('touchend', onTouchEndRef.current as EventListener, { passive: true })
      document.addEventListener('scroll', onScrollRef.current as EventListener, { passive: true })
      document.addEventListener('click', onClickRef.current as EventListener, { passive: true })

      // FIREWORKS SETUP (audio-less on mobile; library still used for visuals)
      const options: Partial<FireworksOptions> = {
        hue: { min: 0, max: 345 },
        acceleration: 1.0,
        brightness: { min: 39, max: 46 },
        decay: { min: 0.011, max: 0.02 },
        delay: { min: 100, max: 100 },
        explosion: 10,
        flickering: 0,
        intensity: intensityValue,
        friction: 0.97,
        gravity: 1.5,
        opacity: 0.4,
        particles: 200,
        traceLength: 3.0,
        traceSpeed: 6,
        rocketsPoint: { min: 49, max: 49 },
        lineWidth: {
          explosion: { min: 0, max: 0 },
          trace: { min: 0, max: 4.35 },
        },
        lineStyle: 'round',
        autoresize: true,
        // @ts-ignore
        mouse: { click: true, move: false },
      }

      fireworksRef.current = new Fireworks(containerRef.current, options)
      fireworksRef.current.start()

      // STOP after 10s + fade out visuals and audio (desktop)
      stopTimer.current = window.setTimeout(() => {
        try {
          fireworksRef.current?.stop(true)
          fireworksRef.current?.destroy?.()
        } catch { }

        // HTMLAudio fade-out (desktop ambientRef)
        const a = ambientRef.current
        if (a && !a.muted) {
          let vol = a.volume
          const fade = setInterval(() => {
            vol -= 0.1
            if (!a) {
              clearInterval(fade)
              return
            }
            a.volume = Math.max(0, vol)
            if (vol <= 0) {
              clearInterval(fade)
              a.pause()
              a.currentTime = 0
            }
          }, 80)
        }

        // WebAudio fade-out
        try {
          const ctx = audioCtxRef.current
          const gain = gainNodeRef.current
          const src = sourceRef.current
          if (gain && ctx) {
            const now = ctx.currentTime
            gain.gain.cancelScheduledValues(now)
            gain.gain.setValueAtTime(gain.gain.value, now)
            gain.gain.linearRampToValueAtTime(0, now + 1.2)
            setTimeout(() => {
              try {
                src?.stop()
              } catch { }
            }, 1300)
          }
        } catch (e) {
          // ignore
        }

        // remove gesture listeners after everything ends
        try {
          document.removeEventListener('pointerdown', onPointerDownRef.current as EventListener)
          document.removeEventListener('touchstart', onTouchStartRef.current as EventListener)
          document.removeEventListener('touchend', onTouchEndRef.current as EventListener)
          document.removeEventListener('scroll', onScrollRef.current as EventListener)
          document.removeEventListener('click', onClickRef.current as EventListener)
        } catch { }

      }, 10000)
    } // end startAll

    startAll().catch((e) => console.error('startAll failed', e))

    // Also remove gesture listeners after the 10 second mobile window to avoid unnecessary handlers
    const removeAfterWindow = window.setTimeout(() => {
      try {
        document.removeEventListener('pointerdown', onPointerDownRef.current as EventListener)
        document.removeEventListener('touchstart', onTouchStartRef.current as EventListener)
        document.removeEventListener('touchend', onTouchEndRef.current as EventListener)
        document.removeEventListener('scroll', onScrollRef.current as EventListener)
        document.removeEventListener('click', onClickRef.current as EventListener)
      } catch { }
    }, 10000)

    return () => {
      mounted = false
      if (stopTimer.current) clearTimeout(stopTimer.current)
      if (minPlayTimer.current) clearTimeout(minPlayTimer.current)
      clearTimeout(removeAfterWindow)

      try {
        fireworksRef.current?.stop(true)
        fireworksRef.current?.destroy?.()
      } catch { }

      // remove gesture listeners
      try {
        document.removeEventListener('pointerdown', onPointerDownRef.current as EventListener)
        document.removeEventListener('touchstart', onTouchStartRef.current as EventListener)
        document.removeEventListener('touchend', onTouchEndRef.current as EventListener)
        document.removeEventListener('scroll', onScrollRef.current as EventListener)
        document.removeEventListener('click', onClickRef.current as EventListener)
      } catch { }

      // cleanup desktop audio resources
      try {
        ambientRef.current?.pause()
        ambientRef.current = null
      } catch { }
      try {
        sourceRef.current?.stop()
      } catch { }
      try {
        gainNodeRef.current?.disconnect()
        gainNodeRef.current = null
        audioCtxRef.current?.close().catch(() => { })
        audioCtxRef.current = null
      } catch { }
      audioBufferRef.current = null

      // cleanup mobile audio
      try {
        const m = mobileAudioRef.current
        if (m) {
          try {
            m.pause()
            m.currentTime = 0
          } catch { }
          const tt = (mobileAudioRef as any).__stopTimeout
          if (tt) clearTimeout(tt)
        }
        mobileAudioRef.current = null
      } catch { }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-[9999] w-full h-full"
    />
  )
}

