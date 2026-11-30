import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Work } from '../data.ts'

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

export function WorkCard({ work }: { work: Work }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const tokenRef = useRef(0)
  const hoveringRef = useRef(false)
  const [showMotion, setShowMotion] = useState(false)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const touchOnly = useMediaQuery('(hover: none) and (pointer: coarse)')
  const motionSrc = work.motion && !reducedMotion && !touchOnly ? work.motion : undefined

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
  }, [motionSrc])

  function reveal(shown: boolean) {
    setShowMotion(shown)
    videoRef.current?.classList.toggle('is-shown', shown)
  }

  function playFromStart() {
    const video = videoRef.current
    if (!video) return
    const token = ++tokenRef.current
    hoveringRef.current = true
    reveal(false)

    const begin = () => {
      if (tokenRef.current !== token || !hoveringRef.current) return
      video.play()?.catch(() => {
        if (tokenRef.current === token) reveal(false)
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

  function showLastFrame() {
    hoveringRef.current = false
    tokenRef.current += 1
    videoRef.current?.pause()
    reveal(false)
  }

  function onPointerEnter(event: PointerEvent<HTMLElement>) {
    if (!motionSrc || !isHoverPointer(event.pointerType)) return
    playFromStart()
  }

  function onPointerLeave(event: PointerEvent<HTMLElement>) {
    if (!motionSrc || !isHoverPointer(event.pointerType)) return
    showLastFrame()
  }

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
          onPlaying={() => {
            if (hoveringRef.current) reveal(true)
            else {
              videoRef.current?.pause()
              reveal(false)
            }
          }}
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
    <article className={className} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>
      {media}
      {copy}
    </article>
  )
}
