---
phase: 01-scroll-foundation-navigation
plan: 02
subsystem: ui
tags: [gsap, scrolltrigger, lenis, navbar, accessibility, navigation]

# Dependency graph
requires:
  - phase: 01-scroll-foundation-navigation
    provides: Unified Lenis 1.3.23 Context (`useScrollContext`), single `gsap/ScrollTrigger` ESM registry (`src/lib/gsap.ts`), and monotonic `isProgrammaticNavRef` guard
provides:
  - PascalCase `Navbar` (`src/components/navbar/Navbar.tsx`) with pin-safe `ScrollTrigger.getById` + `lenis.scrollTo` (`scrollToTarget`) navigation, `aria-label="Primary navigation"`, 44px touch targets, and `:focus-visible` rings
  - Updated `src/app/page.tsx` import path (`@/components/navbar/Navbar`)
  - Unified `@/lib/gsap` ESM consumers in `src/components/about/About.tsx` (`id: "about-pin"`) and `src/components/projects/Projects.tsx` (`id: "projects-sequence"`) with `isProgrammaticNavRef` snap and `#storm-wipe` guards
affects: [02-scroll-choreography, 03-rendering-optimization]

# Actuals (#2632)
actuals:
  tokens: 4810
  tasks: 2
  commits: 0
  plan_head_before: d789c04e2cda32472aeb7a69e766a8b9dd11727d
  plan_head_after: d789c04e2cda32472aeb7a69e766a8b9dd11727d

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Pin-safe Navbar target resolution via ScrollTrigger.getById('about-pin' | 'projects-horizontal') routed through scrollToTarget"
    - "Programmatic nav snap and exit-transition guards via useScrollContext().isProgrammaticNavRef"

key-files:
  created: []
  modified:
    - src/components/navbar/Navbar.tsx
    - src/app/page.tsx
    - src/components/about/About.tsx
    - src/components/projects/Projects.tsx

key-decisions:
  - "Included stable isProgrammaticNavRef in About and Projects useEffect dependency arrays to satisfy react-hooks/exhaustive-deps cleanly without re-creating ScrollTriggers"
  - "Imported only { gsap } from @/lib/gsap in Projects.tsx (relying on client module-scope ScrollTrigger registration in src/lib/gsap.ts) to avoid an unused ScrollTrigger import lint error"

patterns-established:
  - "All GSAP ScrollTrigger consumers import exclusively from @/lib/gsap with zero gsap/dist/ScrollTrigger imports or local registerPlugin calls"
  - "ScrollTrigger snapTo callbacks and transition triggers check isProgrammaticNavRef.current before hijacking or covering programmatic Navbar jumps"

requirements-completed: [SCRL-02, SCRL-03]

coverage:
  - id: D1
    description: "Case-safe rename to Navbar.tsx and pin-safe ScrollTrigger.getById + scrollToTarget navigation with accessible nav landmark, 44px touch targets, and :focus-visible rings"
    requirement: "SCRL-03"
    verification:
      - kind: other
        ref: "Disk rename check (Navbar.tsx) + PowerShell grep checks + npx eslint src && npx tsc --noEmit"
        status: pass
    human_judgment: true
    rationale: "Smooth scroll trajectories while #about-section is pinned and keyboard focus ring visibility require interactive browser UAT"
  - id: D2
    description: "Consolidated About.tsx and Projects.tsx onto @/lib/gsap ESM with trigger IDs (about-pin, projects-sequence), dead trigger removal, and isProgrammaticNavRef guards"
    requirement: "SCRL-02"
    verification:
      - kind: other
        ref: "git grep registerPlugin / gsap/dist/ScrollTrigger + PowerShell grep checks + npx eslint src && npx tsc --noEmit"
        status: pass
    human_judgment: false

# Metrics
duration: 4min
completed: 2026-11-30
status: complete
---

# Phase 1 Plan 2: GSAP ESM Consolidation & Pin-Safe Navbar Navigation Summary

**Consolidated `About.tsx` and `Projects.tsx` onto `@/lib/gsap` ESM with `about-pin`/`projects-sequence` IDs and `isProgrammaticNavRef` guards, and migrated `Navbar.tsx` to pin-safe `lenis.scrollTo` navigation**

## Performance

- **Duration:** 4 min
- **Started:** 2026-11-30T03:12:09+05:30
- **Completed:** 2026-11-30T03:16:00+05:30
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- Renamed `src/components/navbar/navbar.tsx` on disk to PascalCase `src/components/navbar/Navbar.tsx` via two-step rename (`Navbar.tmp.tsx` intermediate) and updated `src/app/page.tsx` import to `@/components/navbar/Navbar`.
- Refactored `src/components/navbar/Navbar.tsx` to resolve `"home"` (`0`), `"about"` (`ScrollTrigger.getById("about-pin")?.start ?? #about-section`), `"projects"` (`projects-horizontal` or `about-pin` 2/6 offset or `#projects-section`/`#about-section`), and `"contact"` (`#contact-section`) via `useScrollContext().scrollToTarget`, removing all `window.scrollTo` and `scrollIntoView` calls.
- Added `aria-label="Primary navigation"`, `min-h-[44px]` touch targets, and `focus-visible:ring-2 focus-visible:ring-white/50` focus rings to `Navbar.tsx` logo, nav links, and `"Let's Talk"` CTA.
- Consolidated `src/components/about/About.tsx` onto `import { gsap, ScrollTrigger } from "@/lib/gsap"`, removed `isScrollTriggerRegistered` and the dead no-op trigger, assigned `id: "about-pin"`, and guarded `#hero-section` `snapTo` and `onLeave` `#storm-wipe` with `isProgrammaticNavRef.current`.
- Consolidated `src/components/projects/Projects.tsx` onto `import { gsap } from "@/lib/gsap"` (removing `gsap/dist/ScrollTrigger` and local `gsap.registerPlugin`), assigned `id: "projects-sequence"`, and bypassed snapping when `isProgrammaticNavRef.current || value < 0.333`.

