#!/usr/bin/env node
/**
 * Post-build checks for GitHub Pages artifacts.
 * Does not print secret values or resume PDF contents.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const distDir = path.join(rootDir, 'dist')
const expectedBase = process.env.VITE_BASE_PATH?.trim() || '/'
const normalizedBase = expectedBase.endsWith('/')
  ? expectedBase
  : `${expectedBase}/`
const cvFileName = 'HUL Bunsal - Full-Stack Application.pdf'
const requireResume = process.env.REQUIRE_RESUME_PDF === '1'

function fail(message) {
  console.error(`[ci-verify-pages-build] ${message}`)
  process.exit(1)
}

function ok(message) {
  console.log(`[ci-verify-pages-build] ${message}`)
}

if (!fs.existsSync(distDir)) {
  fail('dist/ is missing — run npm run build first.')
}

const indexPath = path.join(distDir, 'index.html')
if (!fs.existsSync(indexPath)) fail('dist/index.html is missing.')

const indexHtml = fs.readFileSync(indexPath, 'utf8')
if (normalizedBase !== '/') {
  const marker = `src="${normalizedBase}assets/`
  if (!indexHtml.includes(marker) && !indexHtml.includes(`href="${normalizedBase}`)) {
    fail(
      `dist/index.html does not reference base path ${normalizedBase}. Check VITE_BASE_PATH.`,
    )
  }
  ok(`index.html references base ${normalizedBase}`)
} else {
  if (indexHtml.includes('src="/bunsal-portfolio/')) {
    fail('dist/index.html unexpectedly references /bunsal-portfolio/ with base /. ')
  }
  ok('index.html uses root base /')
}

const notFound = path.join(distDir, '404.html')
if (!fs.existsSync(notFound)) {
  fail('dist/404.html is missing (SPA fallback for GitHub Pages).')
}
ok('404.html present')

const resumePath = path.join(distDir, 'docs', cvFileName)
if (!fs.existsSync(resumePath)) {
  const message = `dist/docs/${cvFileName} is missing after build.`
  if (requireResume) fail(message)
  console.warn(`[ci-verify-pages-build] ${message}`)
} else {
  const size = fs.statSync(resumePath).size
  const head = Buffer.alloc(5)
  const fd = fs.openSync(resumePath, 'r')
  fs.readSync(fd, head, 0, 5, 0)
  fs.closeSync(fd)
  if (head.toString('utf8') !== '%PDF-') {
    fail('Copied resume file is not a PDF.')
  }
  ok(`Resume PDF present in dist/docs/ (${size} bytes)`)
}

const manifestPath = path.join(distDir, 'manifest.webmanifest')
if (!fs.existsSync(manifestPath)) fail('manifest.webmanifest missing from dist/.')
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
for (const icon of manifest.icons ?? []) {
  if (typeof icon.src === 'string' && icon.src.startsWith('/')) {
    fail(
      `manifest icon src "${icon.src}" is root-absolute; use a path relative to the manifest for project-site bases.`,
    )
  }
}
ok('manifest icon paths are base-safe')
