# Roadmap: Sachin Prasad Portfolio

## Overview

This 3-phase rebuild replaces the fragmented scroll and rendering pipeline with a unified Lenis + GSAP ScrollTrigger foundation, delivers predictable 60fps desktop scroll choreography (Hero → About → `AboutFloatingMenu` → Horizontal Projects → Contact) alongside a responsive vertical mobile experience, and eliminates offscreen animation, liquid-glass, and pointer re-render bottlenecks.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Scroll Foundation & Navigation** - Unify Lenis and GSAP ScrollTrigger into a shared React Context with accurate Navbar targeting and race-free splash scroll locking
- [ ] **Phase 2: Scroll Choreography & Horizontal Projects** - Implement Hero-to-About auto-snap, About scroll-intent menu choreography, direct horizontal Projects track, and responsive mobile/reduced-motion behavior
- [ ] **Phase 3: Rendering & Frontend Optimization** - Pause offscreen Hero loops, fix liquid-glass and pointer re-render bottlenecks, clean up orphaned files, and ensure clean lint/type/build checks

## Phase Details

### Phase 1: Scroll Foundation & Navigation
**Goal**: Establish a single, unified Lenis + GSAP ScrollTrigger runtime with accurate Navbar smooth-scroll navigation and race-free splash scroll locking.
**Depends on**: Nothing (first phase)
**Requirements**: SCRL-01, SCRL-02, SCRL-03, SCRL-04
**Success Criteria** (what must be TRUE):
  1. Visitor experiences consistent, smooth Lenis scrolling across the site powered by `lenis` (`^1.3.23`) without conflicting scroll instances or deprecated `@studio-freight/lenis` code.
  2. While `DevelopmentSplash` is open, page scrolling is cleanly locked and resumes smoothly immediately after dismissing the splash screen without overflow style glitches or scroll drift.
  3. Clicking `Home`, `About`, `Projects`, `Contact`, or `Let's Talk` in `Navbar` scrolls smoothly to the accurate target position from anywhere on the page, including while sections are pinned.
  4. All scroll-driven components subscribe to a single shared `gsap/ScrollTrigger` ESM registration with no duplicate registries or stale trigger offsets.
**Plans**: 2/2 plans executed

Plans:
- [x] 01-01-PLAN.md — Unify Lenis 1.3.23 + GSAP ScrollTrigger ESM runtime and race-free DevelopmentSplash scroll lock
- [x] 01-02-PLAN.md — Consolidate ScrollTrigger consumers onto @/lib/gsap and migrate Navbar.tsx to pin-safe Lenis navigation
**UI hint**: yes

### Phase 2: Scroll Choreography & Horizontal Projects
**Goal**: Deliver predictable, 60fps desktop scroll choreography across Hero, About, Horizontal Projects, and Contact alongside a touch-friendly vertical mobile layout and reduced-motion support.
**Depends on**: Phase 1
**Requirements**: CHOR-01, CHOR-02, CHOR-03, CHOR-04, CHOR-05, CHOR-06
**Success Criteria** (what must be TRUE):
  1. Scrolling downward to ~50% of `#hero-section` automatically smooth-scrolls to `#about-section` and settles cleanly at About without overshooting into Projects, and scrolling upward from About smoothly returns to Hero (`0`) while returning from Projects lands at About cleanly.
  2. Inside `#about-section`, scrolling past the initial rest state opens and pulses `AboutFloatingMenu` once per entry before continued scrolling advances into Projects, and `AboutFloatingMenu` hides automatically whenever the user leaves About upward or downward.
  3. Leaving About triggers a GPU-composited `12×8` `pixel-transition` that snaps directly onto a horizontal-scrolling Projects track (with `#storm-wipe` removed), scrolling upward past the start of Projects triggers the reverse `pixel-transition` snap back to About, and finishing the horizontal track hands back to normal vertical scroll for `#contact-section`.
  4. On viewports `<768px`, visitors navigate a responsive vertical touch-friendly layout without pinned horizontal traps, and visitors with `prefers-reduced-motion` enabled can reach all sections without auto-snapping or pinned scroll motion.
**Plans**: 2/2 plans executed

Plans:
- [x] 02-01-PLAN.md — Core choreography runtime, GPU 12x8 PixelTransition curtain, bidirectional Hero <-> About snap, and Navbar targeting
- [x] 02-02-PLAN.md — Independent About pin + intent-gated floating menu (CR-03/WR-03/WR-05), normal-flow horizontal Projects track (CR-05), and mobile/reduced-motion layout
**UI hint**: yes

### Phase 3: Rendering & Frontend Optimization
**Goal**: Eliminate offscreen animation overhead, liquid-glass frame drops, pointer re-render spikes, and dead codebase artifacts so the portfolio runs smoothly and passes all lint, type, and build checks.
**Depends on**: Phase 2
**Requirements**: PERF-01, PERF-02, PERF-03, PERF-04
**Success Criteria** (what must be TRUE):
  1. Hero particle and SVG character loops (`HeroParticles`, `useBlink`, `CharacterSvg`) pause automatically when `#hero-section` scrolls out of view, and `HeroParticles` uses `@tsparticles/slim` capped at 60fps.
  2. Interacting with `AboutFloatingMenu`, `AboutResume`, and `AboutVideo` stays smooth without synchronous PNG `toDataURL()` thrashing on transition frames, renders clean edge refraction (`border: 0.05`) on `AboutVideo`, and animates `captionRef` without GSAP warnings.
  3. Moving the pointer across Hero and About clouds produces smooth parallax via `MotionValue`s without React re-renders on `mousemove`, and hovering `AboutResume` cards never collides with GSAP transforms.
  4. Orphaned and duplicate Hero/About files and ESLint ignore gaps are cleaned up, with `npm run lint`, `npx eslint src`, `npx tsc --noEmit`, and `npm run build` passing cleanly.
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Scroll Foundation & Navigation | 2/2 | In Progress | - |
| 2. Scroll Choreography & Horizontal Projects | 2/2 | In Progress | - |
| 3. Rendering & Frontend Optimization | 0/0 | Not started | - |
