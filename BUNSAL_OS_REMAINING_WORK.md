# BUNSAL OS — Remaining Work Master Backlog

**Document type:** Audit & planning only (no feature implementation).  
**Created:** 2026-12-04  
**Scope:** Post–Step 13 remaining work for the Bunsal OS portfolio (`/home/bunsal/project/personal/portfolio`).

---

## A. Executive Summary

### Current project status

BUNSAL OS is a React + TypeScript + Vite desktop-shell portfolio. Through **Phase 1–2** and **Steps 3–13** (Dec 4, 2026 numbering), the product delivers:

- Design tokens and light/dark theming  
- Desktop shell (wallpaper, menu bar, docks, shortcuts, greeting)  
- Window manager (open/focus/minimize/maximize/resize/z-order/show-desktop)  
- Seven apps: About, Projects, Experience, Tech Stack, Resume, Contact, System Settings  
- Control Center, widgets, Notification Center  
- Desktop interactions (context menu, Alt+Tab switcher, keyboard shortcuts)  
- Visual polish pass with multi-viewport theme QA  

There is **no checked-in step report series** in the repo (`docs/` contains only the gitignored resume PDF; project markdown is essentially `README.md`). History for this audit comes from the **repository**, **live build/lint runs**, and **Cursor agent transcripts** from Dec 3–4, 2026.

### Overall completion assessment

**Feature scope for the 13-step plan: substantially complete.** Every named step has a corresponding implementation in source and a completion report in transcripts. Remaining work is concentrated in:

1. **Production/ops readiness** (resume PDF remote/CI strategy, contact endpoint; Node 20 + local PDF copy done).  
2. **Content gaps** that were intentionally left empty rather than fabricated (experience achievements, screenshots, and LinkedIn now filled).  
3. **Verification debt** from Step 13 (live contact inbox eyeball; context menu closed in BUN-006; minimize stack closed in BUN-004; App Switcher keyboard closed in BUN-005).  
4. **Optional polish** that was deferred for stability or honesty (edge snap, full menubar actions; live weather shipped in BUN-024).

**Completion percentage (explained):** Treating each of the 13 implementation steps as equal weight, and scoring a step “done” when its core deliverables exist in the repo (not when every optional polish item is finished): **13 / 13 steps delivered ≈ 100% of planned step scope**. Treating “production-ready public release” as a separate bar (ops + content + unverified bugs): **not 100%** — see P0/P1 items below. This is **not** a story-point estimate of remaining effort.

### Most important remaining concerns

1. **Resume PDF still needs a remote/CI strategy** — local production builds copy the gitignored PDF into `dist/docs/` (BUN-001 done); clones/CI without that file still ship a Resume empty state until a separate deploy-time asset strategy exists.  
2. **Contact EmailJS is integrated** (BUN-002) with corrected template params (`to_name`, `from_name`, `from_email`, `reply_to`, `subject`, `message`). BUN-007 re-verified form/API/UI paths; owner should still polish the EmailJS template body (`{{subject}}` + drop default footer) and confirm inbox field population. Missing env vars still fail honestly with `not_configured`; BUN-013 surfaces that state before submit with mailto as the primary path.  
3. **Step 13 contact E2E largely closed in BUN-007** (validation, states, EmailJS 200, failure paths). Inbox eyeball still needs owner confirmation. Context menu (BUN-006), App Switcher keyboard (BUN-005), and minimize-under-stack (BUN-004) are fixed.  
4. **Portfolio visual content gaps** — project screenshots filled (BUN-010); LinkedIn added from owner URL (BUN-011); experience achievements enriched from CV (BUN-012).

### Ready for final release?

**Not yet for a fully production-ready public release**, if “release” means: Resume PDF available in every deploy environment (remote/CI strategy still open after BUN-001 local fix), contact EmailJS template polished + inbox fields owner-confirmed (BUN-007 remaining). (Node 20+ is now enforced via `engines` + `.npmrc` `engine-strict` — BUN-003 done. Local Resume PDF copy — BUN-001 done. EmailJS wired + param mapping fixed — BUN-002 done. Contact form/API/UI re-verified — BUN-007. Context menu re-verified — BUN-006 done.)

**Yes as a portfolio demo / preview** on a machine with Node 20, the local CV PDF, and EmailJS env vars present (recommend updating the EmailJS template copy away from the default “EmailJS team” footer and including `{{subject}}` in the body).

---

## B. Completed Work

Major areas that appear implemented and, where noted, verified in Step 13 or earlier completion reports:

| Area | Evidence |
|---|---|
| Design tokens & theme foundation | `src/index.css`, `src/os/designTokens.ts`, `src/os/accents.ts`, FOUC bootstrap in `src/main.tsx` |
| Desktop environment | `Desktop.tsx`, `Wallpaper.tsx`, `MenuBar.tsx`, `BottomDock.tsx`, `SideNav.tsx`, `DesktopGreeting.tsx` |
| About Me app | `AboutApp.tsx` + `data/about.ts` / `site.ts` |
| Projects app | `ProjectsApp.tsx` + `data/projects.ts` (search, filters, detail) |
| Experience app | `ExperienceApp.tsx` + `data/experience.ts` |
| Tech Stack app | `SkillsApp.tsx` + `data/skills.ts` |
| Window manager + geometry fixes | `WindowManagerContext.tsx`, `Window.tsx`, `windowGeometry.ts` |
| Resume app | `ResumeApp.tsx` + Vite `localStaticAssets` plugin for `/docs/` PDF |
| Contact app | `ContactApp.tsx` + `services/contactSubmission.ts` (honest failure modes) |
| Control Center & System Settings | `ControlCenter.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx` (prefs persisted) |
| Widgets & Notification Center | Profile on desktop; **Widget Center** (BUN-041) hosts Weather / World Clock / Calendar / System Monitor / Focus Timer (BUN-042); Quick Actions + Control Center (mobile); `NotificationCenter.tsx` + event-driven Contact notifications (BUN-034) |
| Desktop interactions | `DesktopContextMenu.tsx`, `AppSwitcher.tsx`, `useOsKeyboardShortcuts.ts`, `keyboard.ts` |
| Visual polish | Step 13 token/shell/app consistency fixes; dark/light + multi-viewport browser QA |
| Engineering baseline (Node 20) | `tsc -b` pass; `vite build` pass on Node 20.19.5; oxlint with 4 fast-refresh warnings only |

---

## C. Incomplete or Missing Work

Confirmed against repository and/or step reports. Suggestions are **not** listed here (see §F).

