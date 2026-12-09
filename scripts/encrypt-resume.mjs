#!/usr/bin/env node
/**
 * Encrypt the local (gitignored) resume PDF for safe commit.
 *
 * Usage:
 *   npm run encrypt:resume
 *
 * Passphrase resolution (first match wins):
 *   1. RESUME_PDF_PASSPHRASE env
 *   2. .resume-passphrase.local (gitignored)
 *   3. Generate a new passphrase into .resume-passphrase.local
 *
 * Output: private/resume.pdf.gpg (safe to commit; ciphertext only)
 * Never prints the passphrase or PDF bytes.
 */

import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const cvFileName = 'HUL Bunsal - Full-Stack Application.pdf'
const pdfPath = path.join(rootDir, 'docs', cvFileName)
const outPath = path.join(rootDir, 'private', 'resume.pdf.gpg')
const passphrasePath = path.join(rootDir, '.resume-passphrase.local')

function fail(message) {
  console.error(`[encrypt-resume] ${message}`)
  process.exit(1)
}

function ok(message) {
  console.log(`[encrypt-resume] ${message}`)
}

function resolvePassphrase() {
  const fromEnv = process.env.RESUME_PDF_PASSPHRASE
  if (fromEnv && fromEnv.length > 0) return { passphrase: fromEnv, source: 'env' }

  if (fs.existsSync(passphrasePath)) {
    const passphrase = fs.readFileSync(passphrasePath, 'utf8').replace(/\n$/, '')
    if (!passphrase) fail('.resume-passphrase.local is empty.')
    return { passphrase, source: 'file' }
  }

  const passphrase = crypto.randomBytes(32).toString('base64')
  fs.writeFileSync(passphrasePath, `${passphrase}\n`, { mode: 0o600 })
  return { passphrase, source: 'generated' }
}

function validatePdf(filePath) {
  const head = Buffer.alloc(5)
  const fd = fs.openSync(filePath, 'r')
  fs.readSync(fd, head, 0, 5, 0)
  fs.closeSync(fd)
  return head.toString('utf8') === '%PDF-'
}

if (!fs.existsSync(pdfPath)) {
  fail(`Missing plaintext PDF at docs/${cvFileName}. Place the real CV there first.`)
}
if (!validatePdf(pdfPath)) {
  fail(`docs/${cvFileName} is not a PDF.`)
}

const gpgCheck = spawnSync('gpg', ['--version'], { encoding: 'utf8' })
if (gpgCheck.status !== 0) {
  fail('gpg is required (GnuPG). Install gpg and retry.')
}

const { passphrase, source } = resolvePassphrase()
fs.mkdirSync(path.dirname(outPath), { recursive: true })
if (fs.existsSync(outPath)) fs.unlinkSync(outPath)

const result = spawnSync(
  'gpg',
  [
    '--batch',
    '--yes',
    '--pinentry-mode',
    'loopback',
    '--passphrase-fd',
    '0',
    '--symmetric',
    '--cipher-algo',
    'AES256',
    '--output',
    outPath,
    pdfPath,
  ],
  {
    input: passphrase,
    encoding: 'utf8',
  },
)

if (result.status !== 0) {
  fail(`gpg encrypt failed: ${(result.stderr || result.stdout || 'unknown error').trim()}`)
}

const size = fs.statSync(outPath).size
ok(`Wrote private/resume.pdf.gpg (${size} bytes).`)
ok(
  source === 'generated'
    ? 'Generated .resume-passphrase.local (gitignored). Add its value to GitHub secret RESUME_PDF_PASSPHRASE.'
    : source === 'file'
      ? 'Used passphrase from .resume-passphrase.local.'
      : 'Used passphrase from RESUME_PDF_PASSPHRASE.',
)
ok('Do not commit docs/*.pdf or .resume-passphrase.local. Commit private/resume.pdf.gpg only.')
