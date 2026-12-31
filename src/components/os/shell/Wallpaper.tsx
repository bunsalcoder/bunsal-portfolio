import { useEffect, useRef } from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import AngkorScene from './AngkorScene'
import PhotoPairScene from './PhotoPairScene'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  getWallpaperMeta,
  WALLPAPER_BY_ID,
  isLiveWallpaperId,
  isPhotoWallpaperId,
} from '../../../os/wallpapers'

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
  const isSkyDragon =
    meta.id === 'photo-sky-dragon' || meta.id === 'photo-sky-dragon-light'
  const isAngkor = meta.id === 'photo-angkor' || meta.id === 'photo-angkor-light'
  const videoRef = useRef<HTMLVideoElement>(null)
  const preferStatic = useOsReducedMotion()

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
      ) : isAngkor ? (
        <AngkorScene night={meta.id === 'photo-angkor'} animate={!preferStatic} />
      ) : isSkyDragon ? (
        <PhotoPairScene
          lightSrc={WALLPAPER_BY_ID['photo-sky-dragon-light'].src ?? ''}
          darkSrc={WALLPAPER_BY_ID['photo-sky-dragon'].src ?? ''}
          night={meta.id === 'photo-sky-dragon'}
        />
      ) : isPhoto && meta.src ? (
        <>
          <div
            key={meta.id}
            className="os-wallpaper-photo absolute inset-0"
            style={{ backgroundImage: `url(${meta.src})` }}
          />
          <div className="os-wallpaper-photo-veil absolute inset-0" />
        </>
      ) : null}
    </div>
  )
}
