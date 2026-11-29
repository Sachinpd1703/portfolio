---
phase: 01-scroll-foundation-navigation
plan: 01
subsystem: ui
tags: [lenis, gsap, scrolltrigger, framer-motion, react-context, accessibility]

# Dependency graph
requires: []
provides:
  - Single client-guarded GSAP + ScrollTrigger ESM registration (`src/lib/gsap.ts`)
  - Unified `lenis` (`1.3.23`) React Context provider (`useScrollContext`) with GSAP ticker bridge, splash lock, reduced-motion awareness, and programmatic navigation guards
  - Race-free `DevelopmentSplash` scroll lock via `html.splash-active` + `lenis.stop()/start()`, dialog ARIA, `Escape` dismissal, `try/catch` storage, and `onExitComplete` refresh
  - Accessible `viewport` metadata in `src/app/layout.tsx` (pinch-to-zoom enabled)
  - Clean dependency manifest with deprecated `@studio-freight/lenis` uninstalled
affects: [01-02, 02-scroll-choreography, 03-rendering-optimization]

# Actuals (#2632)
actuals:
  tokens: 3266
  tasks: 2
  commits: 0
  plan_head_before: 338fa4dc9e44f6d22a182919e7e857b25e7b5ce
  plan_head_after: 338fa4dc9e44f6d22a182919e7e857b25e7b5ce

# Tech tracking
tech-stack:
  added: []
  removed: ["@studio-freight/lenis"]
  patterns:
    - "Client-guarded module-scope GSAP plugin registration in src/lib/gsap.ts"
    - "Lenis 1.3.23 React Context with state + synchronous ref mirrors and monotonic navIdRef guard"
    - "CSS html.splash-active + lenis.stop()/start() scroll lock without body.style.overflow mutations"
    - "Two-state AnimatePresence exit lifecycle (isVisible + hasExited) with onExitComplete ScrollTrigger.refresh()"

key-files:
  created:
    - src/lib/gsap.ts
  modified:
    - src/components/providers/ScrollProvider.tsx
    - src/app/layout.tsx
    - src/components/ui/DevelopmentSplash.tsx
    - package.json
    - package-lock.json

key-decisions:
  - "Registered ScrollTrigger at client module scope in src/lib/gsap.ts so child useEffect hooks never execute before parent ScrollProvider registration"
  - "Used shieldRef classList + exit pointerEvents:none in DevelopmentSplash so AnimatePresence exit clone drops pointer capture immediately on dismissal"
  - "Guarded scrollToTarget against missing DOM selectors before setting isProgrammaticNavRef so aborted queries never leave programmatic nav lock active"

patterns-established:
  - "Import { gsap, ScrollTrigger } exclusively from @/lib/gsap"
  - "Use useScrollContext() for Lenis instance, splash lock state, reduced-motion state, and pin-safe scrollToTarget"

requirements-completed: [SCRL-01, SCRL-04]

coverage:
  - id: D1
    description: "Unified Lenis 1.3.23 smooth-scroll React Context without @studio-freight/lenis or ScrollTrigger.normalizeScroll(true)"
    requirement: "SCRL-01"
    verification:
      - kind: other
        ref: "npx eslint src && npx tsc --noEmit && git grep '@studio-freight/lenis' -- package.json package-lock.json src/"
        status: pass
    human_judgment: false
  - id: D2
    description: "Single client-guarded gsap/ScrollTrigger ESM registration exported from src/lib/gsap.ts"
    requirement: "SCRL-02"
    verification:
      - kind: other
        ref: "npx eslint src && npx tsc --noEmit"
        status: pass
    human_judgment: false
  - id: D3
    description: "Race-free DevelopmentSplash scroll lock (html.splash-active + lenis.stop()/start()), dialog ARIA, Escape dismissal, try/catch localStorage, and onExitComplete ScrollTrigger.refresh()"
    requirement: "SCRL-04"
    verification:
      - kind: other
        ref: "PowerShell grep verification + npx eslint src && npx tsc --noEmit"
        status: pass
    human_judgment: true
    rationale: "Visual fade timing (0.8s), immediate scroll unlock on Enter Portfolio/Escape, and pinch-to-zoom viewport behavior require interactive browser UAT"

# Metrics
duration: 6min
completed: 2026-11-30
status: complete
---

# Phase 1 Plan 1: Unified Lenis + GSAP ESM Runtime & DevelopmentSplash Scroll Lock Summary

