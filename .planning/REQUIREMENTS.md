# Requirements: Sachin Prasad Portfolio — Scroll & Frontend Rebuild

**Defined:** 2026-11-30
**Core Value:** Smooth, predictable, 60fps scroll choreography where scrolling ~50% through Hero settles cleanly at About, scrolling further opens `AboutFloatingMenu` before advancing, Projects scroll horizontally, and Contact scrolls vertically.

## v1 Requirements

### Scroll Foundation & Navigation

- [ ] **SCRL-01**: User experiences unified Lenis smooth scrolling powered by `lenis` (`^1.3.23`) exposed via React Context, with deprecated `@studio-freight/lenis` uninstalled
- [ ] **SCRL-02**: All GSAP ScrollTrigger consumers import from a single `gsap/ScrollTrigger` ESM path and register once without duplicate registries or dead triggers
- [ ] **SCRL-03**: Navbar links (`Home`, `About`, `Projects`, `Contact`, and `Let's Talk`) scroll smoothly via `lenis.scrollTo` and accurate ScrollTrigger/section targets from any scroll position, including while sections are pinned
- [ ] **SCRL-04**: `DevelopmentSplash` scroll lock cleanly pauses and resumes Lenis and body scroll via CSS class state without `style.overflow = "unset"` or `normalizeScroll` races

### Scroll Choreography & Responsive Experience

- [ ] **CHOR-01**: Scrolling down to ~50% of `#hero-section` automatically smooth-scrolls to `#about-section` and stops cleanly at About without overshooting into Projects
- [ ] **CHOR-02**: Scrolling back up from About or Projects scrolls freely and smoothly without downward snap traps
- [ ] **CHOR-03**: Inside `#about-section`, scrolling past the initial rest state triggers `AboutFloatingMenu` open/pulse feedback once per entry, and continuing to scroll advances smoothly into Projects
- [ ] **CHOR-04**: `AboutFloatingMenu` is visible only while `#about-section` is active and hides automatically on `onLeave` and `onLeaveBack`
- [ ] **CHOR-05**: Transitioning out of About enters the Projects section directly and smoothly (with `#storm-wipe` removed), and Projects scroll horizontally across all project panels with adequate viewing dwell before handing back to normal vertical scroll for `#contact-section`
- [ ] **CHOR-06**: Viewports `<768px` use a responsive vertical, touch-friendly layout (via `gsap.matchMedia()`) without pinned horizontal traps, and `prefers-reduced-motion` disables auto-snapping/pinned scroll motion while keeping all sections reachable

### Rendering & Frontend Optimization

- [ ] **PERF-01**: Offscreen Hero animations (`HeroParticles`, `useBlink`, `CharacterSvg` loops) pause automatically when `#hero-section` is scrolled out of view, and `HeroParticles` uses `@tsparticles/slim` capped at 60fps instead of `tsparticles` `loadFull` at 120fps
- [ ] **PERF-02**: `useLiquidGlass` debounces/throttles `ResizeObserver` displacement-map regeneration (no synchronous PNG `toDataURL()` on every transition frame) and fixes `AboutVideo` `border: 0.05` + `captionRef` warnings
- [ ] **PERF-03**: `useMousePosition` drives cloud parallax via Framer Motion `MotionValue`s without React re-renders on every `mousemove`, and `AboutResume` avoids React inline `style.transform` collisions with GSAP
- [ ] **PERF-04**: Orphaned/duplicate files (`Hero.tsx.bak`, `src/components/hero/HeroClouds.tsx`, `ScrollIndicator.tsx`, unused noise/assets) and ESLint ignore gaps (`npm run lint`) are cleaned up, with `npx eslint src`, `npx tsc --noEmit`, and `npm run build` passing

## v2 Requirements

- **CONT-01**: Dynamic data-driven project showcase cards with real case-study pages (`/projects/[slug]`)
- **CONT-02**: Validated server-backed Contact form submission endpoint
- **A11Y-01**: Mobile navigation drawer in `Navbar` and tap/keyboard-accessible `AboutResume` cards

## Out of Scope

| Feature | Reason |
|---------|--------|
| Symmetric upward snap / bidirectional lock | User prefers free smooth upward scrolling without feeling trapped |
| `#storm-wipe` blue circle wipe | Causes GPU scaling spikes and scroll race conditions; replaced with direct smooth transition |
| Mobile pinned horizontal scroll | Horizontal scroll-jacking degrades touch usability on viewports `<768px` |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SCRL-01 | Phase 1 | Pending |
| SCRL-02 | Phase 1 | Pending |
| SCRL-03 | Phase 1 | Pending |
| SCRL-04 | Phase 1 | Pending |
| CHOR-01 | Phase 2 | Pending |
| CHOR-02 | Phase 2 | Pending |
| CHOR-03 | Phase 2 | Pending |
| CHOR-04 | Phase 2 | Pending |
| CHOR-05 | Phase 2 | Pending |
| CHOR-06 | Phase 2 | Pending |
| PERF-01 | Phase 3 | Pending |
| PERF-02 | Phase 3 | Pending |
| PERF-03 | Phase 3 | Pending |
| PERF-04 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0 ✓

---
*Requirements defined: 2026-11-30*
*Last updated: 2026-11-30 after initialization*
