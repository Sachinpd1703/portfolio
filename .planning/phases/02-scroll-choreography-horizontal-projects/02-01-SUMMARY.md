---
phase: 02-scroll-choreography-horizontal-projects
plan: 01
subsystem: ui
tags: [gsap, scrolltrigger, lenis, nextjs, react, tailwindcss, scroll-choreography]

requires:
  - phase: 01-scroll-foundation-navigation
    provides: Unified Lenis 1.3.23 ScrollProvider bridge, single ESM src/lib/gsap.ts ScrollTrigger registry, and pin-safe Navbar scaffolding
provides:
  - Centralized scroll choreography state (activeZone, activeZoneRef, isSnappingRef, isCooldownRef, isTransitioningRef) and Lenis virtualScroll input gating in ScrollProvider.tsx
  - snapWithCooldown, pixelTransitionTo, clearPixelTransition, and zone-aware scrollToTarget helpers in ScrollProvider.tsx
  - Deterministic 12x8 (96-tile) GPU-composited cobalt/cyan PixelTransition curtain at z-[850]
  - Home page shell mounting PixelTransition in place of the legacy #storm-wipe element
  - Desktop-only (min-width: 768px and prefers-reduced-motion: no-preference) bidirectional hero-snap ScrollTrigger inside Hero.tsx
  - Pin-safe Math.ceil(st.start) Navbar target resolution with #projects-section normal-flow fallback and activeZone sync
affects:
  - 02-02-PLAN.md
  - 03-performance-cleanup

actuals:
  tokens: 7234
  tasks: 2
  commits: 0
  plan_head_before: 2b6c91a45f2f9c1c9027ce559b204324edd6ad14
  plan_head_after: 2b6c91a45f2f9c1c9027ce559b204324edd6ad14

tech-stack:
  added: []
  patterns:
    - "Lenis options.virtualScroll gating with zero-delta touch tap pass-through (deltaX === 0 && deltaY === 0)"
    - "Monotonic choreoIdRef/transitionIdRef tokens + safety fallback timers for lock-free snap and pixel curtain cancellation"
    - "Deterministic index-hash tile palette in PixelTransition.tsx avoiding SSR/client hydration mismatches"
    - "gsap.matchMedia() desktop-only ScrollTrigger isolation (isDesktop && !reduceMotion)"

key-files:
  created:
    - src/components/ui/PixelTransition.tsx
  modified:
    - src/components/providers/ScrollProvider.tsx
    - src/app/page.tsx
    - src/components/hero/Hero.tsx
    - src/components/navbar/Navbar.tsx

key-decisions:
  - "Used Tailwind arbitrary [transform:scale(0.4)] instead of scale-[0.4] on PixelTransition tiles so Tailwind v4 standalone CSS scale does not multiply with GSAP inline transform: scale(1)"
  - "Removed unused react-hooks/set-state-in-effect disable comment in ScrollProvider.tsx so npx eslint src exits with zero warnings"
  - "Deferred git commits to the Wave 1 orchestrator per sandbox execution notes (commits: 0 in working tree)"

patterns-established:
  - "Centralized ScrollZone state and ref synchronization in ScrollProvider so ScrollTrigger callbacks read up-to-date zone synchronously"
  - "Math.ceil(st.start) + [0, lenis.limit] clamping for pinned ScrollTrigger jumps"

requirements-completed:
  - CHOR-01
  - CHOR-02
  - CHOR-05
  - CHOR-06

coverage:
  - id: D1
    description: "ScrollProvider exposes activeZone/locks, options.virtualScroll gating (with zero-delta touch tap pass-through), snapWithCooldown, pixelTransitionTo, clearPixelTransition, and zone-aware scrollToTarget"
    requirement: CHOR-01
    verification:
      - kind: other
        ref: "npx tsc --noEmit && npx eslint src + ScrollProvider symbol check"
        status: pass
    human_judgment: true
    rationale: "Static typecheck and lint pass; live trackpad/wheel inertia feel and 300ms cooldown timing require browser verification after Wave 2."
  - id: D2
    description: "Hero.tsx registers bidirectional hero-snap inside gsap.matchMedia() for desktop non-reduced-motion viewports"
    requirement: CHOR-02
    verification:
      - kind: other
        ref: "npx tsc --noEmit && npx eslint src + hero-snap/matchMedia grep check"
        status: pass
    human_judgment: true
    rationale: "Trigger wiring passes static checks; visual Hero <-> About bidirectional snap behavior requires browser verification."
  - id: D3
    description: "PixelTransition.tsx renders deterministic 12x8 cobalt/cyan grid at z-[850] and src/app/page.tsx removes #storm-wipe"
    requirement: CHOR-05
    verification:
      - kind: other
        ref: "test -f src/components/ui/PixelTransition.tsx && storm-wipe==0 && Math.random==0"
        status: pass
    human_judgment: false
  - id: D4
    description: "Hero.tsx matchMedia disables auto-snapping on <768px and prefers-reduced-motion: reduce, and Navbar.tsx resolves Math.ceil(st.start) with #projects-section fallback"
    requirement: CHOR-06
    verification:
      - kind: other
        ref: "npx eslint src && npx tsc --noEmit + Navbar grep check"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-11-30
status: complete
---

# Phase 2 Plan 1: Scroll Choreography Runtime, PixelTransition & Hero Snap Summary

**Centralized Lenis `virtualScroll` + cooldown choreography runtime in `ScrollProvider.tsx`, deterministic `12x8` GPU-composited `PixelTransition` overlay replacing `#storm-wipe`, `gsap.matchMedia()` bidirectional `Hero <-> About` snap, and `Math.ceil(st.start)` `Navbar` targeting**

## Performance

