# Bunsal Portfolio

Personal developer portfolio presented as an interactive 3D island. Visitors tour landmarks for About, Skills, Projects, Experience, Résumé, and Contact, with day/night lighting, free orbit, and a searchable menu.

**Applications / sections:** About Me, Tech Stack, Projects, Experience, Résumé, Contact.

---

## Technology Stack

| Area | Choice |
|---|---|
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| 3D | Three.js |
| Icons | Lucide + Font Awesome |
| Contact delivery | EmailJS (`@emailjs/browser`) |

Package manager: **npm** (`package-lock.json`).

---

## Prerequisites

- **Node.js 20 or newer** (see `.nvmrc` and `package.json` `engines`)
- **npm** (comes with Node)
- **Git**

Node 20+ is required. Vite 8 does not run on older Node versions. This repo sets `engines.node: ">=20"` and `.npmrc` `engine-strict=true`, so `npm install` fails on unsupported Node versions.

---

## Installation

```bash
git clone https://github.com/bunsalcoder/bunsal-portfolio.git
cd bunsal-portfolio
nvm use          # or otherwise switch to Node 20+
npm install
npm run dev
```

The dev server is Vite’s default local URL (typically `http://localhost:5173`).

---

## Environment Configuration

Contact form delivery uses EmailJS. Create `.env.local` in the project root and fill in the owner’s existing EmailJS values:

