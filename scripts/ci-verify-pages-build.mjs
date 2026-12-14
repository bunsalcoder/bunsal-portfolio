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

const EMAILJS_PUBLIC_ENV = [
  'VITE_EMAILJS_SERVICE_ID',
  'VITE_EMAILJS_TEMPLATE_ID',
  'VITE_EMAILJS_PUBLIC_KEY',
]

function fillEmailJsEnvFromLocalFile() {
  const envPath = path.join(rootDir, '.env.local')
  if (!fs.existsSync(envPath)) return
  const text = fs.readFileSync(envPath, 'utf8')
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    const key = trimmed.slice(0, eq).trim()
    if (!EMAILJS_PUBLIC_ENV.includes(key)) continue
    if ((process.env[key] ?? '').trim()) continue
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    process.env[key] = value
  }
}

function collectJs(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) collectJs(full, out)
    else if (entry.name.endsWith('.js')) out.push(full)
  }
  return out
}

function assertEmailJsInlined() {
  if (process.env.REQUIRE_EMAILJS !== '1') return
  fillEmailJsEnvFromLocalFile()

  const bundle = collectJs(distDir)
    .map((file) => fs.readFileSync(file, 'utf8'))
    .join('\n')

  if (/VITE_EMAILJS_PRIVATE|EMAILJS_PRIVATE_KEY/.test(bundle)) {
    fail('Production bundle references an EmailJS private key. Remove it.')
  }

  for (const name of EMAILJS_PUBLIC_ENV) {
    const value = (process.env[name] ?? '').trim()
    if (!value) {
      fail(`${name} is missing or blank. Set the public repository secret before deploying.`)
    }
    if (value.length < 8) {
      fail(`${name} is too short to be a real EmailJS public value.`)
    }
    if (bundle.includes(`import.meta.env.${name}`)) {
      fail(`${name} was not statically replaced in the production bundle.`)
    }
    const encoded = JSON.stringify(value)
    if (!bundle.includes(value) && !bundle.includes(encoded)) {
      fail(
        `${name} was not inlined into the production bundle. Check that the Vite build sees the public env vars.`,
      )
    }
  }

  ok('EmailJS public configuration is inlined (values not printed).')
}

assertEmailJsInlined()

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
