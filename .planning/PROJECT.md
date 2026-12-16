# Sachin Prasad Portfolio — Scroll & Frontend Rebuild

## What This Is

A single-page interactive portfolio built with Next.js 16 (App Router), React 19, Tailwind CSS v4, GSAP ScrollTrigger, Lenis, and Framer Motion. This initiative rebuilds and optimizes the broken scroll choreography and rendering pipeline so visitors move smoothly from Hero → About → Horizontal Projects → Contact at 60fps without trapped scroll states, stuck overlays, or janky animations.

## Core Value

Smooth, predictable, 60fps scroll choreography where scrolling ~50% through Hero settles cleanly at About, scrolling further opens `AboutFloatingMenu` before advancing, Projects scroll horizontally, and Contact scrolls vertically.

## Requirements

### Validated

- ✓ Next.js 16.2.6 App Router single-page shell with pre-hydration `DevelopmentSplash` gate (`src/app/layout.tsx`, `src/app/page.tsx`) — existing
- ✓ Interactive SVG `Character` rig with eye tracking, blinking, idle motion, and hover expressions (`src/components/hero/character/*`) — existing
- ✓ Three switchable `About` views (`split`, `resume`, `video`) driven by `AboutFloatingMenu` (`src/components/about/*`) — existing
- ✓ Custom SVG displacement `useLiquidGlass` hook with Safari/Firefox backdrop-blur fallback (`src/hooks/useLiquidGlass.ts`) — existing
- ✓ Contact section layout and client-side form UI (`src/components/contact/Contact.tsx`) — existing

### Active

- [ ] Unified `lenis` (`^1.3.23`) + single ESM `gsap/ScrollTrigger` provider exposed via React Context (removing deprecated `@studio-freight/lenis` and `gsap/dist/ScrollTrigger`)
- [ ] Bidirectional Hero ↔ About auto-scroll snap: ~50% downward Hero scroll settles cleanly at About, and scrolling up from About snaps cleanly back to Hero (without trapping returns from Projects → About)
- [ ] About scroll-intent sequence: stops cleanly on entry, opens/pulses `AboutFloatingMenu` once per entry when the user scrolls further, advances via a `pixel-transition` snap into Projects, and hides `AboutFloatingMenu` whenever outside About
- [ ] Bidirectional GPU-composited `pixel-transition` snap between About and a true horizontal-scrolling Projects track (replacing `#storm-wipe` and the fixed overlay stack), returning to normal vertical scroll for Contact
- [ ] Accurate `Navbar` smooth-scroll navigation (`lenis.scrollTo` + ScrollTrigger label targets) that works reliably from any scroll position, including while pinned, plus synchronized splash scroll-lock
- [ ] Responsive vertical touch-friendly mobile layout (`<768px` via `gsap.matchMedia()`) and `prefers-reduced-motion` support
- [ ] Rendering and bundle optimization: pause Hero `tsparticles`/SVG animations offscreen, migrate `tsparticles` `loadFull` to `@tsparticles/slim`, fix `useLiquidGlass` `ResizeObserver` PNG thrashing and `AboutVideo` `border: 0.5` inset bug, and remove dead/duplicate hero/about files

### Out of Scope

- Full bidirectional snapping across all sections (Projects cards and Contact stay continuous scrub / free vertical scroll)
- `#storm-wipe` full-screen blue circle transition — replaced with the GPU-composited `12×8` `pixel-transition` snap between About and Horizontal Projects
- Pinned horizontal scroll-jacking on mobile (`<768px`) — mobile uses a clean vertical touch-friendly layout
- Backend email API / contact form delivery & full project case-study copy authoring — tracked separately from the scroll & frontend rebuild

## Context

- Brownfield codebase mapped in `.planning/codebase/` (`STACK.md`, `ARCHITECTURE.md`, `CONVENTIONS.md`, `CONCERNS.md`).
- Current scroll bugs include competing `ScrollTrigger` module imports (`gsap/ScrollTrigger` vs `gsap/dist/ScrollTrigger`), hardcoded `+2000`/`6000px` pin offsets that break when `#about-section` is pinned, `AboutFloatingMenu` never hiding on `onLeave`/`onLeaveBack`, `Project3` fading out immediately with zero dwell time, and continuous background Hero/SVG/`useLiquidGlass` frame drops.
- Will prototype the new scroll physics in `/gsd-spike` before executing the choreography rebuild so timing, stop-and-advance thresholds, and 60fps smoothness are verified early.

## Constraints

- **Tech stack**: Next.js `16.2.6`, React `19.2.4`, TypeScript `5`, Tailwind CSS v4, `gsap` `3.15.0`, `lenis` `1.3.23`, `framer-motion` `12.40.0`
- **Code quality**: `npx eslint src`, `npx tsc --noEmit`, and `npm run build` must pass cleanly; follow PascalCase component naming (`Navbar.tsx`) and `gsap.context()` / `gsap.matchMedia()` cleanup
- **Compatibility**: Preserve `Character` rig interactivity and `About` tab switching (`split`, `resume`, `video`), and keep Chromium SVG displacement + Safari/Firefox fallback working

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Migrate `@studio-freight/lenis` → `lenis` + shared Context & single `gsap/ScrollTrigger` ESM import | Eliminates dual ScrollTrigger registries and native `window.scrollTo` conflicts | — Pending |
| Bidirectional Hero ↔ About snap (~50% down / upward from About), free scroll in Projects/Contact | Validated in Spikes 001–003; keeps section jumps crisp without trapping Projects/Contact | ✓ Good (Spike 001/003) |
| Drop `#storm-wipe`; use bidirectional `12×8` `pixel-transition` snap (`About ↔ Horizontal Projects`) | Validated in Spikes 002–003; eliminates dead gap between About and Projects in both directions | ✓ Good (Spike 002/003) |
| Desktop pinned/horizontal (`>=768px`), vertical touch-friendly mobile (`<768px`) | Prevents mobile scroll-jacking and touch accessibility regressions | — Pending |
| Prototype choreography with `/gsd-spike` before implementation | Validates stop-and-advance scroll feel and 60fps performance up front | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-11-30 after initialization*
