#!/usr/bin/env node
/**
 * Place the gitignored resume PDF before a production CI build.
 *
 * Verified constraint: the local PDF is ~197 KB. GitHub Actions secrets are
 * capped at 64 KB each, so a base64-in-secret approach is not viable.
 *
 * Supported injection (first match wins):
 * 1. File already present at docs/<filename> (local / pre-step).
 * 2. Decrypt private/resume.pdf.gpg with RESUME_PDF_PASSPHRASE (preferred CI path).
 * 3. RESUME_PDF_URL — HTTPS URL to download the real PDF (optional fallback).
 *    Optional RESUME_PDF_AUTH_HEADER — full Authorization header value if needed.
 *
 * Never prints passphrase/URL/auth/PDF contents. Exits non-zero when
 * REQUIRE_RESUME_PDF=1 and the file cannot be supplied.
 */

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const cvFileName = 'HUL Bunsal - Full-Stack Application.pdf'
const destPath = path.join(rootDir, 'docs', cvFileName)
const encryptedPath = path.join(rootDir, 'private', 'resume.pdf.gpg')
const requireResume = process.env.REQUIRE_RESUME_PDF === '1'

function fail(message) {
  console.error(`[ci-prepare-resume] ${message}`)
  process.exit(1)
}

function ok(message) {
  console.log(`[ci-prepare-resume] ${message}`)
}

function ensureParent() {
  fs.mkdirSync(path.dirname(destPath), { recursive: true })
}

function validatePdf(bufferOrPath) {
  if (Buffer.isBuffer(bufferOrPath)) {
    if (!bufferOrPath || bufferOrPath.length < 5) return false
    return bufferOrPath.subarray(0, 5).toString('utf8') === '%PDF-'
  }

  if (!fs.existsSync(bufferOrPath)) return false
  const head = Buffer.alloc(5)
  const fd = fs.openSync(bufferOrPath, 'r')
  fs.readSync(fd, head, 0, 5, 0)
  fs.closeSync(fd)
  return head.toString('utf8') === '%PDF-'
}

function decryptFromGpg() {
  const passphrase = process.env.RESUME_PDF_PASSPHRASE ?? ''
  if (!passphrase.trim()) {
    fail(
      [
        'Found private/resume.pdf.gpg but RESUME_PDF_PASSPHRASE is missing.',
        'Set that repository secret to the passphrase used by npm run encrypt:resume.',
      ].join(' '),
    )
  }

  const gpgCheck = spawnSync('gpg', ['--version'], { encoding: 'utf8' })
  if (gpgCheck.status !== 0) {
    fail('gpg is required to decrypt private/resume.pdf.gpg.')
  }

  ensureParent()
  if (fs.existsSync(destPath)) fs.unlinkSync(destPath)

  const result = spawnSync(
    'gpg',
    [
      '--batch',
      '--yes',
      '--pinentry-mode',
      'loopback',
      '--passphrase-fd',
      '0',
      '--decrypt',
      '--output',
      destPath,
      encryptedPath,
    ],
    {
      input: passphrase,
      encoding: 'utf8',
    },
  )

  if (result.status !== 0) {
    if (fs.existsSync(destPath)) fs.unlinkSync(destPath)
    fail(
      'Failed to decrypt private/resume.pdf.gpg (wrong passphrase or corrupt ciphertext).',
    )
  }

  if (!validatePdf(destPath)) {
    if (fs.existsSync(destPath)) fs.unlinkSync(destPath)
    fail('Decrypted resume payload is not a PDF (missing %PDF- header).')
  }

  const size = fs.statSync(destPath).size
  ok(`Resume PDF decrypted from private/resume.pdf.gpg (${size} bytes).`)
}

async function downloadFromUrl(url) {
  const headers = {}
  const auth = process.env.RESUME_PDF_AUTH_HEADER
  if (auth) headers.Authorization = auth

  const response = await fetch(url, { headers, redirect: 'follow' })
  if (!response.ok) {
    fail(`RESUME_PDF_URL download failed with HTTP ${response.status}.`)
  }

  const buffer = Buffer.from(await response.arrayBuffer())
  if (!validatePdf(buffer)) {
    fail('Downloaded resume payload is not a PDF (missing %PDF- header).')
  }

  ensureParent()
  fs.writeFileSync(destPath, buffer)
  ok(`Resume PDF written from RESUME_PDF_URL (${buffer.length} bytes).`)
}

async function main() {
  if (fs.existsSync(destPath) && fs.statSync(destPath).isFile()) {
    if (!validatePdf(destPath)) {
      fail('Existing docs resume file is not a PDF.')
    }
    const size = fs.statSync(destPath).size
    ok(`Resume PDF already present (${size} bytes).`)
    return
  }

  if (fs.existsSync(encryptedPath) && fs.statSync(encryptedPath).isFile()) {
    decryptFromGpg()
    return
  }

  const url = process.env.RESUME_PDF_URL?.trim()
  if (url) {
    await downloadFromUrl(url)
    return
  }

  const message = [
    `Resume PDF missing at docs/${cvFileName}.`,
    'Preferred CI path: commit private/resume.pdf.gpg and set RESUME_PDF_PASSPHRASE',
    '(create ciphertext with npm run encrypt:resume).',
    'Fallback: set RESUME_PDF_URL (optional RESUME_PDF_AUTH_HEADER).',
    'Do not commit the plaintext PDF to the source branch.',
    'A single GitHub Actions secret cannot hold this file (~197 KB PDF;',
    'secret limit is 64 KB) — base64-in-secret is not supported.',
  ].join(' ')

  if (requireResume) fail(message)
  console.warn(`[ci-prepare-resume] ${message}`)
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error))
})
