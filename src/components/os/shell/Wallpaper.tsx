import { useEffect, useRef, useState } from 'react'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  getWallpaperMeta,
  isLiveWallpaperId,
  isPhotoWallpaperId,
} from '../../../os/wallpapers'

const REDUCE_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function readSystemReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCE_MOTION_QUERY).matches
}

/**
 * Desktop wallpaper — CSS atmospheres, photo mode, or muted looping live video.
 * Theme-aware via .dark; variant via data-wallpaper. No WebGL.
 * Live assets load only for the active live selection; reduce-motion uses poster.
 * Video remounts per wallpaper id so source swaps apply immediately.
 */
export default function Wallpaper() {
  const { desktop } = useOsSettings()
  const meta = getWallpaperMeta(desktop.wallpaperId)
  const isPhoto = isPhotoWallpaperId(meta.id)
  const isLive = isLiveWallpaperId(meta.id)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [systemReduceMotion, setSystemReduceMotion] = useState(
    readSystemReducedMotion,
  )

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(REDUCE_MOTION_QUERY)
    const sync = () => setSystemReduceMotion(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  const preferStatic = systemReduceMotion || desktop.reduceMotion

  useEffect(() => {
    const video = videoRef.current
    if (!video || !isLive || preferStatic) return

    video.muted = true
    video.load()
    const play = () => {
      void video.play().catch(() => {
        // Autoplay can still be blocked; poster remains visible.
      })
    }
    play()
    return () => {
      video.pause()
    }
  }, [isLive, preferStatic, meta.id, meta.webmSrc, meta.mp4Src])

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden transition-[opacity,filter] duration-[var(--duration-theme)] ease-[var(--ease-out)]"
      data-wallpaper={meta.id}
      data-wallpaper-kind={meta.kind}
      aria-hidden
    >
      {isLive && meta.posterSrc ? (
        <>
          {preferStatic ? (
            <div
              key={`poster-${meta.id}`}
              className="os-wallpaper-live-poster absolute inset-0"
              style={{ backgroundImage: `url(${meta.posterSrc})` }}
            />
          ) : (
            <video
              key={meta.id}
              ref={videoRef}
              className="os-wallpaper-live absolute inset-0"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={meta.posterSrc}
            >
              {meta.webmSrc ? (
                <source src={meta.webmSrc} type="video/webm" />
              ) : null}
              {meta.mp4Src ? (
                <source src={meta.mp4Src} type="video/mp4" />
              ) : null}
            </video>
          )}
          <div className="os-wallpaper-live-veil absolute inset-0" />
        </>
      ) : isPhoto && meta.src ? (
        <>
          <div
            key={meta.id}
            className="os-wallpaper-photo absolute inset-0"
            style={{ backgroundImage: `url(${meta.src})` }}
          />
          <div className="os-wallpaper-photo-veil absolute inset-0" />
        </>
      ) : (
        <>
          <div className="os-wallpaper-premium absolute inset-0" />

          <div className="os-wallpaper-orb os-wallpaper-orb--primary absolute" />
          <div className="os-wallpaper-orb os-wallpaper-orb--secondary absolute" />
          <div className="os-wallpaper-orb os-wallpaper-orb--accent absolute" />

          <div className="os-wallpaper-ribbon os-wallpaper-ribbon--a absolute inset-0" />
          <div className="os-wallpaper-ribbon os-wallpaper-ribbon--b absolute inset-0" />

          <div className="os-wallpaper-veil absolute inset-0" />
        </>
      )}
    </div>
  )
}
