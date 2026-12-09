# BUNSAL OS

Personal developer portfolio presented as an interactive desktop operating system simulation.

Open apps from the dock or side navigation, manage windows (focus, minimize, maximize, resize, show desktop), switch themes and accents in System Settings / Control Center, and use desktop interactions such as the context menu, App Switcher, Spotlight search (`Ctrl+K`), and keyboard shortcuts.

**Session vs persisted state:** Theme, accent, wallpaper, dock/widget visibility, motion prefs, brightness, weather location/cache, world-clock cities, calendar events, and Focus Timer preferences/session state persist in `localStorage`. Window positions, sizes, open/minimized/maximized state, and stacking order are session-only — a reload opens a clean desktop. Within a visit, move/resize/minimize/maximize still behave normally and stay clamped to the usable stage.

**Applications:** About Me, Projects, Experience, Tech Stack, Resume, Contact, System Settings.

---

## Technology Stack

| Area | Choice |
|---|---|
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 |
| Motion | Motion |
| Icons | Font Awesome |
| Contact delivery | EmailJS (`@emailjs/browser`) |
| Weather | Open-Meteo (free non-commercial forecast + geocoding) |
| World Clock | Browser `Intl` + IANA timezones (no API) |
| Calendar | Local month view + personal events (`localStorage`) |
| System Monitor | Browser runtime / network / optional JS heap (no fabricated hardware) |
| Focus Timer | Pomodoro-style focus / break timer (deadline-based, local only) |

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
- No other application feature flags or API keys are required. Weather uses Open-Meteo without a key.

Template parameters sent by the app: `to_name`, `from_name`, `from_email`, `reply_to`, `subject`, `message`. Keep the EmailJS dashboard template placeholders aligned with those names. Before public traffic, restrict EmailJS allowed origins and review sending limits in the EmailJS dashboard.

---

## Weather (Open-Meteo)

