import { site } from './site'

/** Copy and document metadata for the Resume application. */
export const resumeEyebrow = 'PROFESSIONAL DOCUMENT'

export const resumeHeading = 'Resume'

export const resumeSubtitle =
  'Professional experience, skills, and selected work.'

/** Where the real CV PDF must live for local serving and production builds. */
export const resumeAssetPath = `docs/${site.resumeFileName}`

/**
 * Measured from the actual CV PDF (A4, 2 pages).
 * Do not invent page counts — keep in sync with the file in docs/.
 */
export const resumeDocument = {
  fileName: site.resumeFileName,
  url: site.resumeUrl,
  format: 'PDF',
  pageCount: 2,
  pageWidthPts: 595.5,
  pageHeightPts: 842.25,
  pageLabel: 'A4',
} as const

export const resumeZoomSteps = [
  50, 75, 90, 100, 110, 125, 150, 175, 200,
] as const

export type ResumeZoomPercent = (typeof resumeZoomSteps)[number]