```env
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

| Variable | Required for Contact | Classification | Notes |
|---|---|---|---|
| `VITE_EMAILJS_SERVICE_ID` | Yes | Public frontend config | Inlined into the client bundle at build time (Vite `VITE_*`). |
| `VITE_EMAILJS_TEMPLATE_ID` | Yes | Public frontend config | Same as above. |
| `VITE_EMAILJS_PUBLIC_KEY` | Yes | Public frontend config | EmailJS browser Public Key — intended for client use. |
| EmailJS **Private Key** | Never in this app | Private secret | Do **not** put it in any `VITE_*` variable or commit it. |

- Copy placeholders from `.env.example` if helpful; keep real values only in `.env.local`.
- **Never commit** `.env.local` (gitignored along with `.env` and `.env.*.local`).
- Vite embeds `VITE_*` values at **build** time. Set them in CI/CD for production builds; runtime-only env injection on a static host will not update an already-built `dist/`.
- Restart the dev server after changing env vars (Vite reads them at startup).
- If any variable is missing, Contact fails honestly with a not-configured state and suggests mailto instead of pretending success.

Template parameters sent by the app: `to_name`, `from_name`, `from_email`, `reply_to`, `subject`, `message`. Keep the EmailJS dashboard template placeholders aligned with those names. Before public traffic, restrict EmailJS allowed origins and review sending limits in the EmailJS dashboard.

---

## Resume PDF Configuration

Expected local path (gitignored):

```text
docs/HUL Bunsal - Full-Stack Application.pdf
```

Public URL after build (when the file was present at build time):

| Environment | Resume URL |
|---|---|
| Local (`base` `/`) | `/docs/HUL Bunsal - Full-Stack Application.pdf` |
| GitHub Pages project site | `/bunsal-portfolio/docs/HUL Bunsal - Full-Stack Application.pdf` |

- The plaintext PDF is **intentionally excluded from Git** (entire `docs/` directory is gitignored).
- It is required for the Résumé panel in local development and for a complete production deploy.
- On `npm run build`, Vite’s `localStaticAssets` plugin copies the PDF into `dist/docs/` when the source file exists. Locally, a missing PDF warns and Résumé shows an honest unavailable state. Production CI sets `REQUIRE_RESUME_PDF=1` and **fails** if the PDF is missing.
- **Do not commit** the plaintext CV (`docs/*.pdf`) or `.resume-passphrase.local`.
- **Verified size (local file):** ~197 KB (`201152` bytes). GitHub Actions secrets are limited to **64 KB** each, so embedding the PDF (or base64) in a repository secret is **not viable**.
- **CI injection (preferred):** commit encrypted `private/resume.pdf.gpg` and set repository secret `RESUME_PDF_PASSPHRASE`. CI decrypts to `docs/…pdf` before build. Create/update the ciphertext with `npm run encrypt:resume`.
- **CI injection (optional fallback):** `RESUME_PDF_URL` (+ optional `RESUME_PDF_AUTH_HEADER`) if the encrypted file is absent.
- The workflow never prints the passphrase, URL, auth header, or PDF bytes.
- Do not change the public resume path/filename unless the file itself is renamed.

---

## Available Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Typecheck (`tsc -b`) then production build (`vite build`) |
| `npm run build:pages` | Production build with GitHub Pages project-site base `/bunsal-portfolio/` (requires resume PDF) |
| `npm run preview` | Serve the production `dist/` output locally |
| `npm run lint` | Run oxlint |
| `npm run prepare:resume` | CI helper — ensure resume PDF exists (local file, GPG decrypt, or URL) |
| `npm run encrypt:resume` | Encrypt `docs/…pdf` → `private/resume.pdf.gpg` for commit |
| `npm run verify:pages` | Post-build checks for base path, `404.html`, resume, manifest |
| `npm run smoke` | Production smoke build (dummy EmailJS env) + Playwright suite |
| `npm run test:smoke` | Re-run Playwright against an existing `dist/` / preview |

First-time Playwright setup (once per machine): `npx playwright install chromium`.

---

## Local Production Build

1. **Configure environment** — create `.env.local` with the three `VITE_EMAILJS_*` values (see above).
2. **Place the resume PDF** at `docs/HUL Bunsal - Full-Stack Application.pdf`.
3. **Build:**
   ```bash
   npm run build
   ```
   Use `npm run build` for local releases. Do **not** deploy the output of `npm run build:smoke` (it injects dummy EmailJS values for automated tests).
4. **Optional — simulate GitHub Pages base locally:**
   ```bash
   npm run build:pages
   npm run verify:pages
   npm run preview
   ```
   Preview then serves under `http://127.0.0.1:4173/bunsal-portfolio/`.
5. **Verify:**
   - **Résumé** — PDF loads / downloads at the base-aware `/docs/…` URL.
   - **Contact** — form submits when EmailJS env vars are set; without them, not-configured / mailto path remains honest.

---

## GitHub Pages deployment

**Classification:** GitHub **project site** for repository `bunsalcoder/bunsal-portfolio`.

| Item | Value |
|---|---|
| Repository | `https://github.com/bunsalcoder/bunsal-portfolio` |
| Production branch | `main` |
| Expected site URL | `https://bunsalcoder.github.io/bunsal-portfolio/` |
| Vite `base` in CI | `/bunsal-portfolio/` via `VITE_BASE_PATH` |
| Local `base` | `/` (default when `VITE_BASE_PATH` is unset) |

The workflow file is `.github/workflows/deploy-github-pages.yml`. It does **not** publish until GitHub Pages is enabled, secrets are set, and the workflow runs on `main` (or via `workflow_dispatch`).

### Required GitHub repository settings

1. **Settings → Pages → Build and deployment → Source:** GitHub Actions.
2. Ensure the `github-pages` environment exists (GitHub creates it on first Pages deploy; you may add required reviewers for an approval gate).
3. Merge deploy-ready work into `main` (active development may live on `develop`).

### Workflow behavior

On push to `main` or manual **Run workflow**:

1. `npm ci`
2. Fail if any of the three EmailJS secrets are missing (values are never printed)
3. `node scripts/ci-prepare-resume.mjs` (decrypt `private/resume.pdf.gpg`, or local/URL fallback)
4. `npm run lint`
5. `npx tsc -b`
6. `npm run build` (never `build:smoke`) with `VITE_BASE_PATH=/bunsal-portfolio/` and `REQUIRE_RESUME_PDF=1`
7. `node scripts/ci-verify-pages-build.mjs`
8. Upload `dist/` with `actions/upload-pages-artifact`
9. Deploy with `actions/deploy-pages` to the `github-pages` environment

### Required repository secrets

Configure under **Settings → Secrets and variables → Actions**:

| Secret name | Required | Purpose |
|---|---|---|
| `VITE_EMAILJS_SERVICE_ID` | Yes | EmailJS service id (public frontend config) |
| `VITE_EMAILJS_TEMPLATE_ID` | Yes | EmailJS template id (public frontend config) |
| `VITE_EMAILJS_PUBLIC_KEY` | Yes | EmailJS browser public key |
| `RESUME_PDF_PASSPHRASE` | Yes (preferred CI) | Passphrase that decrypts `private/resume.pdf.gpg` |
| `RESUME_PDF_URL` | Optional fallback | HTTPS URL to download the PDF if the encrypted file is absent |
| `RESUME_PDF_AUTH_HEADER` | Optional | Full `Authorization` header value if the PDF URL is protected |

Never add the EmailJS **Private Key**. Never commit `.env` / `.env.local`, `docs/*.pdf`, or `.resume-passphrase.local`.

### Resume PDF supply procedure (CI)

1. Place the real PDF at `docs/HUL Bunsal - Full-Stack Application.pdf` (gitignored).
2. Run `npm run encrypt:resume` — writes `private/resume.pdf.gpg` and (if needed) `.resume-passphrase.local`.
3. Set GitHub Actions secret `RESUME_PDF_PASSPHRASE` to the value in `.resume-passphrase.local` (do not commit that file).
4. Commit `private/resume.pdf.gpg` with the rest of the deploy prep (when you choose to commit).
5. Confirm CI writes `dist/docs/HUL Bunsal - Full-Stack Application.pdf` after decrypt + build.
6. When you update the CV: replace `docs/…pdf`, re-run `npm run encrypt:resume`, commit the new `.gpg` (passphrase can stay the same).

### Deploying future updates

1. Land changes on `main` (PR merge or direct push).
2. Confirm the **Deploy GitHub Pages** workflow is green.
3. Hard-refresh the live site; EmailJS allowed origins should include `https://bunsalcoder.github.io`.

Or use **Actions → Deploy GitHub Pages → Run workflow** for a manual rebuild of `main`.

### Custom domain later

1. Add the domain under **Settings → Pages → Custom domain** and configure DNS.
2. Change CI `VITE_BASE_PATH` from `/bunsal-portfolio/` to `/` (workflow `env` or a repository variable).
3. Rebuild and redeploy so asset URLs are root-absolute again.
4. Keep EmailJS allowed origins updated for the custom domain.

**PWA:** `manifest.webmanifest` uses relative icon paths and `start_url` / `scope` of `.` so installation metadata works under `/bunsal-portfolio/`. There is **no service worker**.

**SPA fallback:** `dist/404.html` is a copy of `index.html` for GitHub Pages unknown paths. The app has no client-side route tree today; the shell still boots from that fallback.

---

## Release checklist (quick)

- [ ] Node 20+ (`nvm use`)
- [ ] `npm ci`
- [ ] `.env.local` or CI secrets set for all three `VITE_EMAILJS_*` (public config only)
- [ ] Resume PDF present locally **or** `private/resume.pdf.gpg` + `RESUME_PDF_PASSPHRASE` for CI
- [ ] `npm run lint` and `npm run build` succeed
- [ ] Optional: `npm run build:pages` + `npm run verify:pages`
- [ ] `dist/docs/…pdf` exists after build
- [ ] `npm run preview` — Résumé PDF, Contact configured state, desktop + mobile island
- [ ] Optional: `npm run smoke` (smoke uses dummy EmailJS; does not send real mail)
- [ ] GitHub Pages source = GitHub Actions; secrets configured; EmailJS allowed origins updated
- [ ] Do not commit `docs/`, `.env.local`, or `tmp/`

---

## Updating portfolio content

Edit data modules under `src/data/`:

- `site.ts` — name, links, resume file metadata
- `about.ts` — About Me copy
- `experience.ts` — roles and timeline
- `projects.ts` — project cards and details (screenshots under each project’s `details.screenshots`)
- `skills.ts` — Tech Stack
- `contact.ts` — Contact copy and form limits

Island landmarks and chapter copy live in `src/island/chapters.ts`.

---

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| **Arrow keys** | Move to the previous / next island chapter |
| **Home** | Return to the island overview |
| **Ctrl/Cmd + K** | Open or close the menu and search |
| **Escape** | Close a details panel, or exit free orbit |

---

## Troubleshooting

| Issue | What to check |
|---|---|
| Unsupported Node.js version | Use Node 20+ (`nvm use`). `npm install` fails with `EBADENGINE` when `engine-strict` rejects older Node. |
| Missing dependencies | Run `npm install` from the repo root after cloning or pulling. |
| Missing EmailJS configuration | Ensure `.env.local` has all three `VITE_EMAILJS_*` values, then restart `npm run dev` / rebuild. |
| EmailJS template mismatch | Dashboard placeholders must match `to_name`, `from_name`, `from_email`, `reply_to`, `subject`, `message`. Prefer a portfolio-specific template body (not the EmailJS default footer copy). |
| Missing resume PDF | Place the real file at `docs/HUL Bunsal - Full-Stack Application.pdf`. Dev serves it via middleware; production build copies it into `dist/docs/`. |
| Production build failures | Confirm Node 20+, a clean `npm install`, and that `tsc -b` / Vite errors are resolved. A missing PDF warns but does not fail the build. |
| Island stays on the still fallback | WebGL 2 is unavailable. The tour, menu, and details panels still work. |