## Task Commits

**Uncommitted work (sandbox git block):** `git mv` and `git commit` could not acquire `.git/index.lock` (`Permission denied`) inside the sandbox. All file edits and the two-step disk rename (`Navbar.tsx`) are complete on disk and verified, ready for the orchestrator to complete the Git case rename and commit:

- **Task 1 (uncommitted):** `src/components/navbar/Navbar.tsx` (renamed on disk from `navbar.tsx`), `src/app/page.tsx`
- **Task 2 (uncommitted):** `src/components/about/About.tsx`, `src/components/projects/Projects.tsx`

Suggested Git commands for orchestrator:
```bash
git mv src/components/navbar/navbar.tsx src/components/navbar/Navbar.tmp.tsx
git mv src/components/navbar/Navbar.tmp.tsx src/components/navbar/Navbar.tsx
git add src/components/navbar/Navbar.tsx src/app/page.tsx src/components/about/About.tsx src/components/projects/Projects.tsx
git commit -m "feat(01-02): consolidate @/lib/gsap ESM and migrate Navbar to scrollToTarget"
```

## Files Created/Modified
- `src/components/navbar/Navbar.tsx` - PascalCase navigation bar using `@/lib/gsap` `ScrollTrigger.getById` + `useScrollContext().scrollToTarget`, `aria-label="Primary navigation"`, `min-h-[44px]` touch targets, and `:focus-visible` rings.
- `src/app/page.tsx` - Updated Navbar import path to `@/components/navbar/Navbar`.
- `src/components/about/About.tsx` - Unified `@/lib/gsap` consumer with `id: "about-pin"`, dead trigger removed, and `isProgrammaticNavRef` snap/`#storm-wipe` guards.
- `src/components/projects/Projects.tsx` - Unified `@/lib/gsap` consumer off `gsap/dist/ScrollTrigger` with `id: "projects-sequence"` and `isProgrammaticNavRef` snap guard.

## Decisions Made
- Added stable `isProgrammaticNavRef` to the `useEffect` dependency arrays in `About.tsx` and `Projects.tsx` so `react-hooks/exhaustive-deps` passes with zero warnings without triggering re-initialization.
- Imported `{ gsap }` (omitting unused `ScrollTrigger`) from `@/lib/gsap` in `Projects.tsx` because `src/lib/gsap.ts` already registers `ScrollTrigger` at client module scope and importing an unused symbol fails `@typescript-eslint/no-unused-vars`.

## Deviations from Plan

None - plan executed as specified (with sandbox-delegated `git mv`/commit and `npm run build` handled by the orchestrator per execution notes).

## Issues Encountered
- **Git sandbox restriction:** `git mv` failed with `fatal: Unable to create 'C:/Users/sachi/Desktop/f/portfolio/.git/index.lock': Permission denied`. Performed the two-step disk rename (`navbar.tsx` -> `Navbar.tmp.tsx` -> `Navbar.tsx`) per execution notes; `git ls-files src/components/navbar/` still lists `navbar.tsx` until the orchestrator runs `git mv` outside the sandbox.
- **`npm run build` skipped per execution notes:** Offline sandbox hangs fetching `Capriola` from `next/font/google`; orchestrator will run `npm run build` after committing.

## Verification Results
- `npx eslint src` — **PASS** (exit 0, 0 errors/warnings)
- `npx tsc --noEmit` — **PASS** (exit 0)
- `git grep -n "registerPlugin" -- src/` — **PASS** (matches exclusively `src/lib/gsap.ts:7`)
- `git grep -n "gsap/dist/ScrollTrigger" -- src/` — **PASS** (0 matches)
- `git grep -n "navbar/navbar" -- src/` — **PASS** (0 matches)
- PowerShell content checks on `Navbar.tsx`, `About.tsx`, `Projects.tsx`:
  - `distCount=0 regGuardCount=0 aboutPinCount=1 projSeqCount=1 aboutProgNav=2 projProgNav=1 navNative=0 navScrollToTarget=1 navAboutPin=2` — **PASS**
- Disk case check (`Get-ChildItem src/components/navbar/`) — `Navbar.tsx` — **PASS**

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 1 plans (`01-01-PLAN.md` and `01-02-PLAN.md`) are complete on disk; once the orchestrator executes `git mv` for `Navbar.tsx`, commits the changes, and runs `npm run build`, Phase 1 verification and Phase 2 choreography can proceed.

## Self-Check: PASSED
- Verified files exist on disk: `src/components/navbar/Navbar.tsx`, `src/app/page.tsx`, `src/components/about/About.tsx`, `src/components/projects/Projects.tsx`, `.planning/phases/01-scroll-foundation-navigation/01-02-SUMMARY.md`.
- Verified `npx eslint src` (exit 0), `npx tsc --noEmit` (exit 0), and all grep verification checks passed after final edits.
- Pending orchestrator actions: `git mv` (`navbar.tsx` -> `Navbar.tsx`), `git commit`, `npm run build`, and `STATE.md`/`ROADMAP.md` update if needed.

---
*Phase: 01-scroll-foundation-navigation*
*Completed: 2026-11-30*
