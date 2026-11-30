# Requirements: Sachin Prasad Portfolio — Scroll & Frontend Rebuild

**Defined:** 2026-11-30
**Core Value:** Smooth, predictable, 60fps scroll choreography where scrolling ~50% through Hero settles cleanly at About, scrolling further opens `AboutFloatingMenu` before advancing, Projects scroll horizontally, and Contact scrolls vertically.

## v1 Requirements

### Scroll Foundation & Navigation

- [x] **SCRL-01**: User experiences unified Lenis smooth scrolling powered by `lenis` (`^1.3.23`) exposed via React Context, with deprecated `@studio-freight/lenis` uninstalled
- [x] **SCRL-02**: All GSAP ScrollTrigger consumers import from a single `gsap/ScrollTrigger` ESM path and register once without duplicate registries or dead triggers
- [x] **SCRL-03**: Navbar links (`Home`, `About`, `Projects`, `Contact`, and `Let's Talk`) scroll smoothly via `lenis.scrollTo` and accurate ScrollTrigger/section targets from any scroll position, including while sections are pinned
- [x] **SCRL-04**: `DevelopmentSplash` scroll lock cleanly pauses and resumes Lenis and body scroll via CSS class state without `style.overflow = "unset"` or `normalizeScroll` races

### Scroll Choreography & Responsive Experience

- [ ] **CHOR-01**: Scrolling down to ~50% of `#hero-section` automatically smooth-scrolls to `#about-section` and stops cleanly at About without overshooting into Projects
- [x] **CHOR-02**: Scrolling up from `#about-section` automatically smooth-scrolls back to `#hero-section` (`0`) and settles cleanly, while returning upward from Projects lands at About without immediately jumping to Hero
- [x] **CHOR-03**: Inside `#about-section`, scrolling past the initial rest state triggers `AboutFloatingMenu` open/pulse feedback once per entry before continued scrolling advances into Projects
- [x] **CHOR-04**: `AboutFloatingMenu` is visible only while `#about-section` is active and hides automatically on `onLeave` and `onLeaveBack`
- [x] **CHOR-05**: Leaving About downward fires a `12×8` `pixel-transition` curtain and snaps directly onto the horizontal-scrolling Projects track (`0%`), scrolling past the left edge of Projects upward fires the reverse `pixel-transition` snap back to About, and completing the horizontal track hands back to normal vertical scroll for `#contact-section` (with `#storm-wipe` removed)
- [x] **CHOR-06**: Viewports `<768px` use a responsive vertical, touch-friendly layout (via `gsap.matchMedia()`) without pinned horizontal traps, and `prefers-reduced-motion` disables auto-snapping/pinned scroll motion while keeping all sections reachable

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
| Full-site lock across Projects & Contact | Projects scrub continuously and Contact scrolls freely vertically |
| `#storm-wipe` blue circle wipe | Causes GPU scaling spikes and scroll race conditions; replaced with bidirectional `12×8` `pixel-transition` snap |
| Mobile pinned horizontal scroll | Horizontal scroll-jacking degrades touch usability on viewports `<768px` |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SCRL-01 | Phase 1 | Complete |
| SCRL-02 | Phase 1 | Complete |
| SCRL-03 | Phase 1 | Complete |
| SCRL-04 | Phase 1 | Complete |
| CHOR-01 | Phase 2 | Pending |
| CHOR-02 | Phase 2 | Complete |
| CHOR-03 | Phase 2 | Complete |
| CHOR-04 | Phase 2 | Complete |
| CHOR-05 | Phase 2 | Complete |
| CHOR-06 | Phase 2 | Complete |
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
