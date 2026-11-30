import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Work } from '../data.ts'

/** Card center must sit this close to the viewport center, as a fraction of viewport height. */
const centerBandRatio = 0.18

function isHoverPointer(pointerType: string) {
  return pointerType === 'mouse' || pointerType === 'pen'
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const apply = () => setMatches(media.matches)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [query])

  return matches
}

function viewportCenter() {
  const visual = window.visualViewport
  const height = visual?.height ?? window.innerHeight
  const top = visual?.offsetTop ?? 0
  return { mid: top + height / 2, band: height * centerBandRatio }
}

export function WorkCard({ work }: { work: Work }) {
  const cardRef = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const tokenRef = useRef(0)
  const hoverRef = useRef(false)
  const activeRef = useRef(false)
  const ownerRef = useRef<'none' | 'hover' | 'view'>('none')
  const autoplayedRef = useRef(false)
  const playFromStartRef = useRef<(reason: 'hover' | 'view') => void>(() => {})
  const [showMotion, setShowMotion] = useState(false)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const motionSrc = work.motion && !reducedMotion ? work.motion : undefined

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
  }, [motionSrc])

  function reveal(shown: boolean) {
    setShowMotion(shown)
    videoRef.current?.classList.toggle('is-shown', shown)
  }

  function playFromStart(reason: 'hover' | 'view') {
    const video = videoRef.current
    if (!video) return
    const underway = activeRef.current && !video.ended && (video.currentTime < 0.05 || !video.paused)
    if (underway) return

    const token = ++tokenRef.current
    activeRef.current = true
    ownerRef.current = reason
    reveal(false)

    const begin = () => {
      if (tokenRef.current !== token || !activeRef.current) return
      video.play()?.catch(() => {
        if (tokenRef.current !== token) return
        activeRef.current = false
        ownerRef.current = 'none'
        reveal(false)
      })
    }

    if (video.currentTime < 0.001) {
      begin()
      return
    }

    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked)
      begin()
    }
    video.addEventListener('seeked', onSeeked)
    video.currentTime = 0
  }

  playFromStartRef.current = playFromStart

  function stopHoverPlay() {
    if (ownerRef.current !== 'hover') return
    tokenRef.current += 1
    activeRef.current = false
    ownerRef.current = 'none'
    videoRef.current?.pause()
    reveal(false)
  }

  function onPointerEnter(event: PointerEvent<HTMLElement>) {
    if (!motionSrc || !isHoverPointer(event.pointerType)) return
    hoverRef.current = true
    playFromStart('hover')
  }

  function onPointerLeave(event: PointerEvent<HTMLElement>) {
    if (!isHoverPointer(event.pointerType)) return
    hoverRef.current = false
    stopHoverPlay()
  }

  function onPlaying() {
    if (activeRef.current) reveal(true)
    else {
      videoRef.current?.pause()
      reveal(false)
    }
  }

  function onEnded() {
    activeRef.current = false
    if (hoverRef.current && ownerRef.current === 'hover') return
    ownerRef.current = 'none'
    reveal(false)
  }

  useEffect(() => {
    const node = cardRef.current
    if (!motionSrc || !node) return

    const check = () => {
      if (autoplayedRef.current) return
      const rect = node.getBoundingClientRect()
      if (rect.height < 1) return
      const cardMid = rect.top + rect.height / 2
      const { mid, band } = viewportCenter()
      if (Math.abs(cardMid - mid) > band) return
      autoplayedRef.current = true
      playFromStartRef.current('view')
    }

    let frame = 0
    const stop = () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.visualViewport?.removeEventListener('scroll', schedule)
      window.visualViewport?.removeEventListener('resize', schedule)
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        check()
        if (autoplayedRef.current) stop()
      })
    }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.visualViewport?.addEventListener('scroll', schedule)
    window.visualViewport?.addEventListener('resize', schedule)
    return stop
  }, [motionSrc])

  const copy = (
    <span className={work.onDark ? 'card-copy on-dark' : 'card-copy'}>
      <span className="card-title">{work.title}</span>
      <span className="card-sub">{work.subtitle}</span>
    </span>
  )

  const media = (
    <>
      {work.image ? (
        <img className="card-photo" src={work.image} alt="" draggable={false} />
      ) : (
        <span className="placeholder" role="img" aria-label={`${work.title} placeholder`} />
      )}
      {motionSrc ? (
        <video
          ref={videoRef}
          className={showMotion ? 'card-photo card-video is-shown' : 'card-photo card-video'}
          src={motionSrc}
          poster={work.image}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          controls={false}
          loop={false}
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={onPlaying}
          onEnded={onEnded}
        />
      ) : null}
    </>
  )

  const className = ['card', work.href ? 'card-link' : '', work.motion ? 'has-motion' : '']
    .filter(Boolean)
    .join(' ')

  if (work.href) {
    return (
      <a
        ref={(node) => {
          cardRef.current = node
        }}
        className={className}
        href={work.href}
        target="_blank"
        rel="noreferrer"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        {media}
        {copy}
      </a>
    )
  }

  return (
    <article
      ref={(node) => {
        cardRef.current = node
      }}
      className={className}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {media}
      {copy}
    </article>
  )
}