The Widget Center weather card uses the free [Open-Meteo](https://open-meteo.com/en/docs) Forecast and Geocoding APIs. **No API key is required.** Open Widget Center from the menu bar grid icon.

- **License:** Open-Meteo’s free API is intended for **non-commercial** use. This portfolio demo qualifies; do not reuse the same client path for a commercial product without Open-Meteo’s commercial terms.
- **Location:** Visitors choose a city (geocoding search) or allow a **one-time** browser geolocation fix. Coordinates are rounded (~3 decimals) and stored only in `localStorage` (`os-weather`) on the visitor’s device for forecast refresh — they are not sent to any first-party backend.
- **Units:** Forecasts are requested in metric (°C, km/h, mm). Celsius/Fahrenheit is a display preference under System Settings → Widgets (`weatherTemperatureUnit` in `os-desktop-prefs`).
- **Refresh:** Successful results are cached locally and refreshed about every 15 minutes while the tab is visible; failed refreshes keep the last valid cache and mark it stale.

---

## World Clock

The Widget Center World Clock card shows live local times for pinned cities using the browser’s native `Intl.DateTimeFormat` API and IANA timezone identifiers. **No API key or network request is required.**

- **Defaults:** Phnom Penh, London, New York, Tokyo.
- **Management:** Add/search curated cities, remove, and reorder on the widget; duplicate IANA zones are blocked.
- **Persistence:** Visibility and city list live in `os-desktop-prefs` (`showWorldClockWidget`, `worldClockCities`) via System Settings → Widgets.
- **Updates:** One shared one-second timer (pauses while the tab is hidden; resyncs on return). Offsets follow DST rules from Intl — never hardcoded.

---

## Calendar

The Widget Center Calendar card shows a compact local-timezone month grid with optional personal events. **No API or backend is required.** Events are never seeded with fictional appointments.

- **Events:** Title + date required; optional start/end time and notes. Create, edit, and delete from the expanded widget.
- **Persistence:** Event data lives in a dedicated versioned `os-calendar` key (separate from `os-desktop-prefs`). Visibility is `showCalendarWidget` under System Settings → Widgets.
- **Dates:** Civil `YYYY-MM-DD` keys in the visitor’s local timezone — no UTC day-shift bugs; leap years and month lengths use native `Date` math.
- **Reminders:** Optional in-session browser notifications for timed events, only after an explicit “Enable reminders” click. They do **not** fire when the tab is closed (no service worker).

---

## System Monitor

The Widget Center System Monitor card surfaces **browser-accessible** runtime and connectivity information only. It does **not** invent CPU, GPU, disk, battery, or physical RAM metrics.

- **Compact view:** Online/offline status, page uptime, optional effective connection type, and JavaScript heap summary when `performance.memory` exists.
- **Details:** Runtime (uptime, visibility, online), Memory (JS heap used/total — clearly labeled as browser heap, not system RAM), Network (online + Network Information API fields when supported), and Browser environment (name, platform, viewport, pixel ratio).
- **Lifecycle:** Online/offline, visibility, resize, and connection `change` events; a one-second visibility-aware tick for uptime/heap refresh. Unsupported APIs show Unavailable/Unsupported — never simulated gauges.
- **Persistence:** Visibility via `showSystemMonitorWidget` in `os-desktop-prefs` (System Settings → Widgets).

---

## Focus Timer

The Widget Center Focus Timer card is a Pomodoro-style productivity timer for Focus, Short Break, and Long Break sessions. **No API or backend is required.**

- **Timing:** Deadline-based (not tick subtraction), so remaining time stays accurate after background tab throttling, visibility changes, and reloads.
- **Sessions:** Only completed Focus sessions are counted. Switching modes or resetting never fabricates history. After four Focus sessions (configurable), a Long Break is recommended.
- **Persistence:** Versioned `os-focus-timer` store (preferences, stats, active deadline). Visibility via `showFocusTimerWidget` in `os-desktop-prefs` (System Settings → Widgets).
- **Notifications:** In-app Notification Center alerts on completion. Optional browser alerts only after an explicit permission click, and only while the tab is open.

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
- It is required for the Resume application in local development and for a complete production deploy.
- On `npm run build`, Vite’s `localStaticAssets` plugin copies the PDF into `dist/docs/` when the source file exists. Locally, a missing PDF warns and Resume shows an honest unavailable state. Production CI sets `REQUIRE_RESUME_PDF=1` and **fails** if the PDF is missing.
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
| `npm run test:unit` | Playwright unit specs under `e2e/unit` |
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
   - **Resume** — PDF loads / downloads at the base-aware `/docs/…` URL.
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

### Asset size notes (GitHub Pages)

Inspected local `public/` (~114 MB). Largest live-wallpaper files are ~11–23 MB (under GitHub’s soft ~100 MB per-file publishing guideline). Total published site size after build is on the order of ~115 MB (under the soft ~1 GB site guideline). Live wallpapers dominate bandwidth; they were **not** deleted or recompressed in this preparation. Revisit separate media hosting only with owner approval.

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
- [ ] `npm run preview` — Resume PDF, Contact configured state, desktop + mobile shells
- [ ] Optional: `npm run test:unit` / `npm run smoke` (smoke uses dummy EmailJS; does not send real mail)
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
- `contact.ts` / `resume.ts` — Contact and Resume copy / document metadata

---

## Keyboard shortcuts

Source of truth: `src/os/keyboard.ts` (`OS_SHORTCUTS`), wired by `src/hooks/useOsKeyboardShortcuts.ts`, Spotlight (`useSpotlightSearch`), and the App Switcher. Do not treat this README as ahead of that registry.

Desktop window-management chords apply only at **viewport width ≥ 1024px** (tablet/mobile stay touch-first). Spotlight (`Ctrl+K`) works on all viewports. Behavior can vary by **host OS**, **browser**, **keyboard layout**, **browser extensions**, and whether the **browser tab has focus**. A web app **cannot** reliably override native OS shortcuts or reserved browser commands even when it calls `preventDefault`.

**Shared conditions (window-management chords):** ignored while focus is in an editable field (`input` / `textarea` / `select` / contenteditable), while a shell overlay (menubar panel, popover, dialog, Spotlight) is open, or while the App Switcher is open — except App Switcher Tab chords, which are handled before those checks. `Ctrl` is the primary modifier on non-Apple platforms; `Cmd` (Meta) on Apple.

| Shortcut | Action | Context | Limitations & alternatives |
|---|---|---|---|
| **Alt + Tab** / **Shift + Alt + Tab** / **Ctrl + Alt + Tab** | Open or cycle the App Switcher among open apps (including minimized). Release **Alt** to confirm, or click an item. While open: **Enter** / **Space** confirm; arrow keys move selection; **Escape** dismisses. | Desktop ≥1024px; ≥1 open app. Tab chords still work in editable fields. Plain **Ctrl+Tab** / **Cmd+Tab** are left to the browser. | **Host OS often steals Alt+Tab** (sometimes Ctrl+Alt+Tab) before the page sees it — cannot be overridden in-browser. When keys reach the page, Alt+Tab cycles forward, Shift+Alt+Tab backward, and **Ctrl+Alt+Tab** is the in-app fallback. Window blur mid-hold cancels without activating. **Alternatives:** bottom Dock, desktop side-nav icons, click a window. |
| **Ctrl + K** / **Super + Space** | Open or close Spotlight universal search (apps, projects, navigation, actions). While open: arrow keys move selection; **Enter** opens; **Escape** closes. | All viewports. Ignored while typing in editable fields outside Spotlight. | **Super/Meta+Space is often stolen** by the host OS (system Spotlight / launcher / input source). Prefer **Ctrl+K**, Dock → Search, or the mobile dock Search button. |
| **Escape** | Dismiss Spotlight, App Switcher, desktop context menu, or menubar popovers. Does **not** close app windows. | Shell overlays / Spotlight / App Switcher. | Rarely intercepted. Close/switch apps via traffic lights or Dock instead. |
| **Ctrl/Cmd + W** | Close the frontmost visible app window. | Desktop ≥1024px; frontmost app; not in editable / overlay / switcher. | Browsers often close the **browser tab** instead; extensions may bind this too. **Alternatives:** traffic-light close; reopen from Dock. |
| **Ctrl/Cmd + M** | Minimize the frontmost visible app window. | Same as close. | On macOS, **Cmd+M** commonly minimizes the **browser window**. **Alternatives:** traffic-light minimize; Dock icon toggle on the frontmost app. |
| **Ctrl/Cmd + Shift + M** | Restore minimized app windows. | Desktop ≥1024px; not in editable / overlay / switcher. | Less often reserved, still subject to focus/extensions. **Alternatives:** Dock or App Switcher. |
| **Ctrl/Cmd + Shift + F** | Toggle maximize / restore for the frontmost app. | Same as close. | May conflict with browser/extension find or fullscreen-style chords. **Alternative:** traffic-light maximize. |
| **Ctrl/Cmd + Alt + D** | Toggle Show Desktop (hide / restore windows). | Desktop ≥1024px; not in editable / overlay / switcher. | Some OS/browser/extension chords may still intercept Alt+D-style bindings. **Alternatives:** Dock → Show Desktop; empty-desktop context menu → Show Desktop / Restore Windows. |
| **Ctrl/Cmd + ,** | Open System Settings (Appearance). | Desktop ≥1024px; not in editable / overlay / switcher. | Often reserved for the **browser’s own Settings**. **Alternatives:** Dock → System Settings; side-nav Settings icon; context menu → System Settings. |
| **Ctrl + Alt + →** | Switch to the next virtual desktop (wraps). | All viewports; ignored in editable fields. | Uses **Ctrl+Alt** (not Cmd) to reduce macOS Spaces collisions. **Alternatives:** menubar desktop indicator; Mission Control strip. |
| **Ctrl + Alt + ←** | Switch to the previous virtual desktop (wraps). | Same as next desktop. | Same limitations as next desktop. |
| **Ctrl + Shift + Alt + N** | Create a new virtual desktop and switch to it. | All viewports; ignored in editable fields; soft max of 9 desktops. | Prefer Mission Control **New** or the menubar workspace menu when the chord is unavailable. |

Virtual desktops persist under `localStorage` key `os-virtual-desktops` (versioned). Window geometry remains session-only; desktop membership is restored on reload. Mission Control lists windows from **all** desktops; the normal desktop stage shows only the active desktop’s windows.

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
| Alt+Tab opens the host OS switcher, not BUNSAL OS | Expected on many systems — the OS intercepts the chord first. Try **Ctrl+Alt+Tab** when the page has focus, or use the Dock / side-nav. See [Keyboard shortcuts](#keyboard-shortcuts). |
| Super/Meta+Space does nothing in the browser | Expected — the OS often intercepts it. Use **Ctrl+K** or Dock → Search instead. |
| Ctrl/Cmd+W closes the browser tab | Expected browser reservation. Use the window traffic-light close control instead. |
