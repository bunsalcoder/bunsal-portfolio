/**
 * Two photographic wallpapers (day + night) that stay mounted and cross-fade
 * when the theme changes, instead of swapping instantly.
 */
export default function PhotoPairScene({
  lightSrc,
  darkSrc,
  night,
}: {
  lightSrc: string
  darkSrc: string
  night: boolean
}) {
  return (
    <>
      <div
        className="os-wallpaper-photo absolute inset-0 transition-opacity duration-[1600ms] ease-in-out"
        style={{ backgroundImage: `url(${lightSrc})`, opacity: night ? 0 : 1 }}
      />
      <div
        className="os-wallpaper-photo absolute inset-0 transition-opacity duration-[1600ms] ease-in-out"
        style={{ backgroundImage: `url(${darkSrc})`, opacity: night ? 1 : 0 }}
      />
      <div className="os-wallpaper-photo-veil absolute inset-0" />
    </>
  )
}
