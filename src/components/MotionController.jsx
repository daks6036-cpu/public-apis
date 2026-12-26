'use client'

import { useEffect } from 'react'

const ROOT_REVEAL = '[data-reveal]:not(.feature-grid):not(.cat-grid):not(.api-grid):not(.tier-grid):not(.access-grid):not(.access-sample-grid):not(.why-row):not(.provider-grid):not(.motion-showcase-grid)'
const ITEM_REVEAL = '.feature-grid > *, .cat-grid > *, .api-grid > *, .tier-grid > *, .access-grid > *, .access-sample-grid > *, .why-row > *, .provider-grid > *, .motion-showcase-grid > *'
const REGISTER = `${ROOT_REVEAL}, ${ITEM_REVEAL}, .scene-3d`

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/**
 * Browser-side motion controller. It does not depend on CSS scroll timelines:
 * scroll, pointer parallax and reveal state work in older browsers too.
 * Without JavaScript every element keeps its normal, visible styles.
 */
export default function MotionController({ pathname }) {
  useEffect(() => {
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const scenes = new Set(document.querySelectorAll('.scene-3d'))
    const observed = new WeakSet()
    const pending = new Set()
    let revealObserver
    let mutationObserver
    let frame = 0
    let fallback = 0
    let disposed = false
    let pointerX = 0
    let pointerY = 0

    const revealElement = (element) => {
      pending.delete(element)
      element.classList.remove('motion-pending')
      element.classList.add('is-visible')
      revealObserver?.unobserve(element)
    }

    const update = () => {
      frame = 0
      if (disposed) return

      const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight)
      root.style.setProperty('--scroll-progress', clamp(window.scrollY / maxScroll).toFixed(4))

      // This also covers fast jumps where an IntersectionObserver entry is skipped.
      pending.forEach((element) => {
        if (!element.isConnected) {
          pending.delete(element)
          return
        }
        if (element.getBoundingClientRect().top < window.innerHeight * 0.94) revealElement(element)
      })

      scenes.forEach((scene) => {
        if (!scene.isConnected) {
          scenes.delete(scene)
          return
        }
        const rect = scene.getBoundingClientRect()
        const progress = clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height))
        const tiltX = 12 - progress * 24 + pointerY * 3
        const tiltY = -20 + progress * 40 + pointerX * 5
        scene.style.setProperty('--scene-tilt-x', `${tiltX.toFixed(2)}deg`)
        scene.style.setProperty('--scene-tilt-y', `${tiltY.toFixed(2)}deg`)
        scene.style.setProperty('--scene-shift', `${((0.5 - progress) * 18).toFixed(2)}px`)
        scene.style.setProperty('--scene-depth', `${(-20 + progress * 40).toFixed(2)}px`)
      })
    }

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
          revealElement(entry.target)
        })
      }, { rootMargin: '0px 0px -5% 0px', threshold: 0.06 })
    }

    const register = (node) => {
      if (node.nodeType !== 1) return
      const candidates = []
      if (node.matches(REGISTER)) candidates.push(node)
      node.querySelectorAll?.(REGISTER).forEach((element) => candidates.push(element))

      candidates.forEach((element) => {
        if (element.matches('.scene-3d')) {
          scenes.add(element)
          return
        }
        if (observed.has(element)) return
        observed.add(element)

        if (element.matches(ITEM_REVEAL)) {
          const index = Array.from(element.parentElement?.children || []).indexOf(element)
          element.dataset.motionItem = 'true'
          element.style.setProperty('--motion-delay', `${Math.min(Math.max(index, 0), 6) * 45}ms`)
        }

        const rect = element.getBoundingClientRect()
        if (rect.top > window.innerHeight * 0.94) {
          element.classList.add('motion-pending')
          pending.add(element)
          if (revealObserver) revealObserver.observe(element)
          else revealElement(element)
        } else {
          revealElement(element)
        }
      })
    }

    root.classList.add('motion-js')
    register(document.body)

    mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => mutation.addedNodes.forEach(register))
      scheduleUpdate()
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    // Last-resort fallback for a failed observer or an interrupted scroll event.
    fallback = window.setTimeout(() => {
      document.querySelectorAll('.motion-pending').forEach(revealElement)
      pending.clear()
    }, 3500)

    const onPointerMove = (event) => {
      if (!finePointer.matches) return
      pointerX = clamp((event.clientX / window.innerWidth - 0.5) * 2, -1, 1)
      pointerY = clamp((event.clientY / window.innerHeight - 0.5) * 2, -1, 1)
      scheduleUpdate()
    }
    const onPointerLeave = () => {
      pointerX = 0
      pointerY = 0
      scheduleUpdate()
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    root.addEventListener('mouseleave', onPointerLeave)
    scheduleUpdate()

    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
      revealObserver?.disconnect()
      mutationObserver?.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('pointermove', onPointerMove)
      root.removeEventListener('mouseleave', onPointerLeave)
      root.classList.remove('motion-js')
      document.querySelectorAll('.motion-pending').forEach((element) => element.classList.remove('motion-pending'))
      pending.clear()
      scenes.clear()
    }
  }, [pathname])

  return null
}