- **Duration:** 4 min
- **Started:** 2026-11-29T22:28:41Z
- **Completed:** 2026-11-29T22:32:45Z
- **Tasks:** 2
- **Files modified:** 5 (1 created, 4 modified)

## Accomplishments
- Extended `src/components/providers/ScrollProvider.tsx` with `ScrollZone`, synchronous `activeZoneRef` + React `activeZone` state, `isSnappingRef` / `isCooldownRef` / `isTransitioningRef`, constructor-level `virtualScroll` input gating (allowing zero-delta touch taps), `snapWithCooldown`, `pixelTransitionTo`, `clearPixelTransition`, and `nextZone`-aware `scrollToTarget`.
- Created `src/components/ui/PixelTransition.tsx` rendering 96 deterministic cobalt/cyan tiles (`#22d3ee`, `#0f2854`, `#1d4ed8`) at `z-[850]` with `pointer-events-none` and zero `Math.random()` calls, and mounted it in `src/app/page.tsx` in place of `#storm-wipe`.
- Added desktop-only (`(min-width: 768px)` and `(prefers-reduced-motion: no-preference)`) bidirectional `hero-snap` inside `gsap.matchMedia()` in `src/components/hero/Hero.tsx` while preserving `z-0` stacking containment.
- Updated `src/components/navbar/Navbar.tsx` to remove the legacy `aboutPin` `3 / 6` duration fallback, resolve `about-pin` and `projects-horizontal` via `Math.ceil(st.start)` with `#projects-section` normal-flow fallback, and synchronize `activeZone` via `scrollToTarget`.

## Task Commits

Commits were deferred to the orchestrator per execution instructions (sandboxed working tree; no `git commit` executed):

1. **Task 1: Build choreography runtime, PixelTransition overlay, and Hero bidirectional snap end-to-end** - uncommitted (`ScrollProvider.tsx`, `PixelTransition.tsx`, `page.tsx`, `Hero.tsx`)
2. **Task 2: Update Navbar target resolution to normal-flow Projects and zone-aware scrollToTarget** - uncommitted (`Navbar.tsx`)

## Files Created/Modified
- `src/components/providers/ScrollProvider.tsx` - Centralized choreography refs/state, `virtualScroll` gating, `snapWithCooldown`, `pixelTransitionTo`, `clearPixelTransition`, and `scrollToTarget` zone sync.
- `src/components/ui/PixelTransition.tsx` - Deterministic `12x8` (96-tile) GPU-composited transition overlay at `z-[850]`.
- `src/app/page.tsx` - Replaced legacy `#storm-wipe` div with `<PixelTransition />`.
- `src/components/hero/Hero.tsx` - Added `gsap.matchMedia()` bidirectional `hero-snap` ScrollTrigger (`refreshPriority: 3`).
- `src/components/navbar/Navbar.tsx` - Replaced legacy `3/6` fallback with `Math.ceil(st.start)` resolution, `#projects-section` fallback, and `nextZone` sync.

## Decisions Made
- Used `[transform:scale(0.4)]` on `.pixel-tile` elements in `src/components/ui/PixelTransition.tsx` instead of Tailwind v4 `scale-[0.4]`, because Tailwind v4 `scale-*` sets the standalone CSS `scale` property which composes multiplicatively with GSAP's `transform: scale(1)` instead of being overridden.
- Removed the stale `// eslint-disable-next-line react-hooks/set-state-in-effect` comment in `ScrollProvider.tsx` after `npx eslint src` reported it as an unused directive warning.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Used `[transform:scale(0.4)]` in `PixelTransition.tsx` to avoid Tailwind v4 CSS `scale` composition bug**
- **Found during:** Task 1 (`PixelTransition.tsx` creation)
- **Issue:** In Tailwind CSS v4, `scale-[0.4]` emits the standalone CSS `scale: 0.4` property rather than `transform: scale(0.4)`. Because GSAP animates `transform`, standalone `scale: 0.4` would multiply against GSAP's `scale: 1` and prevent tiles from expanding past 40%.
- **Fix:** Used `[transform:scale(0.4)]` so GSAP's `fromTo`/`to` `scale` animations directly overwrite `transform` to `scale(1)`.
- **Files modified:** `src/components/ui/PixelTransition.tsx`
- **Verification:** `npx tsc --noEmit` and `npx eslint src` pass cleanly.
- **Committed in:** Deferred to Wave 1 orchestrator commit.

---

**Total deviations:** 1 auto-fixed (1 Rule 1 bug prevention)
**Impact on plan:** Necessary for full-tile curtain coverage under Tailwind CSS v4; zero scope creep.

## Issues Encountered
- Initial `npx eslint src` run reported 1 warning for an unused `eslint-disable-next-line react-hooks/set-state-in-effect` directive in `src/components/providers/ScrollProvider.tsx`; removed the directive and re-verified `npx eslint src` exits with 0 errors and 0 warnings.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Wave 1 foundation (`ScrollProvider`, `PixelTransition`, `page.tsx`, `Hero`, `Navbar`) is verified and ready for Wave 2 (`02-02-PLAN.md`: `About.tsx`, `AboutFloatingMenu.tsx`, `Projects.tsx`, `Project1`–`Project3`).
- `npm run build` and atomic git commit remain for the orchestrator per execution notes.

## Self-Check: PASSED
- `src/components/providers/ScrollProvider.tsx`: FOUND
- `src/components/ui/PixelTransition.tsx`: FOUND
- `src/app/page.tsx`: FOUND
- `src/components/hero/Hero.tsx`: FOUND
- `src/components/navbar/Navbar.tsx`: FOUND
- `npx eslint src`: PASSED (0 errors, 0 warnings)
- `npx tsc --noEmit`: PASSED (exit code 0)

---
*Phase: 02-scroll-choreography-horizontal-projects*
*Completed: 2026-11-30*
