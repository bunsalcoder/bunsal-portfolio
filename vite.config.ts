import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vite'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const faviconPath = path.join(rootDir, 'favicon.svg')
const docsDir = path.join(rootDir, 'docs')
const cvFileName = 'HUL Bunsal - Full-Stack Application.pdf'

const cvRelativeSrc = path.join('docs', cvFileName)

/**
 * Vite `base` for GitHub Pages project sites (`/REPO/`) vs local/custom-domain (`/`).
 * Set `VITE_BASE_PATH` in CI (e.g. `/bunsal-portfolio/`). Omit or `/` for local and custom domains.
 */
function resolveBasePath(): string {
  const raw = process.env.VITE_BASE_PATH
  if (raw === undefined || raw === '') return '/'
  return raw.endsWith('/') ? raw : `${raw}/`
}

const basePath = resolveBasePath()
const basePrefix = basePath === '/' ? '' : basePath.replace(/\/$/, '')

/** Serve root favicon + gitignored docs/ CV in dev; copy into dist on build. */
function localStaticAssets(): Plugin {
  return {
    name: 'local-static-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? '').split('?')[0] ?? '')
        const pathWithoutBase =
          basePrefix && url.startsWith(basePrefix)
            ? url.slice(basePrefix.length) || '/'
            : url

        if (pathWithoutBase === '/favicon.svg' && fs.existsSync(faviconPath)) {
          res.setHeader('Content-Type', 'image/svg+xml')
          fs.createReadStream(faviconPath).pipe(res)
          return
        }

        if (pathWithoutBase.startsWith('/docs/')) {
          const relative = pathWithoutBase.slice('/docs/'.length)
          const filePath = path.normalize(path.join(docsDir, relative))
          if (
            filePath.startsWith(docsDir) &&
            fs.existsSync(filePath) &&
            fs.statSync(filePath).isFile()
          ) {
            res.setHeader('Content-Type', 'application/pdf')
            res.setHeader(
              'Content-Disposition',
              `inline; filename="${path.basename(filePath)}"`,
            )
            fs.createReadStream(filePath).pipe(res)
            return
          }
        }

        next()
      })
    },
    closeBundle() {
      const distDir = path.join(rootDir, 'dist')
      if (!fs.existsSync(distDir)) return

      if (fs.existsSync(faviconPath)) {
        fs.copyFileSync(faviconPath, path.join(distDir, 'favicon.svg'))
      }

      // GitHub Pages serves custom 404.html for unknown paths under the site.
      // Compatible with this app (no client routes — same shell boots from any path).
      const indexHtml = path.join(distDir, 'index.html')
      const notFoundHtml = path.join(distDir, '404.html')
      if (fs.existsSync(indexHtml) && !fs.existsSync(notFoundHtml)) {
        fs.copyFileSync(indexHtml, notFoundHtml)
      }

      const cvSrc = path.join(docsDir, cvFileName)
      const cvDest = path.join(distDir, 'docs', cvFileName)
      const requireResume = process.env.REQUIRE_RESUME_PDF === '1'
      const cvPublicPath = `${basePath}docs/${cvFileName}`

      if (!fs.existsSync(cvSrc)) {
        const message = [
          `Resume PDF missing at ${cvRelativeSrc}.`,
          `Production builds will not serve ${cvPublicPath}.`,
          'Place the real CV PDF at that path (gitignored) and rebuild.',
          'Do not commit the PDF or add a placeholder.',
        ].join(' ')

        if (requireResume) {
          this.error(message)
          return
        }

        this.warn(message)
        return
      }

      fs.mkdirSync(path.dirname(cvDest), { recursive: true })
      fs.copyFileSync(cvSrc, cvDest)
    },
  }
}

export default defineConfig({
  base: basePath,
  plugins: [react(), tailwindcss(), localStaticAssets()],
})
