---
phase: 02-scroll-choreography-horizontal-projects
plan: 02
subsystem: ui
tags: [gsap, scrolltrigger, matchmedia, scroll-choreography, horizontal-scroll, responsive]

requires:
  - phase: 02-scroll-choreography-horizontal-projects
    provides: Centralized Lenis virtualScroll + cooldown choreography runtime, 12x8 PixelTransition overlay, bidirectional hero-snap, and pin-safe Navbar targeting (02-01)
provides:
  - Independent gsap.matchMedia() about-pin (+=1400) with >=25% scroll-intent AboutFloatingMenu pulse/open gate and forward pixelTransitionTo
  - Unconditional AboutFloatingMenu hide (CR-03) and collapsed-pill reset (prevIsVisible + isVisibleRef guard) on leave
  - Phase 1 review fixes WR-03 (context-scoped pulse + #storm-wipe removal), WR-04 (programmatic/transition guard), WR-05 (isInAboutRef tab-switch race guard), and CR-05 (normal-flow opaque #projects-section)
  - Normal-flow #projects-section (z-30, bg-[#0f2854]) with dynamic projects-horizontal scrub, 0%-100% progress badge, reverse pixelTransitionTo to about-pin, and contact-trigger handoff
  - Responsive <768px and prefers-reduced-motion: reduce vertical layout with immediate About visibility and non-pinned menu trigger
affects:
  - 03-performance-cleanup

actuals:
  tokens: 5571
  tasks: 2
  commits: 0
  plan_head_before: 541d7bb059a83f2cacd154b0c744296067b641a0
  plan_head_after: 541d7bb059a83f2cacd154b0c744296067b641a0

tech-stack:
  added: []
  patterns:
    - "Render-phase prevIsVisible state sync in AboutFloatingMenu so collapsed pill state resets without react-hooks/set-state-in-effect warnings"
    - "context.add() wrapper for ScrollTrigger callback tweens inside gsap.matchMedia() (WR-03)"
    - "isInAboutRef gating on async tab-switch entry timelines (WR-05)"
    - "Dynamic horizontal distance Math.max(0, track.scrollWidth - window.innerWidth) with invalidateOnRefresh: true"

key-files:
  created: []
  modified:
    - src/components/about/About.tsx
    - src/components/about/AboutFloatingMenu.tsx
    - src/components/projects/Projects.tsx
    - src/components/projects/Project1.tsx
    - src/components/projects/Project2.tsx
    - src/components/projects/Project3.tsx

key-decisions:
  - "Reset AboutFloatingMenu isExpanded via React render-phase prevIsVisible check paired with useEffect timer cleanup to satisfy React 19 react-hooks/set-state-in-effect without eslint-disable directives"
  - "Guarded About onEnter/onEnterBack setActiveZone('about') behind !isProgrammaticNavRef.current so Navbar jumps past About to Projects or Contact never flash activeZone prematurely"
  - "Applied min-h-[70vh] flex-1 md:h-full on Project1-Project3 cards so stacked mobile and reduced-motion panels fill their full vertical height"
  - "Deferred Wave 2 git commits and npm run build to the orchestrator per execution notes (commits: 0 in working tree)"

patterns-established:
  - "Independent per-section ScrollTriggers with explicit refreshPriority (hero-snap: 3, about-pin: 2, projects-horizontal: 1, contact-trigger: 0)"
  - "Opaque z-30 normal-flow sections (#about-section, #projects-section, #contact-section) occluding Hero z-0 fixed layers"

requirements-completed:
  - CHOR-02
  - CHOR-03
  - CHOR-04
  - CHOR-05
  - CHOR-06

duration: 4min
completed: 2026-11-30
status: complete
---

# Phase 2 Plan 2: About Pin, Intent Menu & Normal-Flow Horizontal Projects Summary

**Independent `gsap.matchMedia()` `about-pin` (`+=1400`) with `>=25%` `AboutFloatingMenu` intent gate (`CR-03`/`WR-03`/`WR-04`/`WR-05`) paired with normal-flow opaque `#projects-section` horizontal scrub (`CR-05`), bidirectional `PixelTransition` to `#contact-section`, and `<768px` / `prefers-reduced-motion` vertical fallbacks**

## Performance

- **Duration:** 4 min
- **Started:** 2026-11-29T22:34:05Z
- **Completed:** 2026-11-29T22:38:30Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments
- Refactored `src/components/about/About.tsx` to replace the legacy `6000px` pin, Hero snap, and `#storm-wipe` timelines with an independent `gsap.matchMedia()` `about-pin` (`+=1400`, `refreshPriority: 2`), `>= 0.25` scroll-intent menu open + `context.add()` cyan glow pulse (`WR-03`), programmatic/transition guards (`WR-04`), unconditional `setIsMenuVisible(false)` on `onLeave`/`onLeaveBack` (`CR-03`), forward `pixelTransitionTo` to Projects, `isInAboutRef` tab-switch race protection (`WR-05`), and immediate non-pinned reveal on `<768px` and `prefers-reduced-motion: reduce`.
- Updated `src/components/about/AboutFloatingMenu.tsx` to reset `isExpanded` and clear `closeTimerRef` whenever `isVisible` turns false and guard `force-menu-open` with `isVisibleRef`.
- Replaced the `fixed z-50` `autoAlpha: 0` overlay in `src/components/projects/Projects.tsx` (`CR-05`) with a normal-flow opaque `bg-[#0f2854]` `z-30` `#projects-section`, minimal `PROJECTS` + `0%–100%` header, `gsap.matchMedia()` dynamic `projects-horizontal` scrub (`Math.max(0, track.scrollWidth - window.innerWidth)`), reverse `pixelTransitionTo` back to `about-pin`, `contact-trigger`, and a vertical stacked layout on mobile and reduced motion (plus the `02-UI-SPEC.md` empty state).
- Updated `src/components/projects/Project1.tsx`, `Project2.tsx`, and `Project3.tsx` with responsive `text-2xl md:text-5xl` headings, `px-4 py-12 md:p-6` padding, and responsive horizontal/vertical borders (`border-b ... md:border-b-0 md:border-r motion-reduce:border-b motion-reduce:border-r-0`), and verified `Contact.tsx` retains opaque `bg-[#0d0e12]` at `z-30`.

## Task Commits

Commits were deferred to the orchestrator per execution instructions (no `git commit` executed):

1. **Task 1 (tracer): Refactor About pin, intent-gated menu lifecycle, and AboutFloatingMenu state reset** - uncommitted (`About.tsx`, `AboutFloatingMenu.tsx`)
2. **Task 2: Replace fixed Projects overlay with normal-flow horizontal track, reverse PixelTransition, and responsive cards** - uncommitted (`Projects.tsx`, `Project1.tsx`, `Project2.tsx`, `Project3.tsx`)

## Files Created/Modified
- `src/components/about/About.tsx` - `gsap.matchMedia()` `about-pin` (`+=1400`), `>= 25%` intent gate, `CR-03`/`WR-03`/`WR-04`/`WR-05` fixes, forward `pixelTransitionTo`, and mobile/reduced-motion immediate reveal.
- `src/components/about/AboutFloatingMenu.tsx` - Render-phase `prevIsVisible` collapse reset, `closeTimerRef` cleanup on hide, and `isVisibleRef` guard on `force-menu-open`.
- `src/components/projects/Projects.tsx` - Normal-flow opaque `#projects-section` (`z-30`, `bg-[#0f2854]`), `projects-horizontal` dynamic scrub, reverse `pixelTransitionTo`, `contact-trigger`, and vertical mobile/reduced-motion layout.
- `src/components/projects/Project1.tsx` - Responsive `text-2xl md:text-5xl` heading, `px-4 py-12 md:p-6`, and responsive bottom/right border.
- `src/components/projects/Project2.tsx` - Responsive `text-2xl md:text-5xl` heading, `px-4 py-12 md:p-6`, and responsive bottom/right border.
- `src/components/projects/Project3.tsx` - Responsive `text-2xl md:text-5xl` heading and `px-4 py-12 md:p-6`.

## Decisions Made
- Used a render-phase `prevIsVisible` comparison in `src/components/about/AboutFloatingMenu.tsx` paired with `useEffect` timer cleanup so `isExpanded` resets immediately when `isVisible` turns false without triggering React 19's `react-hooks/set-state-in-effect` lint error.
- Guarded `setActiveZone("about")` inside `About.tsx`'s `handleEnterAbout` with `!isProgrammaticNavRef.current` so direct `Navbar` jumps across About to Projects or Contact never momentarily overwrite `activeZone`.
- Added `min-h-[70vh] flex-1 md:h-full` to `Project1`–`Project3` so vertically stacked cards on mobile and reduced-motion viewports fill their full `70vh` panel height.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Moved `AboutFloatingMenu` `isExpanded` reset from `useEffect` to render-phase `prevIsVisible` check**
- **Found during:** Task 1 (`AboutFloatingMenu.tsx` ESLint verification)
- **Issue:** Calling `setIsExpanded(false)` synchronously inside `useEffect([isVisible])` failed `npx eslint src` with `react-hooks/set-state-in-effect`.
- **Fix:** Added `prevIsVisible` state comparison during render to reset `isExpanded` to `false` synchronously when `isVisible` turns false, while keeping `isVisibleRef.current = isVisible` and `clearCloseTimer()` inside `useEffect([isVisible])`.
- **Files modified:** `src/components/about/AboutFloatingMenu.tsx`
- **Verification:** `npx eslint src` exits with 0 errors and 0 warnings; `npx tsc --noEmit` exits with code 0.
- **Committed in:** Deferred to Wave 2 orchestrator commit.

---

**Total deviations:** 1 auto-fixed (1 Rule 1 lint/render-correctness fix)
**Impact on plan:** Preserves exact collapsed-pill reset semantics on `onLeave`/`onLeaveBack` while satisfying React 19 compiler/lint rules cleanly.

## Issues Encountered
- WSL `bash` returned `Bash/E_ACCESSDENIED` in this Windows sandbox; equivalent regex assertions and `npx eslint src` / `npx tsc --noEmit` / `npx prettier --write` were executed directly in PowerShell.
- `npm run build` was deferred to the orchestrator per execution notes.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 2 (`02-01` and `02-02`) implementation is complete and verified statically (`npx eslint src`, `npx tsc --noEmit`, and all Task 1 + Task 2 grep checks pass).
- Ready for orchestrator `npm run build`, Wave 2 atomic commit, and browser verification across desktop (`>=1280px`), mobile (`375px`), and `prefers-reduced-motion: reduce`, followed by Phase 3 (`PERF-01`..`PERF-04`).

## Self-Check: PASSED
- `src/components/about/About.tsx`: FOUND (`aboutStorm=0`, `aboutMM=1`, `aboutHide=4`, `aboutInRef=6`, `about1400=1`)
- `src/components/about/AboutFloatingMenu.tsx`: FOUND (`menuRef=5`)
- `src/components/projects/Projects.tsx`: FOUND (`projFixed=0`, `projHoriz=1`, `projMM=1`, `projId=1`)
- `src/components/projects/Project1.tsx`: FOUND (`proj1Resp=1`)
- `src/components/projects/Project2.tsx`: FOUND
- `src/components/projects/Project3.tsx`: FOUND
- `src/components/contact/Contact.tsx`: FOUND (`contactOpaque=1`)
- `npx eslint src`: PASSED (0 errors, 0 warnings)
- `npx tsc --noEmit`: PASSED (exit code 0)

---
*Phase: 02-scroll-choreography-horizontal-projects*
*Completed: 2026-11-30*