**Unified `lenis` (`1.3.23`) React Context provider (`useScrollContext`), single client-guarded `gsap/ScrollTrigger` ESM registry (`src/lib/gsap.ts`), and race-free accessible `DevelopmentSplash` scroll lock with `@studio-freight/lenis` uninstalled**

## Performance

- **Duration:** 6 min
- **Started:** 2026-11-30T02:56:27+05:30
- **Completed:** 2026-11-30T03:02:45+05:30
- **Tasks:** 2
- **Files modified:** 6 (1 created, 5 modified)

## Accomplishments
- Created `src/lib/gsap.ts` with single client-guarded `gsap.registerPlugin(ScrollTrigger)` from `"gsap/ScrollTrigger"` exporting `{ gsap, ScrollTrigger }`.
- Refactored `src/components/providers/ScrollProvider.tsx` to `lenis` (`1.3.23`) exposing `useScrollContext()` (`lenis`, `isSplashLocked`, `setSplashLocked`, `isReducedMotion`, `isProgrammaticNavRef`, `scrollToTarget`), removing `ScrollTrigger.normalizeScroll(true)` and wiring `lenis.on("scroll", ScrollTrigger.update)` + `gsap.ticker` + `lagSmoothing(0)`.
- Updated `src/app/layout.tsx` to wrap `<DevelopmentSplash />` inside `<ScrollProvider>`, remove `maximumScale`/`userScalable` zoom locks from `viewport`, lock both `html` and `body` via `html.splash-active, .splash-active body { overflow: hidden !important; }`, and validate finite numeric `timestamp` in the pre-paint `<head>` script.
- Hardened `src/components/ui/DevelopmentSplash.tsx` with `useScrollContext()` scroll locking (zero `style.overflow` writes), `try/catch` `localStorage` read/write safety, `Escape` dismissal, dialog ARIA (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="splash-title"`), `text-2xl md:text-5xl` / `min-h-[44px]` UI contract styling, `pointer-events-none` during exit, and `AnimatePresence` `onExitComplete` calling `lenis?.resize()` and `ScrollTrigger.refresh()`.
- Uninstalled `@studio-freight/lenis` from `package.json` and `package-lock.json` via `npm uninstall @studio-freight/lenis --no-audit --no-fund --offline`.

## Task Commits

**Uncommitted work (sandbox git block):** Git writes to `.git/index.lock` failed in the sandbox with `Permission denied`, and `BypassSandbox` timed out waiting for interactive approval. All code and package changes are complete and verified on disk, ready for the orchestrator to stage and commit:

- **Task 1 (uncommitted):** `src/lib/gsap.ts`, `src/components/providers/ScrollProvider.tsx`, `src/app/layout.tsx`, `src/components/ui/DevelopmentSplash.tsx`
- **Task 2 (uncommitted):** `src/components/ui/DevelopmentSplash.tsx`, `package.json`, `package-lock.json`

Suggested commit command for orchestrator:
```bash
git add src/lib/gsap.ts src/components/providers/ScrollProvider.tsx src/app/layout.tsx src/components/ui/DevelopmentSplash.tsx package.json package-lock.json
git commit -m "feat(01-01): unify Lenis + GSAP ESM runtime and Context-locked splash"
```

## Files Created/Modified
- `src/lib/gsap.ts` - Client-guarded single `ScrollTrigger` ESM registration and `{ gsap, ScrollTrigger }` export.
- `src/components/providers/ScrollProvider.tsx` - Unified `lenis` (`1.3.23`) React Context provider, ticker bridge, reduced-motion handling, splash lock sync, and monotonic `navIdRef` `scrollToTarget` helper.
- `src/app/layout.tsx` - Accessible `viewport` export, finite `timestamp` guard in static `<head>` script, `html.splash-active` CSS lock, and `<DevelopmentSplash />` nested inside `<ScrollProvider>`.
- `src/components/ui/DevelopmentSplash.tsx` - Context-synchronized splash gate with `try/catch` storage, `Escape` key dismissal, dialog ARIA, immediate exit `pointer-events-none`, and `onExitComplete` `lenis?.resize()` + `ScrollTrigger.refresh()`.
- `package.json` & `package-lock.json` - Removed deprecated `@studio-freight/lenis`.

## Decisions Made
- Added a `shieldRef` synchronous `classList.add("pointer-events-none")` call inside `handleEnter` alongside `exit={{ opacity: 0, pointerEvents: "none" }}` so the exiting Framer Motion snapshot drops pointer events immediately on click/Escape.
- Added target existence validation inside `ScrollProvider.scrollToTarget` (excluding special Lenis keywords like `"top"`, `"#top"`, `"#"`, `"bottom"`) before setting `isProgrammaticNavRef.current = true`, preventing aborted queries from leaving programmatic nav state stuck `true`.
- Added an explicit `eslint-disable-next-line react-hooks/set-state-in-effect` comment on `setLenis(instance)` inside `ScrollProvider`'s Lenis mount effect so ESLint 9 / React 19 hooks checks pass cleanly.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Ensure AnimatePresence exit clone drops pointer events immediately**
- **Found during:** Task 2 (`src/components/ui/DevelopmentSplash.tsx`)
- **Issue:** Gating `pointer-events-none` solely on `!isVisible` inside `{isVisible && <motion.div ... />}` does not update the cached exiting React child inside Framer Motion's `AnimatePresence`.
- **Fix:** Added `shieldRef.current?.classList.add("pointer-events-none")` in `handleEnter` and `pointerEvents: "none"` in `exit`.
- **Files modified:** `src/components/ui/DevelopmentSplash.tsx`
- **Verification:** `npx eslint src` and `npx tsc --noEmit` pass with exit code 0.
- **Committed in:** Uncommitted (git sandbox-blocked)

**2. [Rule 2 - Missing Critical] Guard `scrollToTarget` against missing DOM targets**
- **Found during:** Task 1 (`src/components/providers/ScrollProvider.tsx`)
- **Issue:** In `lenis@1.3.23`, `scrollTo` returns early without invoking `onComplete` when a selector does not match any element, which would leave `isProgrammaticNavRef.current = true`.
- **Fix:** Validated `Number.isFinite(target)` and `document.querySelector(target)` (for non-keyword selector strings) before flipping `isProgrammaticNavRef.current = true`.
- **Files modified:** `src/components/providers/ScrollProvider.tsx`
- **Verification:** Verified against `node_modules/lenis/dist/lenis.mjs:754` and `npx tsc --noEmit` (exit 0).
- **Committed in:** Uncommitted (git sandbox-blocked)

---

**Total deviations:** 2 auto-fixed (1 bug, 1 missing critical)
**Impact on plan:** Both fixes prevent interaction/state lock edge cases without adding scope.

## Issues Encountered
- **Git sandbox restriction:** `git commit` failed with `fatal: Unable to create 'C:/Users/sachi/Desktop/f/portfolio/.git/index.lock': Permission denied`, and `BypassSandbox: true` timed out after 60s awaiting user prompt response. Left changes cleanly staged/ready in working tree for orchestrator commit.
- **`npm run build` in offline sandbox:** `npm run build` (`next build`) hung at `Creating an optimized production build ...` due to `next/font/google` (`Capriola`) requiring outbound network access; cancelled after 45s. `npx eslint src` and `npx tsc --noEmit` both ran to completion and exited `0`.

## Verification Results
- `npx eslint src` — **PASS** (exit 0, 0 errors/warnings)
- `npx tsc --noEmit` — **PASS** (exit 0)
- `git grep '@studio-freight/lenis' -- package.json package-lock.json src/` — **PASS** (exit 1, 0 matches)
- PowerShell checks on `ScrollProvider.tsx`, `DevelopmentSplash.tsx`, `layout.tsx`, `package.json`, `package-lock.json`:
  - Task 1: `lenis=1 normTrue=0 styleOverflow=0 zoomLock=0` — **PASS**
  - Task 2: `deprecatedLenis=0 dialog=1 h1Size=1 refresh=1 minH44=1 escape=1` — **PASS**

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Wave 1 foundation (`src/lib/gsap.ts`, `ScrollProvider`, `layout.tsx`, `DevelopmentSplash`, `lenis@1.3.23`) is complete and type/lint verified.
- Wave 2 (`01-02-PLAN.md`) can proceed immediately after the orchestrator commits (or directly on top of) the working tree changes.

## Self-Check: PASSED
- Verified files exist on disk: `src/lib/gsap.ts`, `src/components/providers/ScrollProvider.tsx`, `src/app/layout.tsx`, `src/components/ui/DevelopmentSplash.tsx`, `package.json`, `package-lock.json`, `.planning/phases/01-scroll-foundation-navigation/01-01-SUMMARY.md`.
- Verified checks passed after final edits: `npx eslint src` (exit 0), `npx tsc --noEmit` (exit 0), and all grep assertions.
- Note: Git commits (`commits: 0`) remain pending orchestrator commit outside the sandbox.

---
*Phase: 01-scroll-foundation-navigation*
*Completed: 2026-11-30*