| ID | Title | Category | Source | Status | Priority | Description | Acceptance criteria | Dependencies | Effort |
|---|---|---|---|---|---|---|---|---|---|
| BUN-001 | Ensure Resume PDF in every production build | Engineering / Ops | Step 8, Phase 20 (older lineage), `.gitignore` | **Complete** (local builds, 2026-12-07) — remote/CI PDF strategy still open | **P0** | `docs/` stays gitignored. Vite `localStaticAssets` copies `docs/HUL Bunsal - Full-Stack Application.pdf` → `dist/docs/` on `closeBundle` when present; emits an actionable build warning (no placeholder) when missing. Verified: PDF lands at Resume URL path; `git check-ignore` still matches `docs/`; `npm run build` / `npm run lint` pass on Node 20. | Local `vite build` includes the real PDF at `/docs/HUL Bunsal - Full-Stack Application.pdf` when source exists; missing PDF warns clearly; PDF remains untracked. **Remaining:** separate production/CI strategy to provide the PDF without committing it to GitHub (not implemented in BUN-001). | None | Small |
| BUN-002 | Integrate EmailJS for Contact form delivery | Functionality | Step 9 | **Complete** (2026-12-07; param mapping fix same day) | **P0** | `@emailjs/browser` via env: `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` (`.env.local` gitignored; `.env.example` placeholders). **Template params aligned to dashboard placeholders:** `to_name` (= site name Bunsal), `from_name`, `from_email`, `reply_to` (= visitor email), `subject`, `message`. Recipient fixed in EmailJS To Email. Missing creds → `not_configured`. Loading / duplicate-submit prevention / success-only-after-200 / errors preserve input. Live browser probe: EmailJS `200 OK` with correct `template_params`; Contact UI showed **Message sent**. **Manual dashboard still recommended:** replace default “EmailJS team” body with portfolio format using `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`; keep Reply-To `{{reply_to}}`; To Email = owner. Builds: lint (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20.19.5. Owner inbox field confirmation remains **BUN-007**. | Frontend mapping matches template vars; EmailJS 200 + success UI verified; dashboard copy polish + inbox eyeball check still owner/BUN-007. | EmailJS dashboard template edit (manual) | Medium |
| BUN-003 | Enforce Node 20+ for build/dev | Engineering | Phase 1–2, Steps 12–13 | **Complete** (2026-12-07) | **P0** | Vite 8 fails on Node 18 (`styleText`). Enforced via `package.json` `engines.node: ">=20"`, `.npmrc` `engine-strict=true`, `.nvmrc` `20`, README. No CI present (not added). Verified: Node 18 `npm install` → EBADENGINE; Node 20.19.5 build/lint pass. | `package.json` `engines` (and optionally CI) reject Node &lt; 20; README remains accurate; clean build on Node 20. | None | Small |
| BUN-004 | Re-verify minimize under stacked windows | Functionality / QA | Step 13 remaining | **Complete** (2026-12-07) | **P1** | **Reproduced.** Root cause: (1) `minimize`/`close`/`toggle` left `topZ` on a hidden window so `isActive` went empty and dock toggle focused instead of minimizing; (2) minimized frames kept `pointer-events: auto` while fading, blocking windows beneath; (3) edge resize handles (`z-index: 5`) sat above title chrome, stealing traffic-light hits. **Fix:** retarget `topZ` via `topZAfterHiding` / `frontmostVisibleId`; `isActive` = visible frontmost; toggle uses visible frontmost; Window stays mounted while open with immediate `pointerEvents: none` when minimized; titlebar/split raised above resize hits. Files: `WindowManagerContext.tsx`, `Window.tsx`, `index.css`. Verified scenarios A–D in Cursor browser (1440×900): traffic-light + dock minimize/restore, stacked focus handoff, maximize/Show Desktop/close still OK. `oxlint` (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20. **Limitation:** Show Desktop restore order inversion (pre-existing) not changed; Motion enter opacity can appear stuck in automation CDP but state/hit-testing verified. | Minimize traffic light and dock minimize work with ≥2 overlapping windows; next visible window becomes active; no click-through / blocked controls from stacked chrome. | None | Small |
| BUN-005 | Re-verify App Switcher keyboard flow | Functionality / QA | Step 12–13 | **Complete** (2026-12-07) | **P1** | **Verified + hardened.** App-level Alt+Tab / Shift+Alt+Tab / Ctrl+Alt+Tab (fallback) open→cycle→confirm (Alt release or click) and Escape dismiss work when the page receives keys. Minimized apps stay listed and restore via `openApp`. Stale IDs reconciled against live `openAppIds`; confirm ignores closed ids. Removed AnimatePresence exit path that could leave a stuck blocking overlay when Motion frames pause. **Browser/OS:** Host OS often steals physical Alt+Tab before the page (known; BUN-016). In-app fallback `Ctrl+Alt+Tab`; dock/side nav remain UI paths. Cursor browser `browser_press_key` Alt+Tab reached the page; physical host WM intercept not claimed universal. Files: `useOsKeyboardShortcuts.ts`, `AppSwitcher.tsx`, `Desktop.tsx`, `keyboard.ts`. Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20. | Switcher opens/cycles/focuses when keys reach the page; Escape dismisses; minimized restore; no stuck overlay; OS intercept documented with fallback + dock. | None | Small |
| BUN-006 | Re-verify desktop context menu | UI / QA | Step 12–13 | **Complete** (2026-12-07) | **P1** | **Verified + hardened.** Empty-desktop right-click opens custom menu near pointer (native menu suppressed); windows/dock/menubar/shortcuts/widgets correctly excluded. Viewport clamp keeps menu fully on-screen at corners/edges/dock-adjacent empty spots. Dismissal: outside mousedown, action click, Escape, resize/scroll listeners (cleaned up). **Bug:** menu stayed open when App Switcher opened via Ctrl/Alt+Tab (no mousedown). **Fix:** clear `contextMenu` when `switcher.open` in `Desktop.tsx`. **Actions verified in Cursor browser (1440×900, reduce-motion for window opacity):** System Settings → Appearance; Change Wallpaper… → Wallpaper section + wallpaper UI; Hide/Show Desktop Icons; Hide/Show Desktop Widgets; Show Desktop / Restore Windows (labels flip). Light theme menu tokens sampled (`--surface-menu` white glass, text `#182238`). Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20. **Limitation:** no automated unit tests in repo; native browser menu still allowed on chrome (windows/dock) by design; host OS may still show OS menu outside the intercepted empty desktop. | Right-click desktop opens menu; actions (settings, wallpaper, toggles, show desktop) work; dismisses correctly. | None | Small |
| BUN-007 | E2E contact submit when EmailJS configured | Functionality / QA | Step 9, Step 13 | **Verified app/API/UI (2026-12-07)** — inbox field eyeball awaiting owner confirmation | **P1** | Re-verified Contact + EmailJS end-to-end without redesign. **Config:** `.env.local` loads all three `VITE_EMAILJS_*` (gitignored); none hardcoded; no Private Key; recipient fixed in EmailJS To Email. **Payload:** `to_name`, `from_name`, `from_email`, `reply_to`, `subject`, `message` — matches dashboard placeholders. **Validation (no EmailJS request):** empty form; missing name/email/subject/message; invalid email; whitespace-only message; short name/message. Special chars + multiline accepted in live payload. **States:** loading shows Sending… + disabled submit; success only after EmailJS 200 (“Message sent”, form cleared); network block → honest error + preserved fields + retry; mocked 400 → invalid message + preserved fields; empty env (port 5199) → `not_configured` + mailto, **zero** EmailJS requests. **Live send:** one identifiable probe (`BUN-007 E2E Tester` / subject `BUN-007 Contact delivery verification`) → EmailJS accepted with correct `template_params`. **Dashboard gap (manual):** template subject is `New message from {{from_name}}` (good); body still omits `{{subject}}` and uses default “EmailJS team” footer — owner should add Subject line using `{{subject}}` and polish copy. **Inbox eyeball:** not confirmed in-agent (no inbox access). Builds: oxlint 4 pre-existing warnings; `tsc -b` + `vite build` pass (chunk-size warning = BUN-017). No app code changes required. | Confirm received email fields are fully populated; error path still honest; without env: `not_configured` + mailto. **Remaining:** owner confirms inbox (name, email, subject, message, Reply-To); optional dashboard body polish. | BUN-002 (done) | Medium |
| BUN-008 | Cross-browser smoke (Firefox, Safari, Edge) | Engineering / QA | Phase 20 (older lineage; still applicable) | **Partial** (2026-12-07) — Blink + Gecko + WebKit verified; native Edge + Safari still untested | **P1** | Ephemeral Playwright smoke (no project dependency) against Vite `http://127.0.0.1:5176`. **Browsers tested:** Playwright Chromium 143.0.7499.4; Google Chrome 157.0.8103.78 (channel); Playwright Firefox 144.0.2 (host Firefox 161.0.1 also installed); Playwright WebKit 26.0 (Safari stand-in on Linux; required extracting `libwoff1`/`libavif16`/`libgav1-1`/`libyuv0` into WebKit `sys/lib` without sudo). **Untested:** Microsoft Edge (binary not installed); native Safari/macOS. **Viewports:** 1440×900, 768×1024, 390×844. **Passed across tested engines:** boot/title/dock or mobile nav; no unexpected initial H-overflow; open all primary apps; light/dark via menubar Appearance panel; Control Center + Notification Center open/close (Escape); empty-desktop context menu; Contact empty + invalid-email validation with EmailJS requests aborted; Resume open; Skills→Projects deep link; minimize About → Projects becomes active + search usable; dock restore About; theme contrast samples. **Confirmed bug + fix:** Resume A4 stage (`BASE_PAGE_WIDTH` 794) inflated narrow flex parents → document `scrollWidth` 844 on 390px / 848 on 768px after Resume opened. Fixed shell `min-w-0` / `max-w-full` / `overflow-x-hidden` containment + Resume fit-width capped by `window.innerWidth`. Files: `Desktop.tsx`, `index.css`, `ResumeApp.tsx`. **Automation limitations (not app bugs):** headless `Ctrl+Alt+Tab` often does not surface App Switcher (BUN-005/BUN-016 still apply); dock click on frontmost app minimizes (expected toggle); context menu only on empty desktop (shortcuts/windows excluded by design). Builds: oxlint 4 pre-existing warnings; `tsc -b` + `vite build` pass on Node 20.19.5. **Not fully complete** until Edge and/or native Safari are exercised. | Smoke matrix on Firefox + WebKit/Safari + Edge/Chromium: shell, apps, theme, Resume, Contact validation. Partial: Chromium/Chrome + Firefox + WebKit done; Edge + native Safari remaining. | BUN-001 | Medium |
| BUN-009 | Skills → Projects deep link | Functionality | Step 13 pre-fix audit; `SkillsApp.tsx` | **Complete** (2026-12-07) | **P1** | **Fixed.** Root cause: related-project buttons called `openApp('projects')` with no project id; Projects kept local `selectedId` only. **Fix:** typed one-shot `OpenAppOptions.projectId` + `ProjectsDeepLinkRequest` (`projectId` + `requestId`) on the window manager; Skills passes `{ projectId }`; Projects applies valid IDs during render, ignores unknown IDs, clears the request in an effect; normal `openApp('projects')` clears any pending deep link so dock/switcher opens cannot revive stale selection. Files: `WindowManagerContext.tsx`, `SkillsApp.tsx`, `ProjectsApp.tsx`, `data/projects.ts` (`getProjectById`). **Verified (Cursor browser / CDP):** TypeScript → Rean Algorithm (Projects closed); consecutive Rean Linux while open; invalid id preserves current detail; normal card select (Rean Docker); reopen with `rean-git`; single Projects window; no URL routing in this app (unchanged). Builds: oxlint (4 pre-existing fast-refresh warnings) + `tsc -b` + `vite build` pass on Node 20.19.5. **Limitation:** no app URL/hash deep links existed or were added; Motion enter opacity can appear stuck under automation CDP (pre-existing). | Clicking a related project opens Projects and shows that project’s detail (or equivalent focused selection). | None | Medium |
| BUN-010 | Project screenshots | Content / UI | Step 5 | Complete (2026-12-07) | **P2** | Added real landing-page screenshots for `rean-algorithm`, `rean-linux`, `rean-docker`, `rean-git` (PNG, 846×644) into `public/projects/` and wired them via `src/data/projects.ts` (`details.screenshots`). Sizes: rean-algorithm 52,894B; rean-linux 136,317B; rean-docker 484,856B; rean-git 125,697B. Files changed: `src/data/projects.ts`, `public/projects/rean-*.png`. Verification: `npm run lint` (4 pre-existing oxlint warnings only) + `npm run build` (tsc -b + vite build) pass on Node 20.19.5; images copied to `dist/projects/`. | Cards + Projects detail hero now render real images with meaningful `alt`; existing letter-mark fallback remains if screenshots are empty. No remaining projects are missing screenshots. | Captured from live GitHub Pages demos: `https://bunsalcoder.github.io/rean-*` | Small |
| BUN-011 | LinkedIn (and other verified socials) | Content | Step 4, Step 9, `site.ts` | **Complete** (2026-12-07) | **P2** | Owner-supplied LinkedIn set in `site.social.linkedin` to `https://www.linkedin.com/in/bunsal-hul-ba1a8b297` (share/utm params stripped). Centralized `src/data/social.ts` surfaces it in Profile widget + Contact Profiles with GitHub; Email remains on Profile + Contact email method. External links use `target=_blank` + `rel=noopener noreferrer`. Telegram/site from CV still omitted (not requested). Files: `src/data/site.ts`, `src/data/social.ts`, `src/data/contact.ts`, `src/components/os/widgets/ProfileWidget.tsx`, this backlog. Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` on Node 20. | Profile + Contact show LinkedIn with real href; no empty social links; GitHub/Email unchanged. | Owner URL | Small |
| BUN-012 | Experience achievements / richer role metadata | Content | Step 6 | **Complete** (2026-12-07) — logos closed in BUN-035; unverified employment types still open | **P2** | Rewrote role `highlights` into stronger ownership-oriented statements and filled `achievements` from verified CV + role records only (named mini-games, fundraising/XXL-Job, e-commerce workflows, payment integrations, Jest/TS tests, authenticated REST/MySQL/Knex work, internship full-stack contributions). No fabricated metrics, revenue, %, user counts, team sizes, or leadership claims. Dates/titles/companies preserved; **Metathought start month** left as portfolio `Jul 2025` while CV PDF says `June/2025` — flagged for owner confirmation (Infinity ends `Jun 2025`). Employment types still only Internship where verified; company logos completed separately in BUN-035. About Career Journey stays consistent (reads `experience` data). Resume app remains PDF viewer; statements aligned with CV bullets/projects. File: `src/data/experience.ts` + this backlog. Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20.19.5. | Achievements/highlights factually supported; no invented metrics; Experience/About/Resume non-contradictory aside from documented June/July Metathought date question. Logos/employment-type enrichment deferred. | CV PDF + existing `experience.ts` / About | Medium |
| BUN-013 | Surface contact “not configured” before submit | UX | Step 9 audit | **Complete** (2026-12-07) | **P2** | **Fixed.** Single source of truth in `contactSubmission.ts`: `readEmailJsConfig()` requires all three non-empty `VITE_EMAILJS_*` vars; `getContactConfigurationStatus()` / `isContactEndpointConfigured()` expose readiness (no credential values); shared `CONTACT_NOT_CONFIGURED_MESSAGE`. **UI (`ContactApp.tsx`):** when unconfigured, pre-submit notice + mailto primary CTA, “Get in touch” copy, no “Send Message” (Enter/submit short-circuits — no EmailJS call); when configured, normal form/heading/Send Message with no warning. Styles: `contact-banner--notice` (light/dark tokens). **Verified:** Vite SSR matrix (all present; each var missing; all missing) → configured vs `not_configured` without leaking secrets; browser 5201 (empty env) shows notice + `mailto:`; 5176 (`.env.local`) shows Send Message + validation, no notice; form dispatch when unconfigured leaves notice and does not error-banner. Builds: oxlint 4 pre-existing warnings; `tsc -b` + `vite build` pass on Node 20.19.5. **Limitation:** readiness is build-time Vite env (restart/rebuild after `.env.local` changes); form fields remain visible when unconfigured (mailto is the only send path). | If endpoint unset, Contact shows clear delivery note + mailto primary path before/at form. | BUN-002 decision | Small |
| BUN-014 | Wallpaper light-theme parity (cobalt/violet) | Design / Visual | Step 13 deferred | **Complete** (2026-12-07) | **P2** | **Root cause:** light wallpaper was intentionally “cool white + silver + pale blue,” so layers stayed in a narrow desaturated blue-gray band with almost no violet chroma; dark’s cobalt (`#17366b`) / violet (`#302253`) contrast therefore had no light counterpart, and variant filters could not invent missing hue. **Fix (CSS-only, existing wallpaper architecture):** retuned `:root:not(.dark)` premium base, orbs, ribbons, veil, and Horizon variant toward soft ivory `#F5F5FA`, cool lavender `#E7E7FA`, pale violet `#DCD7F5`, soft cobalt `#A9B9EE`, muted violet `#8F83C9`, blue accent `#718BD8`; added light-specific cobalt/violet orb/ribbon opacity balances; dark wallpaper rules left unchanged. **Verified (Cursor browser / CDP):** 1440×900, 768×1024, 390×844 — no H-overflow; Midnight/Cobalt/Violet/Horizon light variants; light↔dark switch; Settings window white on new light atmosphere; sampled UL cobalt ~`#cfd8ff`, mid depth ~`#a2a4bf`. Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20.19.5. **Limitation:** default brightness filter (`brightness(1.096)` at 78) still slightly lifts chroma; CSS atmospheres remain soft/restrained by design (no image assets). File: `src/index.css`. | Cobalt and violet look intentional and balanced in light theme at desktop viewports. | None | Small |
| BUN-015 | Document deploy/build checklist in README | Engineering / Docs | Phase 20 + this audit | **Complete** (2026-12-07) — provider-specific deploy deferred | **P1** | README rewritten for BUNSAL OS local-dev + production-build docs. Covers: project overview/apps, stack (React/TS/Vite/Tailwind/Motion/FA/EmailJS), Node 20+ + npm/`engine-strict`, clone/install/`npm run dev`, EmailJS env (`VITE_EMAILJS_SERVICE_ID` / `TEMPLATE_ID` / `PUBLIC_KEY` via `.env.local`; placeholders in `.env.example`; no private keys), resume PDF at `docs/HUL Bunsal - Full-Stack Application.pdf` (gitignored; Vite `localStaticAssets` → `dist/docs/`; do not commit CV; remote PDF strategy still open), scripts `dev`/`build`/`lint`/`preview`, local production build + Contact/Resume verification, troubleshooting, content paths. **No** provider-specific deploy (Vercel/Netlify/etc.) — hosting not selected. Verified against `.nvmrc`, `package.json` engines/scripts, `.gitignore`, `.env.example`, `vite.config.ts`, `contactSubmission.ts`, `site.ts`/`resume.ts`. | README lists Node 20+, resume PDF placement + local copy behavior, EmailJS env vars (not legacy `VITE_CONTACT_ENDPOINT`), and preview command. Provider deploy docs deferred until a host is chosen. | BUN-001, BUN-002, BUN-003 | Small |

---

## D. Known Issues

Actual bugs, inconsistencies, or fragile behaviors with evidence. Optional ideas are not listed here.

| ID | Title | Category | Source | Status | Priority | Description | Acceptance criteria | Dependencies | Effort |
|---|---|---|---|---|---|---|---|---|---|
| BUN-016 | Browser/OS intercepts core shortcuts | Functionality / Docs | Step 12 (`keyboard.ts` notes) | **Complete** (documented 2026-12-07) — intercepts remain inherent | **P1** | **Documented (no chord behavior change).** Enriched `OS_SHORTCUTS` in `src/os/keyboard.ts` with `action`, `context`, and conflict/`note` fields aligned to `useOsKeyboardShortcuts.ts` + App Switcher. README **Keyboard shortcuts** section lists every registry chord (Alt+Tab / Shift+Alt+Tab / Ctrl+Alt+Tab fallback, Escape, Ctrl/Cmd+W/M/Shift+M/Shift+F/Alt+D, Ctrl/Cmd+,), shared conditions (≥1024px; editable/overlay/switcher skips; Apple Cmd vs Ctrl), OS/browser/extension/focus variance, and that web apps cannot override native OS shortcuts. **Known intercepts called out:** host Alt+Tab (blur cancels in-app switcher); Ctrl/Cmd+W tab-close; macOS Cmd+M browser minimize; Ctrl/Cmd+, browser settings. **Alternatives verified in code:** Dock / side-nav / window click for switching; traffic lights for close/minimize/maximize; Dock Show Desktop + context menu Show Desktop/Restore Windows; Dock/side-nav/context menu for Settings. Settings UI listing deferred to **BUN-020** / **BUN-036**. Files: `src/os/keyboard.ts`, `README.md`, `BUNSAL_OS_REMAINING_WORK.md`. Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20.19.5. | README + registry document chords, limitations, and alternatives; shortcut behavior unchanged unless a docs-related defect. | None | Small |
| BUN-017 | Main JS chunk &gt; 500 kB | Engineering / Performance | `vite build` warning (2026-12-04) | **Complete** (2026-12-07) | **P2** | **Measured then reduced.** Pre-change baseline on Node 20.19.5: single entry `index-*.js` **657.91 kB / 198.70 kB gzip** (Vite &gt;500 kB warning). **After:** entry **441.93 kB / 135.45 kB gzip**; Vite chunk-size warning gone; **15** JS chunks total (~664 kB raw combined). Fresh desktop boot loads **only** the entry chunk (Motion/apps deferred). **Approach:** `React.lazy` + `Suspense` for all seven apps + App Switcher; `LazyAppHost` mounts each app on first open and keeps it mounted after close (preserves prior always-mounted UI state); `useOsReducedMotion` uses `matchMedia` so the shell no longer pulls `motion/react` into the initial graph (Motion lands in shared async chunk `react-*.js` ~122 kB with windows/switcher). No aggressive `manualChunks`. **Lazy-loaded:** About, Projects, Experience, Skills, Resume, Contact, Appearance, AppSwitcher (+ Window / EmailJS / app data with those routes). **Largest remaining:** entry shell (React + FA + chrome) ~442 kB; Motion shared ~122 kB; ContactApp ~16 kB; AppearanceApp ~14 kB. **Verified (preview 4175):** desktop boot; open all primary apps (first-load chunks); reopen Contact (cached, single ContactApp entry); Skills→Projects deep link (Rean Algorithm); Contact validation; Resume PDF iframe `/docs/...pdf`; light/dark theme; minimize Contact + dock restore; Ctrl+Alt+Tab App Switcher. Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` pass. **Trade-offs:** brief Suspense gap on first app/switcher open; About→skills/projects data chunks preload via `about.ts`→`skills.ts` graph; shell FA icons still dominate the entry — further icon/vendor work optional, not required to clear the warning. Also closes suggested **BUN-033**. Files: `Desktop.tsx`, `LazyAppHost.tsx`, `useOsReducedMotion.ts`, this backlog. | Entry JS under warning threshold or documented; apps/shell UX intact. | None | Medium |
| BUN-018 | oxlint fast-refresh export warnings | Engineering | Step 13 / current `npm run lint` | Known (non-blocking) | **P3** | Four `react(only-export-components)` warnings on context/menu modules. | Warnings gone or explicitly waived; no behavior change required for release. | None | Small |
| BUN-019 | Unused / orphan assets and data modules | Engineering | Codebase audit | **Complete** (2026-12-07) | **P3** | **Audit + safe removal only.** Confirmed orphans removed after full-repo reference search (TS/TSX imports, dynamic imports, CSS `url()`, public/string paths, Vite config, `index.html`, scripts). **Removed assets:** `src/assets/hero-crystal-light.png`, `hero-placeholder-light.png`, `hero-placeholder.png`, `src/assets/about/desk-banner.jpg`, `public/wallpapers/sonoma-dusk.jpg`, `sonoma-dusk-4k.jpg`. **Removed dead data:** `site.nav`, `aboutStats`, `processSteps` from `src/data/site.ts` (zero consumers; `focusAreas`/`education`/`site` retained). **Removed empty legacy dirs:** `public/icons`, `public/wallpapers`, `src/assets/about`, `src/assets/adventure`, `src/components/{adventure,drive,experience,navigation,portfolio,ui}`, `src/{drive,experience,lib,styles,theme}` (+ empty `experience/*` children). **Retained intentionally:** `profile.jpg` / `profile-light.jpg` (About/Contact/Profile widget); `public/projects/rean-*.png` (string paths in `projects.ts`); `favicon.svg` (HTML + Vite plugin); all data modules/hooks/`src/components/os/**`; package deps (all still used). **No** dependency removal, renames, or behavior/UI changes. **Verified (preview :4180):** desktop boot; all 7 apps + Settings lazy-open; project screenshots load; Resume PDF iframe; Contact form + profile photos; Skills TypeScript → Projects deep link (Rean Algorithm detail). Builds: oxlint 4 pre-existing warnings; `tsc -b` + `vite build` pass on Node 20.19.5; dist has `projects/` + `docs/` PDF, no wallpapers/icons. | Orphans removed or wired with a clear reason; no dead public assets shipped unintentionally. | None | Small |
| BUN-020 | `OS_SHORTCUTS` registry unused in UI | UX / Accessibility | Step 12 | **Complete** (2026-12-07) | **P2** | **Surfaced in System Settings → Keyboard.** New `keyboard` `SettingsSectionId` + nav item in `AppearanceApp.tsx` maps every `OS_SHORTCUTS` entry (label / action / context / note / enabled). Intro callout covers App Switcher Alt+Tab + Ctrl+Alt+Tab fallback and host intercepts. Conflict notes + Registered / Inactive / Browser·OS badges from registry fields — no duplicated chord table. Styles in `index.css` use existing settings tokens (light/dark verified). Shortcut behavior unchanged. Files: `AppearanceApp.tsx`, `types.ts`, `keyboard.ts` (comment), `index.css`, this backlog. Builds: oxlint (4 pre-existing warnings) + `tsc -b` + `vite build` pass on Node 20.19.5. | Settings (or Help) shows the same chords as `OS_SHORTCUTS`; registry remains single source of truth. | None | Small |
| BUN-021 | Brightness control not persisted | Functionality | `OsSettingsContext.tsx` | **Complete** (2026-12-07) | **P3** | **Audit:** Brightness lived only in runtime `controls` state (default **78**, slider **10–100**); applied as wallpaper `filter: brightness(...)` in `Desktop.tsx` (`0.55 + brightness/100 * 0.7`). UI surfaces: Control Center + Control Center widget only (no Settings Appearance slider — left unchanged per constraints). Theme/accent/desktop already used `localStorage`; brightness did not — reset on every reload / new browser session. **Decision:** Persist via existing settings architecture (same pattern as desktop prefs). **Change:** `BRIGHTNESS` + `DEFAULT_OS_CONTROLS` in `types.ts`; `os-controls` key with `readControls` / clamp / `useEffect` write in `OsSettingsContext.tsx`; sliders reuse `BRIGHTNESS.min/max`. **Verified (Cursor browser / CDP @ 127.0.0.1:5174):** widget ↔ Control Center stay synced; value written to `localStorage` (not `sessionStorage`); survives full navigation reload; survives light↔dark; no H-overflow. Builds: oxlint 4 pre-existing warnings; `tsc -b` + `vite build` + `npm run smoke` (14/14) pass on Node 20. **Limitation:** Brightness remains wallpaper-filter-only (not OS display brightness); Settings app has no dedicated brightness control. | Brightness persists across reload or is documented as session-only. | None | Small |
| BUN-022 | Window geometry not persisted | Functionality | `WindowManagerContext.tsx` | **Complete** (2026-12-07) — intentional session-only reset documented | **P3** | **Audit — what persists:** theme/accent/desktop prefs/brightness/notifications via `OsSettingsContext` / `notifications.ts` `localStorage`. **Runtime-only (WM reducer):** position `rect` x/y; width/height; minimized; maximized + `restoreRect`; active/frontmost via z-order/`topZ`; open apps; Show Desktop `desktopReveal`. No geometry keys in storage (live probe). Within-session: drag/resize → `setRect` + `clampWindowRect`; reopen keeps last rect; viewport `reflow` reclamps. Reload → clean desktop + `createDefaultRect` defaults. **Decision:** keep intentional reset — do not add geometry persistence (prefs ≠ session; portfolio ROI low; complexity high). Flagged as **BUN-NR-09**. **Files:** `WindowManagerContext.tsx` (session-only comment), `AppearanceApp.tsx` (Windows note), `README.md`, `e2e/smoke/windows.spec.ts` (reload reset), this backlog. **Storage format:** none added. **Validation:** desktop open/move-maximize/minimize/close; reload clears windows while theme persists; tablet 768×1024 + mobile 390×844 open app, overflow 0, stacked layout; return to desktop keeps window accessible; light/dark unaffected. Builds Node 20.19.5: oxlint 4 pre-existing warnings; `tsc -b` + `vite build`; `npm run smoke` **15/15**. **Limitation:** multiple apps share the same default centered rect until dragged (pre-existing cascade); Motion opacity can look stuck under CDP (pre-existing). | Documented session-only geometry; within-session WM + viewport clamp intact; smoke/tsc/lint/build pass. | None | Medium |

---

## E. Deferred Improvements

Intentionally postponed during implementation (supported by step reports / code comments).

| ID | Title | Category | Source | Status | Priority | Description | Acceptance criteria | Dependencies | Effort |
|---|---|---|---|---|---|---|---|---|---|
| BUN-023 | Window edge snap | Functionality | Step 12 (skipped for stability) | Deferred | **P3** | Optional left/right snap was explicitly avoided. | If implemented: stable with existing resize/maximize; no regression. Prefer skip unless strong need. | WM stability | Large |
| BUN-024 | Live weather provider | Functionality | Steps 10–11 | **Complete** (2026-12-08) — Phase 1 Open-Meteo | **P3** | **Live Open-Meteo integration.** Desktop weather widget fetches current + hourly + 7-day forecast (no API key; free non-commercial). Geocoding city search + one-shot browser geolocation; location/cache in `os-weather`; °C/°F in `os-desktop-prefs` (`weatherTemperatureUnit`). WMO code → label/icon mapping (Font Awesome). 15-minute refresh while tab visible; stale cache on failure; empty/error/loading states — never fabricated temps. Expanded inline detail (hourly / 7-day / sunrise-sunset). Docs in README. Tests: `e2e/unit/weather-api.spec.ts` + `e2e/smoke/weather.spec.ts` (mocked APIs). Files: `src/services/weather.ts`, `src/os/weather/*`, `src/hooks/useWeather.ts`, `WeatherWidget.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx`, `types.ts`, `index.css`, README, e2e helpers/specs. | Real provider + error/loading states; no fabricated temperatures. | None (Open-Meteo free tier) | Medium |
| BUN-025 | Interactive menubar File/Edit/View/Window | UI | Phase 2 / MenuBar | Deferred | **P3** | Menus labeled “Interface preview only”. | Either wire useful OS actions or keep preview copy forever — do not half-wire. | None | Medium |
| BUN-026 | Hardware Wi‑Fi / Bluetooth / battery | Functionality | Steps 2, 10 | Deferred (by design) | **P3** | Status previews only — not device hardware. | Keep as visual preview; do not fake live hardware APIs. | N/A | — |
| BUN-027 | System Monitor live telemetry | Functionality | Step 11 / Step 13 | **Complete** (2026-12-08) — fulfilled by BUN-040 | **P3** | Replaced simulated CPU/Memory/Storage gauges with honest browser-accessible metrics (online/offline, page uptime, optional JS heap + Network Information API, browser environment). Unsupported APIs show Unavailable — never fabricated hardware stats. | Honest browser metrics only; no fake CPU/RAM/disk. | BUN-040 | Medium |
| BUN-028 | Typography one-off cleanup | Design | Step 13 | **Complete** (2026-12-07) | **P3** | Focused consistency pass (no redesign). **Files:** `src/index.css`, `src/os/designTokens.ts`, `src/components/os/widgets/ProfileWidget.tsx`, `src/components/os/apps/AppearanceApp.tsx`, this backlog. **Inconsistencies found:** raw rem duplicates of existing tokens (Settings ~15 hardcodes; App Switcher/context menu; About status/meta; skills name/detail title); ProfileWidget `text-[0.9375rem]`; Appearance monogram `text-[11px]`; section-title weight/tracking drift (650/−0.015em vs shared 600/−0.01em); repeated mobile app-title `1.375rem` / Settings section title off-scale; Experience role `1rem` vs mobile `0.9375rem`. **Corrections:** added `--text-app-sm` (1.375rem) + `.type-app-sm` + `TYPE_SCALE.appSm`; mapped exact rem→`var(--text-*)` for Settings/shell/About/Skills/Contact; ProfileWidget → `type-window`; Appearance “B” → `type-label`; About/shared/Contact form section titles → section weight/tracking/line-height tokens; Experience role → `--text-window` (removed redundant mobile override); mobile app titles + Settings section titles → `--text-app-sm`. **Intentional exceptions retained:** FA/CSS icon sizes; micro status chips `0.5625rem`; mono uppercase eyebrows with `0.08em` tracking; decorative mono marks; MenuBar brand `font-semibold`/`tracking-tight`; `type-nav`+`font-semibold` chrome titles; Contact/identity names at section size with weight 650; large Settings about “B” (`text-lg`); compact kbd weight 550. **Validation:** Cursor browser CDP — 1440×900 dark/light, 768×1024 light, 390×844 light+dark; all 7 apps open; Notification Center open; no H-overflow; sampled sizes match tokens (hero 40, app 28→22 mobile, section 20, window 15, nav 13, menubar 12); no clipping on sampled titles. Builds on Node 20.19.5: oxlint 4 pre-existing warnings; `tsc -b` + `vite build` pass. **Remaining:** optional `--text-micro` for 9px chips; `TYPE_SCALE` still unused at runtime (CSS source of truth). | App headers/body sizes align with token scale; no stray sizes that break hierarchy. | None | Medium |
| BUN-029 | Mobile keyboard shortcuts | Functionality | Step 12 | Deferred (intentional) | **P3** | Shortcuts desktop-only (≥1024px); mobile is touch-first. | Keep unless tablet keyboard users become a priority; then add a minimal subset. | None | Medium |
| BUN-030 | Per-app document title | Accessibility / UX | Phase 20 older lineage | Deferred | **P3** | `index.html` title is static “BUNSAL OS — Developer Portfolio” (updated in BUN-032). | Optional: update `document.title` when frontmost app changes. | None | Small |

---

## F. Future Opportunities

Worthwhile enhancements that are **not** current defects. Do not treat these as blockers.

| ID | Title | Category | Source | Status | Priority | Description | Acceptance criteria | Dependencies | Effort |
|---|---|---|---|---|---|---|---|---|---|
| BUN-031 | Automated smoke tests | Engineering | Phase 20 (none in project) | **Complete** (2026-12-07) | **P2** | **Added Playwright smoke suite.** No prior in-repo test framework; `@playwright/test` + Chromium installed as the browser harness (matches BUN-008 ephemeral approach). Config: `playwright.config.ts` serves local production build via `vite preview` (port 4173). Smoke build uses dummy `VITE_EMAILJS_*` so Contact validation runs; live EmailJS aborted via route interception. **Coverage (14 tests):** boot/desktop shell + no page errors/failed app requests; open/close/reopen all 7 apps; multi-window focus/minimize/restore/close + Dock; App Switcher Ctrl+Alt+Tab navigate/Enter/click/Alt-release; light/dark theme tokens; Skills→Projects deep link (TypeScript → Rean Algorithm) + documented invalid-ID UI limitation; Contact empty + invalid-email validation with zero EmailJS hits; Resume toolbar/iframe + local PDF `200`; responsive 1440×900 / 768×1024 / 390×844 no unexpected H-overflow. Helpers prefer roles/names + `.os-window[aria-label]` (minimized `aria-hidden`). `reducedMotion: 'reduce'` avoids Motion opacity stalls. **Command:** `npm run smoke` (build:smoke + Playwright); `npm run test:smoke` reuses dist. Files: `playwright.config.ts`, `e2e/helpers/os.ts`, `e2e/smoke/*.spec.ts`, `package.json` scripts, README, `.gitignore` Playwright artifacts. Builds: oxlint 4 pre-existing warnings; `tsc -b` + `vite build` + smoke **14 passed** on Node 20.19.5. **Limitations:** Chromium-only in CI-style smoke (cross-browser remains BUN-008); host OS may still steal physical Alt+Tab (suite uses Ctrl+Alt+Tab + page keyboard); invalid project IDs have no UI entry point (Skills only lists real related projects; ProjectsApp ignore path unchanged); Resume PDF must exist locally under `docs/` (gitignored); Contact submit control may be below form fold — smoke uses `requestSubmit()`. | Playwright covers boot, apps, WM, switcher, theme, Skills→Projects, Contact validation (no live mail), Resume PDF, responsive viewports. | None | Medium |
| BUN-032 | PWA / apple-touch-icon / web manifest | Engineering | Phase 20 | **Complete** (2026-12-07) | **P3** | **Audit:** Existing `index.html` had title “Bunsal OS — Full-Stack Developer”, meta description, `theme-color` `#090E1B`, viewport, `/favicon.svg` (legacy muted green `#2E3D3A` “B” mark). Vite `localStaticAssets` serves/copies root `favicon.svg`. `public/` had only project screenshots — no icons dir, no manifest, no apple-touch-icon, no OG image, no service worker / `vite-plugin-pwa`. Theme color already synced at runtime via `THEME_BG` in `main.tsx` / `useTheme.ts`. **Metadata:** title → `BUNSAL OS — Developer Portfolio`; description aligned to portfolio identity; theme-color kept `#090E1B` (dark desktop); viewport unchanged; `application-name` / Apple web-app title + capable meta; favicon + apple-touch-icon + manifest links. **No Open Graph** — no suitable real social preview image (profile/project shots not used as placeholders). **Manifest:** `public/manifest.webmanifest` — name/short_name `BUNSAL OS`, `start_url` `.`, `display` `standalone`, `background_color`/`theme_color` `#090E1B`, icons 192/512 `any` + `maskable`. **Icons:** adapted “B” mark to official dark palette (`#090E1B` / `#F5F7FF`); `favicon.svg` retinted; PNGs `public/icons/icon-192.png` (192×192), `icon-512.png` (512×512), `apple-touch-icon.png` (180×180). Profile/project assets untouched. **Service worker:** **out of scope** — offline caching not a project requirement; would risk caching private Resume PDF / EmailJS traffic; no SW added. **Installability honesty:** assets enable tab/bookmark/home-screen presentation and modern Chromium install *where* browsers no longer require a SW; full offline PWA / universal install not claimed. **Validation:** preview `200` for manifest (`application/manifest+json`) + all icons + favicon; JSON valid; icon dimensions match declarations; smoke **15 passed**; oxlint 4 pre-existing warnings; `tsc -b` + `vite build` pass on Node 20.19.5; responsive smoke desktop/tablet/mobile unchanged. Files: `index.html`, `favicon.svg`, `public/manifest.webmanifest`, `public/icons/*`, this backlog. | Tab/bookmark/home-screen metadata + minimal manifest/icons without changing desktop metaphor; no invented OG image; no SW unless required. | None | Small |
| BUN-033 | Lazy-load heavy apps | Performance | Build chunk warning | **Complete** (2026-12-07) — fulfilled by BUN-017 | **P3** | All primary apps + App Switcher lazy-loaded via `React.lazy` in BUN-017; initial entry verified smaller. | Smaller initial chunk; apps still open quickly after first load. | BUN-017 | Medium |
| BUN-034 | Notifications from real OS events | UX | Step 11 | **Complete** (2026-12-07) | **P3** | **Architecture:** `NotificationProvider` + `notifications.ts` (`OsNotification`, localStorage `os-notifications`); NC UI unchanged (`NotificationCenter.tsx` + menubar badge). **Before:** first visit seeded demo Welcome/Projects/Resume items; no `push` API; zero real events. **Change:** removed demo seed path; strip legacy `demo-*` ids on read; added `push`/`NotificationInput`/`createNotification` (newest-first; duplicate id ignored). **Integrated:** Contact success only after EmailJS acceptance; Contact failure (server/network/unknown) with actionable generic copy + Open Contact. **Excluded:** app open/close; window move/resize/minimize/close; theme/accent/appearance (already immediately visible); validation-only Contact errors; every routine WM action. **No** form fields/emails in titles or messages. **Persistence:** keep existing localStorage list persistence (dismiss/clear survive reload); never persist Contact payload. **Lifecycle:** push from Contact submit path only (no global listeners / no subscription loops). **Tests:** `e2e/smoke/notifications.spec.ts` (6) — empty start, success (mocked 200), failure (500 + abort), dismiss/clear-all, theme readability, validation creates none; helpers `mockEmailJsSuccess`/`Failure`, `openNotificationCenter`, `clearStoredNotifications`. **Files:** `notifications.ts`, `NotificationContext.tsx`, `ContactApp.tsx`, `NotificationCenter.tsx` (empty copy), `e2e/helpers/os.ts`, `e2e/smoke/notifications.spec.ts`, this backlog. **Validation (Node 20.19.5):** `npm run smoke` **21 passed**; `tsc -b` pass; oxlint 4 pre-existing fast-refresh warnings; `npm run build` pass. **Limitations:** no toast popovers (NC-only); no sounds/browser push; theme/app-open intentionally silent; only Contact produces events today. | NC driven by real Contact outcomes; no demo/fake activity; dismiss + clear-all; no sensitive form data; smoke covers success/failure. | None | Small |
| BUN-035 | Company logos in Experience | Content / UI | Step 6 | **Complete** (2026-12-07) | **P3** | **Existing implementation:** `ExperienceApp` rendered mono two-letter marks via `companyInitials()` inside `.experience-initials` (2.25rem / 2rem mobile) on `--surface-elevated`; no `logo` field existed. **Companies audited (from `experience.ts` only):** Metathought Technology; Infinity Information & App Dev; LTlabs; Mango Byte. **Verified sources (no invented marks):** Metathought — employer featured mark on [JobCambo Metathought Technology Co.,ltd.](https://jobcambo.com/employer/hr-40274/) (`Meta-logo-1.png`; matches JobNet profile mark); Infinity — official site asset `infinity-tech.cc/assets/imgs/logo.png` via Wayback (live homepage returned HTTP 456 from this host); LTlabs — official brand mark cropped from [ltlabs.co](https://ltlabs.co/) `Asset-6@3x-8.png` (also confirmed against app SVG at `app.ltlabs.co`); Mango Byte — company logo from [join.com/companies/mango-byte](https://join.com/companies/mango-byte) (`sameAs` mango-byte.com). **Did not use:** MPOS product wordmarks/icons as Metathought employer identity (product ≠ company wordmark). **Assets added (local only, 256×256 RGBA PNG under `public/experience/`):** `metathought.png` ~36K; `infinity.png` ~26K; `ltlabs.png` ~1.4K (flat mark); `mango-byte.png` ~33K. **Initials retained:** none of the four — all had verifiable assets; `companyInitials` + `onError` fallback kept for missing/broken images. **UI:** optional `ExperienceItem.logo`; `CompanyBrand` reuses brand frame; `object-fit: contain`; elevated neutral frame for contrast; meaningful `alt`. **Unchanged:** role copy, dates, achievements, timeline layout, other apps. **Validation:** Cursor browser — all four `/experience/*.png` load (256 natural size); light/dark frames readable; responsive CSS sizes preserved. Builds Node 20.19.5: oxlint 4 pre-existing warnings; `tsc -b` pass; `npm run build` pass; `npm run smoke` **24 passed**. Files: `src/data/experience.ts`, `ExperienceApp.tsx`, `src/index.css`, `public/experience/*`, this backlog. | Real logos only when licensed/available; initials fallback remains. | Assets | Small |
| BUN-036 | Settings → Keyboard shortcuts panel | Accessibility | Step 12 | **Complete** (2026-12-07) — fulfilled by BUN-020 | **P3** | Dedicated System Settings → Keyboard section lists `OS_SHORTCUTS` with conflict notes (shipped with BUN-020). | Dedicated Settings section listing `OS_SHORTCUTS` with conflict notes. | BUN-020 | Small |
| BUN-037 | Photo wallpaper mode | Design | Former unused `public/wallpapers/` (removed in BUN-019) | **Complete** (2026-12-07) | **P3** | **Existing architecture:** CSS atmospheres (`midnight` / `cobalt` / `violet` / `horizon`) via `src/os/wallpapers.ts` + `Wallpaper.tsx` layers (`os-wallpaper-premium` / orbs / ribbons / veil); Settings Wallpaper thumbs reuse CSS preview; selection persisted as `desktop.wallpaperId` in `os-desktop-prefs` (`OsSettingsContext`); brightness remains `filter: brightness(...)` on `.os-layer-wallpaper` in `Desktop.tsx`; theme via `.dark` / `:root:not(.dark)`. **BUN-019:** Sonoma dusk JPGs removed — **not restored**. **Photo mode:** extended registry with `kind: 'css' \| 'photo'`; four curated local atmospheric photos (deep navy / charcoal+cobalt / violet dusk / horizon mist). **Assets (optimized JPEG, local only):** `abyss-navy.jpg` 49K · `charcoal-cobalt.jpg` 56K · `violet-dusk.jpg` 50K · `horizon-mist.jpg` 57K (each 1920×1080) + matching `*-thumb.jpg` ~4–6K (480×270); total ~260K under `public/wallpapers/`. **Selection UI:** Settings → Wallpaper keeps Atmospheres grid, adds Photography grid with thumb previews + active state; description adapts by kind. **Rendering:** photo selection mounts cover `background-image` + subtle theme-aware veil; CSS layers unchanged for atmosphere IDs; `data-wallpaper` + `data-wallpaper-kind` on shell + `html`. **Persistence / safety:** same `wallpaperId` path; `isWallpaperId` allowlist falls back to `midnight` for invalid/missing (e.g. deleted Sonoma id). **Theme / brightness:** light/dark veils intentional; brightness filter still wraps wallpaper layer; no new motion (reduced-motion unchanged). **Performance:** only active photo full image loads on desktop; thumbs load when Wallpaper section opens; no remote URLs, no SW, no new deps. **Tests:** `e2e/smoke/wallpaper.spec.ts` — CSS select, photo select + reload persistence, invalid id fallback. **Validation (Node 20.19.5):** oxlint 4 pre-existing warnings; `tsc -b` pass; `npm run lint` exit 0; `npm run build` / `build:smoke` pass; `npm run smoke` **24 passed**. **Files:** `src/os/wallpapers.ts`, `Wallpaper.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx`, `src/index.css`, `public/wallpapers/*`, `e2e/smoke/wallpaper.spec.ts`, this backlog. **Limitations:** photo set is small/curated (not a gallery); photos are dark-leaning atmospheric plates (light theme uses a soft veil rather than alternate light photos); 1920×1080 cover on ultra-wide/retina is soft vs native 4K; no per-photo custom crop controls. | Optional photo wallpaper with new local assets; CSS options preserved; selection persists; smoke/tsc/lint/build pass. | BUN-019 (assets cleaned) | Medium |
| BUN-038 | World Clock widget (Widget Collection Phase 1) | Functionality / UI | Widget collection brief | **Complete** (2026-12-08) | **P3** | **Premium World Clock desktop widget** following Weather widget architecture (no parallel system). Compact rail shows first 3 pinned cities with local time + day/night chip; expanded detail lists all cities with weekday/date/abbrev/UTC offset; Cities manager supports curated search, add, remove, reorder (up/down). **Times:** browser `Intl.DateTimeFormat` + IANA zones only — no hardcoded offsets / DST math / external APIs. **Defaults:** Phnom Penh, London, New York, Tokyo when no saved list. **Persistence:** `showWorldClockWidget` + `worldClockCities` in `os-desktop-prefs` via `OsSettingsContext` / System Settings → Widgets. **Ticker:** one shared 1s visibility-aware interval (`useNow` / `startVisibilityAwareInterval`); cleans up on unmount; pauses while hidden; resyncs on visible. Duplicate IANA zones blocked. **Tests:** `e2e/unit/world-clock.spec.ts` (format, DST, add/remove/dedupe/persist sanitize, timer cleanup) + `e2e/smoke/world-clock.spec.ts` (defaults, manage/persist, settings toggle, light/dark, responsive). **Files:** `src/os/worldClock/*`, `src/hooks/useNow.ts`, `useWorldClock.ts`, `WorldClockWidget.tsx`, `Desktop.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx`, `types.ts`, `index.css`, README, e2e helpers/specs, this backlog. **Stopped after World Clock** — Calendar / further widgets not started. | Live multi-city clock; city manage + prefs; Intl-only times; smoke/unit + tsc/lint/build green. | None | Medium |
| BUN-039 | Calendar widget (Widget Collection Phase 2) | Functionality / UI | Widget collection brief | **Complete** (2026-12-08) | **P3** | **Premium Calendar desktop widget** following Weather/World Clock architecture. Compact month grid with today highlight, weekday headings, event dots, prev/next navigation; expanded detail adds Today shortcut, date selection, selected-day event list, create/edit/delete. **Events:** local-only personal events (id, title, date, optional start/end/description); no fabricated seed appointments; validation rejects empty title, invalid dates, bad times, end-before-start, duplicate ids. **Persistence:** versioned `os-calendar` store (events + remindersEnabled) separate from `os-desktop-prefs`; visibility via `showCalendarWidget` in System Settings → Widgets. **Dates:** civil `YYYY-MM-DD` local keys — leap years, month lengths, weekday grid, year boundaries via reusable `src/os/calendar/date.ts`. **Reminders:** optional in-session Notification API after explicit Enable click only; no auto-permission; no closed-tab/service-worker delivery (documented). **Tests:** `e2e/unit/calendar.spec.ts` + `e2e/smoke/calendar.spec.ts` (CRUD/persist, invalid range, month nav, settings toggle, light/dark, responsive). **Files:** `src/os/calendar/*`, `useCalendar.ts`, `CalendarWidget.tsx`, `Desktop.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx`, `types.ts`, `index.css`, README, e2e helpers/specs, this backlog. **Stopped after Calendar** — further widgets not started. | Local calendar + personal events; prefs + versioned store; unit/smoke + tsc/lint/build green. | None | Medium |
| BUN-040 | System Monitor widget (Widget Collection Phase 3) | Functionality / UI | Widget collection brief | **Complete** (2026-12-08) | **P3** | **Premium System Monitor desktop widget** replacing the simulated CPU/Memory/Storage gauges. Compact rail: online/offline, page uptime, optional effective connection type, JS heap summary when `performance.memory` exists. Expanded: Runtime (uptime, visibility, online), Memory (browser JS heap used/total — labeled not system RAM; Unsupported/Unavailable when missing/invalid), Network (online + Network Information API type/downlink/rtt when supported), Browser environment (name, platform, viewport, DPR). **Honesty:** never fabricates CPU/GPU/disk/physical RAM/battery. **Lifecycle:** online/offline, visibility, resize, connection `change` events + 1s visibility-aware tick; cleans up listeners/timers. **Persistence:** `showSystemMonitorWidget` in `os-desktop-prefs` via System Settings → Widgets. **Tests:** `e2e/unit/system-monitor.spec.ts` + `e2e/smoke/system-monitor.spec.ts`. **Files:** `src/os/systemMonitor/*`, `useSystemMonitor.ts`, `SystemMonitorWidget.tsx`, `Desktop.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx`, `types.ts`, `index.css`, README, e2e helpers/specs, this backlog. Also closes **BUN-027**. **Stopped after System Monitor** — no further widgets started. | Honest browser metrics; prefs; unit/smoke + tsc/lint/build green. | None | Medium |
| BUN-041 | Widget Center & desktop widget layout redesign | Layout / UX | Widget collection brief | **Complete** (2026-12-08) | **P3** | **Replaced permanent right-side widget stack** with a menubar **Widget Center** floating dashboard. Closed desktop keeps wallpaper, icons, dock, profile card, greeting — no permanent Weather/World Clock/Calendar/System Monitor rail. **Center:** portal into `.os-desktop` (absolute panel + backdrop under menubar); Escape / backdrop / outside dismiss; focus on open; `--z-widget-center` above windows, below menubar/dock/popover/switcher. **Grid:** 2-column desktop (`align-items: start`, natural heights, optional full-width), single-column ≤899px; min card width ~16.5rem. **Prefs:** reuse `os-desktop-prefs` enable flags + new `widgetOrder` (sanitize/reorder in System Settings → Widgets). **Reuse:** existing widget components/APIs unchanged. **Tests:** smoke helpers `openWidgetCenter`/`closeWidgetCenter`; weather/world-clock/calendar/system-monitor specs updated. **Validation:** `tsc -b`, lint (4 pre-existing warnings), build, smoke **82 passed** (Node 20.19.5). **Files:** `WidgetCenter.tsx`, `os/widgets/center.ts`, `MenuBar.tsx`, `Desktop.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx`, `types.ts`, `index.css`, e2e helpers/specs, README, this backlog. **Stopped after BUN-041** — no additional widgets. | Uncluttered desktop; Widget Center 2-col grid; enable/disable/reorder persist; smoke/tsc/lint/build green. | None | Medium |
| BUN-042 | Premium Focus Timer widget (Productivity Phase 1) | Functionality / UI | Productivity widget brief | **Complete** (2026-12-08) | **P3** | **Pomodoro-style Focus Timer** in Widget Center. Modes: Focus (25m), Short Break (5m), Long Break (15m); manual switch never counts incomplete sessions. **Controls:** start/pause/resume/reset. **Timing:** deadline-based remaining time (not tick subtraction); visibility/focus resync; reload reconciles stored deadline; expired deadline processed exactly once (`lastCompletedRunId` + `pendingNotification` + session notified set). **Tracking:** completed focus sessions, total focus time, cycle progress; long break recommended after N focus sessions (default 4). **Prefs:** customizable durations + sessions/cycle with validation; versioned `os-focus-timer` store separate from `os-desktop-prefs`. **Notifications:** in-app NC on completion; optional browser Notification API only after explicit opt-in (no auto-permission; no closed-tab delivery). **UI:** compact card (mode, countdown, ring, start/pause, reset, session count) + expanded detail (modes, stats, durations, notification prefs) following Weather/System Monitor expansion. **Integration:** `showFocusTimerWidget` + `widgetOrder` in System Settings → Widgets. **Tests:** `e2e/unit/focus-timer.spec.ts` + `e2e/smoke/focus-timer.spec.ts`. **Validation (Node 20.19.5):** `tsc -b` pass; oxlint pre-existing fast-refresh warnings only; `npm run build` pass; `npm run smoke` **107 passed**. **Files:** `src/os/focusTimer/*`, `useFocusTimer.ts`, `FocusTimerWidget.tsx`, `WidgetCenter.tsx`, `AppearanceApp.tsx`, `OsSettingsContext.tsx`, `types.ts`, `widgets/center.ts`, `index.css`, README, e2e helpers/specs, this backlog. **Stopped after BUN-042** — no further widgets started. | Deadline-accurate Pomodoro timer; prefs/session persistence; exactly-once completion notify; unit/smoke + tsc/lint/build green. | None | Medium |

---

## G. Not Recommended

Features that would add complexity without meaningful portfolio value:

| ID | Title | Rationale |
|---|---|---|
| BUN-NR-01 | Full macOS/Windows menubar parity (real Edit/Undo, etc.) | Preview menus already communicate metaphor; real editing commands are empty without document editors. |
| BUN-NR-02 | Fake live Wi‑Fi / Bluetooth / battery / weather numbers | Conflicts with the project’s honesty rule; already correctly labeled as preview/simulated. |
| BUN-NR-03 | Fabricated skill proficiency percentages / certifications | Explicitly excluded in Tech Stack step. |
| BUN-NR-04 | Fabricated experience metrics / achievements | Still banned. BUN-012 filled achievements only from verified CV/role wording — no invented metrics. |
| BUN-NR-05 | Edge snap + elaborate window tiling WM | Deferred for stability; little portfolio ROI vs. drag/resize/maximize. |
| BUN-NR-09 | Persist open windows / last rects across reloads | Audited in BUN-022: session-only reset is intentional for a portfolio demo; prefs already persist separately. Restoring mid-flow Contact/Resume and stale viewport geometry adds complexity without meaningful visitor value. |
| BUN-NR-06 | Multi-user accounts, file system, Terminal app, etc. | Scope expansion into a fake OS product; dilutes portfolio storytelling. |
| BUN-NR-07 | Replacing Inter solely to chase “non-default” aesthetics | Phase 1 intentionally chose Inter + JetBrains Mono; change only with a deliberate brand decision. |
| BUN-NR-08 | Rewriting state into Redux/Zustand | Context-based WM/settings/notifications are coherent; migration adds risk without clear gain. |

---

## Implementation step audit

Transcript numbering differed from this document’s 1–13 list (**Phase 1–2**, then **STEP 3** = shared window chrome, **STEP 4** = About, …). Mapping below uses **this document’s step names**.

### 1. Design Tokens & Theme Foundation

| | |
|---|---|
| **Intended** | Global CSS/JS tokens, light/dark, accents, motion, typography foundation. |
| **Implemented** | `index.css` token system; `designTokens.ts`; Inter + JetBrains Mono; accent pipeline; theme meta. |
| **Incomplete** | `TYPE_SCALE` largely unused in TS (CSS remains source of truth). One-off type cleanup completed in **BUN-028**. |
| **Deferred** | Hardcoded hex migration in early apps (addressed largely in later steps/Step 13). |
| **Testing** | `tsc` pass historically; Node 20+ now enforced (BUN-003 complete). |
| **Later resolution** | Step 13 fixed muted/accent-soft/surface token issues. |

**Sources:** [Phase 1: Global Design Foundation](f0a6ff2f-1a08-43f4-a3cf-98ab404a77bf)

### 2. Desktop Environment

| | |
|---|---|
| **Intended** | Premium desktop shell: wallpaper, menubar, dock, shortcuts, greeting. |
| **Implemented** | CSS atmospheric wallpapers + optional photographic mode (BUN-037); menubar; labeled shortcuts; floating dock + magnification; mobile adaptations. |
| **Incomplete** | Menubar app menus preview-only (BUN-025). |
| **Deferred** | WM/app interiors (later steps); Wi‑Fi/battery indicators only (BUN-026). |
| **Testing** | Layout QA at common desktop sizes in Phase 2 report. |

**Sources:** [Phase 2: Premium Desktop Environment](e2c2ad3e-ca56-4e2b-8cd8-5023fc72eaf2)

### 3. About Me application

| | |
|---|---|
| **Intended** | Two-column About app with real portfolio identity. |
| **Implemented** | Sidebar sections, profile, education/focus from data modules. |
| **Incomplete** | Interests remain fairly generic (content quality, not a code stub). LinkedIn complete (BUN-011). |
| **Deferred** | No invented biography claims. |
| **Later resolution** | Step 13 strengthened About timeline card visuals. |

**Sources:** [Step 4 — About Me](6dad1753-209b-4b57-93ec-62dd932a02a6)

### 4. Projects application

| | |
|---|---|
| **Intended** | Projects browser with search/filter/detail; global token alignment. |
| **Implemented** | Full Projects app + semantic CSS aliases; four verified projects with live/GitHub links. |
| **Incomplete** | None for core content (BUN-010 screenshots done). |
| **Deferred** | None. |

**Sources:** [Step 5 — Projects](8dd1fa92-d660-4667-b3a4-a371d10dab5b)

### 5. Experience application

| | |
|---|---|
| **Intended** | Career timeline app. |
| **Implemented** | Roles, year filter, expand/collapse, current-role badge. |
| **Incomplete** | Employment types mostly unset (logos closed in BUN-035). |
| **Deferred** | Metrics not fabricated. **BUN-012 done** — achievements/highlights enriched from CV. |

**Sources:** [Step 6 — Experience](9e15fc01-cb80-41eb-b246-a55e328cc2c3)

### 6. Tech Stack application

| | |
|---|---|
| **Intended** | Technology catalog with search/detail. |
| **Implemented** | Skills catalog + SkillsApp; related projects list; Skills → Projects deep link selects target project (BUN-009). |
| **Incomplete** | — |
| **Deferred** | No Kubernetes / proficiency % / certifications (BUN-NR-03). |

**Sources:** [Step 7 — Tech Stack](5300b6fe-5f8f-4c48-88e8-33530216b8f9)

### 7. Window Manager and its fixes

| | |
|---|---|
| **Intended** | Shared window chrome; real maximize; later geometry/z-index/resize fixes. |
| **Implemented** | Drag, resize handles, maximize with dock clearance, z-stack fix, preferred sizes, show desktop. |
| **Incomplete** | — (minimize BUN-004 done; geometry persistence decided session-only in BUN-022). |
| **Deferred** | Edge snap (BUN-023). Early STEP 3 deferred edge resize — later fixed in WM pass. |
| **Later resolution** | Critical WM fix in Tech Stack chat added `windowGeometry.ts` and resize. |

**Sources:** [STEP 3 — Shared Window System](c9a17248-aecf-43d3-9d05-3f75808dceb6), [Step 7 + WM fix](5300b6fe-5f8f-4c48-88e8-33530216b8f9)

### 8. Resume application

| | |
|---|---|
| **Intended** | Honest PDF resume viewer. |
| **Implemented** | Probe + iframe viewer, zoom/fit/print/download, missing empty state. |
| **Incomplete** | Remote/CI CV availability still needs a separate deploy-time strategy (follow-up after BUN-001 local fix). |
| **Deferred** | No invented PDF preview. |
| **Later resolution** | BUN-001 (2026-12-07): local production builds copy the gitignored PDF into `dist/docs/` with a clear missing-file warning. |

**Sources:** [Step 8 — Resume](66a38687-ad2b-4294-bb7e-9eea75489f29)

### 9. Contact application

| | |
|---|---|
| **Intended** | Contact form with honest submission boundary. |
| **Implemented** | Validation, profile, copy email, submit service with failure codes. |
| **Incomplete** | Inbox eyeball / template body polish (BUN-007 remaining). |
| **Later resolution** | BUN-013 (2026-12-07): pre-submit not-configured notice + mailto primary path via `getContactConfigurationStatus()`. |
| **Deferred** | Unverified social networks omitted. |

**Sources:** [Step 9 — Contact](44dd9c25-587d-4b68-92fa-1be4b3fa1a2c)

### 10. Control Center & System Settings

| | |
|---|---|
| **Intended** | System prefs + Control Center. |
| **Implemented** | Theme/accent/wallpaper/desktop/dock/widgets/windows sections; persisted desktop prefs. |
| **Incomplete** | None for this step’s intended scope. Brightness persistence (BUN-021) and shortcuts UI (BUN-020) complete. |
| **Deferred** | Dock position changes, hardware toggles (BUN-025–026). Live weather (BUN-024) complete. |

**Sources:** [Step 10 — Control Center](009f148b-0a9e-43a8-952f-5f5007616a3c)

### 11. Desktop Widgets & Notification Center

| | |
|---|---|
| **Intended** | Widget rail + notifications. |
| **Implemented** | Profile on desktop; Weather/World Clock/Calendar/System Monitor/Focus Timer in **Widget Center** (BUN-041); Quick/Control mobile-oriented; NC + badge; **event-driven notifications** (BUN-034); **live Open-Meteo weather** (BUN-024); **World Clock** (BUN-038); **Calendar** (BUN-039); **System Monitor** (BUN-040; closes BUN-027); **Focus Timer** (BUN-042). |
| **Incomplete** | None for this step’s intended widget scope. Further productivity widgets beyond Focus Timer not started. |
| **Deferred** | No invented weather or hardware telemetry (policy retained). |
| **Later resolution** | BUN-034 replaced demo seeds with real Contact outcomes. BUN-040 replaced System Monitor “Simulated” gauges with honest browser APIs. |

**Sources:** [Step 11 — Widgets & NC](b6d6c1e4-0f47-4f86-83fa-c3a4a7f36f04)

### 12. Desktop Interactions & Window Management Polish

| | |
|---|---|
| **Intended** | Shortcuts, switcher, context menu, focus polish. |
| **Implemented** | Keyboard registry + hook, App Switcher, context menu, show desktop, dock indicators. |
| **Incomplete** | None for this step’s intended scope. Context menu (BUN-006), App Switcher (BUN-005), shortcut docs (BUN-016), and Settings Keyboard listing (BUN-020) complete. |
| **Deferred** | Edge snap (BUN-023). |

**Sources:** [Step 12 — Desktop Interactions](747fd07d-70d0-43b7-82a5-d65135150d1c)

### 13. Visual Polish & Quality Assurance

| | |
|---|---|
| **Intended** | Token/shell/app consistency; theme + viewport QA; build health. |
| **Implemented** | Multiple token/UI fixes; dark/light + viewport matrix; build/lint green on Node 20. |
| **Incomplete** | Items listed in Step 13 §6 (contact inbox eyeball/template polish) → BUN-007 remaining. Typography one-offs (BUN-028), wallpaper light parity (BUN-014), Minimize (BUN-004), App Switcher (BUN-005), context menu (BUN-006), and Contact form/API/UI (BUN-007) complete. |
| **Deferred** | Lower-priority visual follow-ups as above. |

**Sources:** [Step 13 — Visual Polish & QA](d93f6a0c-780b-4b9f-b02e-3b5d93397005)

---

## Cross-project gap analysis (evidence-backed)

### Desktop experience

- Organization/shell: complete for intended metaphor.  
- Wallpaper: CSS atmospheres complete (light cobalt/violet parity BUN-014 done); optional photographic mode added in BUN-037 with new local assets (Sonoma orphans from BUN-019 not restored).  
- Dock / menu bar / shortcuts: implemented; menubar menus preview-only.  
- Widgets: profile on desktop; Widget Center (BUN-041) for Weather (BUN-024), World Clock (BUN-038), Calendar (BUN-039), System Monitor (BUN-040), Focus Timer (BUN-042).  
- Responsive: desktop ≥1024 vs stacked mobile — implemented; shortcuts desktop-only by design.

### Application experience

- Layouts largely aligned after Step 13.  
- Loading/empty/error: Resume, Projects filters, Contact banners present.  
- Accessibility: windows use `role="dialog"` with `aria-modal={false}` (intentional multi-window); traffic lights labeled; switcher has listbox semantics. Full a11y audit not performed this step.  
- Content: real projects/experience/skills; BUN-010–012 filled (screenshots, LinkedIn, experience achievements).  
- Resume/Contact: functional with ops caveats (BUN-001 local PDF done; BUN-002 EmailJS + param mapping done; BUN-007 form/API/UI verified — dashboard template polish + owner inbox confirmation still open; remote PDF strategy still open).

### OS interactions

- WM solid; snap deferred; window geometry intentionally session-only (BUN-022).  
- Shortcut OS/browser intercepts remain inherent; documented in README + `OS_SHORTCUTS` (BUN-016 done). Settings → Keyboard lists the same registry (BUN-020 done).  
- Context menu (BUN-006) and App Switcher (BUN-005) re-verified.  
- Settings persistence good for theme/accent/desktop/controls brightness (BUN-021); window geometry intentionally not persisted (BUN-022).  
- Touch: pointer-based window chrome; mobile dock present.

### Visual quality

- Light/dark verified in Step 13 with CDP token checks.  
- Glass/motion tightened in Step 13.  
- Typography one-off cleanup done (BUN-028). Wallpaper light parity BUN-014 done; orphan assets BUN-019 done; photo wallpaper mode BUN-037 done.

### Engineering quality

- **Build (this audit):** fails on Node 18; **passes on Node 20** (`tsc -b` + `vite build`).  
- **Lint:** 4 fast-refresh warnings only.  
- **Chunk size warning** present.  
- Playwright smoke suite present (BUN-031); no Vercel/Netlify config in repo.  
- Duplicate/orphan cleanup complete (BUN-019).

---

## Implementation roadmap

Avoid another long multi-phase rebuild. Prefer short batches.

### Batch 1 — Critical release blockers

1. ~~**BUN-003** — Enforce Node 20+ (`engines` / CI / README clarity).~~ **Done** (2026-12-07).  
2. ~~**BUN-001** — Guarantee Resume PDF in local production builds.~~ **Done** (2026-12-07, local). Remote/CI still needs a separate non-GitHub PDF provision strategy (do not commit the CV).  
3. ~~**BUN-002** — Integrate EmailJS for Contact delivery.~~ **Done** (2026-12-07; template param mapping fixed same day). Dashboard copy polish + inbox field confirmation → BUN-007.  
4. ~~**BUN-015** — Document deploy checklist (local PDF path + remaining remote PDF strategy + EmailJS env vars).~~ **Done** (2026-12-07). Provider-specific hosting/deploy instructions deferred until a host is selected.

### Batch 2 — Important functional & usability

1. ~~**BUN-007** — Contact EmailJS E2E (form/API/UI).~~ **Done for app paths (2026-12-07)**; owner inbox confirmation + optional dashboard `{{subject}}`/copy polish still open.  
2. ~~**BUN-009** — Skills → Projects selection.~~ **Done** (2026-12-07).  
3. ~~**BUN-013** — Pre-submit contact delivery messaging.~~ **Done** (2026-12-07).  
4. **BUN-008** — Cross-browser smoke. **Partial** (2026-12-07): Chromium/Chrome + Firefox + WebKit done; mobile/tablet Resume overflow fixed; native Edge + Safari still open.  
5. ~~**BUN-016** — Document shortcut limitations.~~ **Done** (2026-12-07): README + enriched `OS_SHORTCUTS` (no chord softening; intercepts remain inherent).  
6. ~~**BUN-020** — Surface shortcuts in Settings.~~ **Done** (2026-12-07): System Settings → Keyboard maps `OS_SHORTCUTS` (conflict notes + App Switcher alternatives).

### Batch 3 — Visual & interaction refinement

1. **BUN-010** — Project screenshots (content-dependent).  
2. ~~**BUN-011** — LinkedIn when owner supplies a verified URL.~~ **Done** (2026-12-07).  
3. ~~**BUN-014** — Wallpaper light parity.~~ **Done** (2026-12-07).  
4. ~~**BUN-012** — Real experience achievements only if available.~~ **Done** (2026-12-07): CV-backed achievements + stronger highlights; no fabricated metrics; Metathought June vs July date left for owner confirmation.  
5. ~~**BUN-017** — Bundle split / entry size.~~ **Done** (2026-12-07): entry ~442 kB; apps + App Switcher lazy; Vite warning cleared (**BUN-033** too).  
6. ~~**BUN-019** — Orphan cleanup.~~ **Done** (2026-12-07): unused assets, dead `site.ts` exports, empty legacy dirs removed; retained intentional runtime assets.  
7. ~~**BUN-028** — Typography cleanup.~~ **Done** (2026-12-07): tokenized rem duplicates; added `--text-app-sm`; Profile/Settings/shell/apps aligned; intentional exceptions retained.

### Batch 4 — Optional future enhancements

1. ~~**BUN-031** — Automated smoke tests.~~ **Done** (2026-12-07): Playwright + Chromium; `npm run smoke`.  
2. ~~**BUN-021** — Brightness persistence.~~ **Done** (2026-12-07): `os-controls` localStorage via existing settings context; Control Center + widget synced.  
3. ~~**BUN-022** — Window geometry behavior.~~ **Done** (2026-12-07): audited; retained intentional session-only reset (no geometry storage); documented in Settings/README/WM; smoke covers reload reset.  
4. ~~**BUN-024** — Live weather.~~ **Done** (2026-12-08): Open-Meteo current/hourly/7-day + city search/geolocation; °C/°F; mocked smoke/unit tests. (**BUN-032** / **BUN-033** / **BUN-034** / **BUN-035** / **BUN-036** / **BUN-037** also done.)  
5. ~~**BUN-038** — World Clock widget (Widget Collection Phase 1).~~ **Done** (2026-12-08): Intl/IANA multi-city clock; prefs persistence; city manage; unit + smoke tests.  
6. ~~**BUN-039** — Calendar widget (Widget Collection Phase 2).~~ **Done** (2026-12-08): local month grid + personal events; versioned `os-calendar` store; optional in-session reminders; unit + smoke tests.  
7. ~~**BUN-040** — System Monitor widget (Widget Collection Phase 3).~~ **Done** (2026-12-08): honest browser runtime/network/heap metrics; `showSystemMonitorWidget` prefs; unit + smoke tests; closes **BUN-027**.  
8. ~~**BUN-042** — Premium Focus Timer widget (Productivity Phase 1).~~ **Done** (2026-12-08): deadline-based Pomodoro timer; versioned `os-focus-timer`; NC completion alerts; unit + smoke tests. Further widgets not started.  
9. Leave **BUN-023**, **BUN-025–026**, and all **BUN-NR-*** items alone unless product goals change.

---

## Counts & classification

| Class | Count | IDs |
|---|---|---|
| Confirmed incomplete / missing / unverified issues tracked as work | **3** | BUN-007–008, BUN-018 (BUN-001 local complete; BUN-002 EmailJS + mapping complete; BUN-007 form/API/UI verified — inbox eyeball + template polish still open; BUN-003 complete; BUN-004 minimize/stack fix complete; BUN-005 App Switcher keyboard complete; BUN-006 context menu complete; BUN-008 partial cross-browser smoke — Edge + native Safari still open; BUN-009 Skills → Projects deep link complete; BUN-010 screenshots complete; BUN-011 LinkedIn + verified socials complete; BUN-012 experience achievements complete — Metathought June/July date confirmation still open; BUN-013 pre-submit not-configured UX complete; BUN-014 wallpaper light parity complete; BUN-015 README/build docs complete — provider deploy deferred; BUN-016 shortcut limitation docs complete — registry + README; BUN-017 main JS bundle split complete; BUN-019 orphan asset/module cleanup complete; BUN-020 Settings Keyboard listing complete; BUN-021 brightness persistence complete; BUN-022 window geometry session-only decision complete; BUN-033 lazy apps fulfilled by BUN-017; BUN-037 photo wallpaper mode complete; remote Resume PDF strategy still noted under BUN-001 remaining) |
| Of which clearly **optional deferred** but still tracked | 4 overlap in D/E | Primary deferred set BUN-023, BUN-025–026, BUN-029–030 (BUN-021/BUN-022/BUN-024/BUN-027/BUN-028 done) |
| Deferred improvements (§E) | **5** | BUN-023, BUN-025–026, BUN-029–030 (BUN-024/BUN-027/BUN-028 complete) |
| Future opportunities (§F) | **0** | BUN-031–040 complete (BUN-040 System Monitor done 2026-12-08) |
| Not recommended (§G) | **9** | BUN-NR-01–09 |

**Confirmed incomplete / missing / known issues to treat as backlog (C+D, excluding pure “keep as preview” deferred):** prioritize **BUN-008 remaining (Edge + native Safari), BUN-018** plus BUN-007 inbox/template follow-up before optional deferred/future items (BUN-001 local done; BUN-002 EmailJS + mapping done; BUN-004 minimize done; BUN-005 App Switcher done; BUN-006 context menu done; BUN-007 form/API/UI done; BUN-008 partial — Chromium/Chrome/Firefox/WebKit + Resume overflow fix; BUN-009 Skills → Projects deep link done; BUN-010 screenshots done; BUN-011 LinkedIn done; BUN-012 experience achievements done; BUN-013 pre-submit not-configured UX done; BUN-014 wallpaper light parity done; BUN-015 docs done; BUN-016 shortcut limitation docs done; BUN-017 bundle split done; BUN-019 orphan cleanup done; BUN-020 Settings Keyboard done; BUN-021 brightness persistence done; BUN-022 window geometry session-only done; BUN-031 Playwright smoke done; BUN-034 real notification events done; BUN-037 photo wallpaper mode done; remote PDF strategy + EmailJS template polish/inbox confirmation remain follow-ups).

**Optional improvements suggested (E+F, excluding Not Recommended):** **5** (BUN-023, BUN-025–026, BUN-029–030; BUN-024/BUN-027/BUN-028/BUN-031–040 done including BUN-035 logos and BUN-040 System Monitor).

---

## Evidence limitations (do not invent)

| Source | Availability |
|---|---|
| In-repo step reports / `BUNSAL_OS_*.md` history | **Not found** (only `README.md` + gitignored PDF in `docs/`) |
| Dec 4 Phase 1–2 + Steps 3–13 transcripts | **Available** — cited by UUID above |
| Dec 1–3 “PHASE 18–20” transcripts | **Available** but **older lineage** (pre–Dec 4 rebuild numbering); used only as conceptual carryover where still evidenced in code |
| Nov 2025–2026 “Step 9–15” 3D portfolio transcripts | **Not applicable** (different product) |
| Attached plan file `bunsal_os_portfolio_09343f0b.plan.md` | Frontmatter/title only; full plan body not relied upon |
| Live interactive QA in this audit step | **Not performed** (documentation-only); build/lint/typecheck were run |

---

## Source index (transcripts)

| Step (this doc) | Transcript title | UUID |
|---|---|---|
| 1 | Phase 1: Global Design Foundation | `f0a6ff2f-1a08-43f4-a3cf-98ab404a77bf` |
| 2 | Phase 2: Premium Desktop Environment | `e2c2ad3e-ca56-4e2b-8cd8-5023fc72eaf2` |
| 7 (chrome) | STEP 3 Shared Window System | `c9a17248-aecf-43d3-9d05-3f75808dceb6` |
| 3 | Step 4 About Me | `6dad1753-209b-4b57-93ec-62dd932a02a6` |
| 4 | Step 5 Projects | `8dd1fa92-d660-4667-b3a4-a371d10dab5b` |
| 5 | Step 6 Experience | `9e15fc01-cb80-41eb-b246-a55e328cc2c3` |
| 6 + WM fix | Step 7 Tech Stack + Critical WM Fix | `5300b6fe-5f8f-4c48-88e8-33530216b8f9` |
| 8 | Step 8 Resume | `66a38687-ad2b-4294-bb7e-9eea75489f29` |
| 9 | Step 9 Contact | `44dd9c25-587d-4b68-92fa-1be4b3fa1a2c` |
| 10 | Step 10 Control Center | `009f148b-0a9e-43a8-952f-5f5007616a3c` |
| 11 | Step 11 Widgets & NC | `b6d6c1e4-0f47-4f86-83fa-c3a4a7f36f04` |
| 12 | Step 12 Desktop Interactions | `747fd07d-70d0-43b7-82a5-d65135150d1c` |
| 13 | Step 13 Visual Polish & QA | `d93f6a0c-780b-4b9f-b02e-3b5d93397005` |
| Precursor | Bunsal OS Portfolio Rebuild | `545c2625-6fbf-46cd-b474-dd7a6a55ba9d` |
| Older lineage | PHASE 20 Production Readiness | `809cfd36-7ab7-440d-8a9d-8b5cc284cc2b` |

---

*End of master backlog. Do not implement items from this document until explicitly scheduled.*
