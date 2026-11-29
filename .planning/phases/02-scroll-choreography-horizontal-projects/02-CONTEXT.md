# Phase 2: Scroll Choreography & Horizontal Projects - Context

**Gathered:** 2026-11-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Rebuild the multi-section scroll choreography across `#hero-section`, `#about-section`, `#projects-section`, and `#contact-section` on desktop (`>=768px`) alongside a touch-friendly vertical mobile fallback (`<768px`) and `prefers-reduced-motion` support (`CHOR-01`..`CHOR-06`), while fixing the remaining Phase 1 review items scoped to Phase 2 (`CR-03`, `CR-05`, `WR-03`, `WR-05`).

</domain>

<decisions>
## Implementation Decisions

### Bidirectional Hero ↔ About Snap (from Spikes 001 & 003)
- **D-01:** Scrolling downward to `~48%–50%` of `#hero-section` automatically smooth-scrolls to `#about-section` (`lenis.scrollTo(..., { lock: true })` with `~300–320ms` inertia settle cooldown) and stops cleanly without overshooting into Projects (`CHOR-01`).
- **D-02:** Scrolling upward from `#about-section` automatically smooth-scrolls back to `#hero-section` (`0`) and settles cleanly, while returning upward from Projects lands at About (`activeZone = "about"`) without jumping straight to Hero (`CHOR-02`).

### About Intent Gate & `AboutFloatingMenu` Lifecycle (from Spikes 002 & 003 + Phase 1 Review)
- **D-03:** Pin `#about-section` independently from `Projects` inside `gsap.matchMedia()` (`id: "about-pin"`). On initial arrival at About, `AboutFloatingMenu` is visible in its collapsed pill state (`CHOR-03`).
- **D-04:** Scrolling downward past the intent threshold (`~25%` pin progress) expands and pulses `AboutFloatingMenu` once per entry before continued scrolling advances out of About (`CHOR-03`).
- **D-05:** Always set `isMenuVisible(false)` and collapse `AboutFloatingMenu` on `onLeave` and `onLeaveBack` (resolving Phase 1 `CR-03`), and clean up any tab-switch/pulse tweens inside `gsap.context()` so re-entry/exit cannot race (resolving `WR-05`).

### `pixel-transition` Look, Scope & Speed (Discussed + Spikes 002 & 003)
- **D-06:** Replace `#storm-wipe` (`src/app/page.tsx` and `About.tsx`) with a GPU-composited `12×8` (`96`-tile) fixed CSS grid `pixel-transition` overlay (`pointer-events: none`, `transform`/`opacity` only, resolving Phase 1 `WR-03`).
- **D-07:** Tile color palette uses the portfolio cobalt & cyan mix: `#0f2854` / `#1d4ed8` base blocks with subtle `#22d3ee` cyan accent tiles.
- **D-08:** Snappy `~0.75s` total cover → behind-curtain `lenis.scrollTo(target, { lock: true, force: true })` → uncover sequence with `~280ms` settle cooldown.
- **D-09:** `pixel-transition` runs **only** between `About ↔ Projects` (`about-pin.onLeave` forward to horizontal Projects start `0%`, and `projects-horizontal.onLeaveBack` backward to `about-pin.start`); `Hero ↔ About` remains a smooth scroll glide. Programmatic `Navbar` jumps bypass both snaps and the pixel curtain (`isProgrammaticNavRef`).

### Horizontal Projects & Responsive Behavior (from Spike 003)
- **D-10:** Replace the fixed `z-50` `Projects.tsx` overlay stack (resolving Phase 1 `CR-05`) with a normal-flow `#projects-section` right after `#about-section`, pinning and scrubbing a horizontal `#projects-track` dynamically via `track.scrollWidth - window.innerWidth` (`id: "projects-horizontal"`, `invalidateOnRefresh: true`), then handing back to normal vertical scroll for `#contact-section` (`CHOR-05`).
- **D-11:** Wrap desktop pinning, bidirectional snaps, `pixel-transition`, and horizontal scroll inside `gsap.matchMedia()` (`(min-width: 768px)` and `(prefers-reduced-motion: no-preference)`), falling back to a clean vertical touch-friendly layout on `<768px` and non-pinned accessible sections under `prefers-reduced-motion: reduce` (`CHOR-06`).

### the agent's Discretion
- Horizontal Projects visual presentation (full-viewport vs. peeking cards, header/progress badge styling) and `About` re-entry animation polish are left to the agent's discretion consistent with `01-UI-SPEC.md` tokens, `Spike 003` patterns, and existing `Project1`–`Project3` / `About` views.
- Hero fixed-layer containment (`Hero.tsx` `fixed inset-0` layers vs. section-contained layers) may be refined as needed so `About`, `pixel-transition`, and `Projects` layer cleanly without visual bleed-through.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Planning & Requirements
- `.planning/PROJECT.md` — Core value, active scope, and out-of-scope boundaries
- `.planning/REQUIREMENTS.md` — `CHOR-01` through `CHOR-06` requirements
- `.planning/ROADMAP.md` — Phase 2 goal and success criteria

### Spike Findings & Prototypes
- `.agents/skills/spike-findings-portfolio/SKILL.md` — Wrapped spike blueprint and non-negotiable requirements
- `.agents/skills/spike-findings-portfolio/references/scroll-choreography.md` — Exact Lenis + GSAP ScrollTrigger + `pixel-transition` patterns
- `.planning/spikes/003-horizontal-projects-to-contact/index.html` — End-to-end validated interactive reference

### Phase 1 Contracts & Code Review Carryovers
- `.planning/phases/01-scroll-foundation-navigation/01-UI-SPEC.md` — Color/typography/spacing & accessibility contract
- `.planning/phases/01-scroll-foundation-navigation/01-REVIEW.md` — `CR-03`, `CR-05`, `WR-03`, `WR-05` items resolved in Phase 2

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/gsap.ts` & `src/components/providers/ScrollProvider.tsx` (`useScrollContext`, `scrollToTarget`, `isProgrammaticNavRef`, `isSplashLocked`, `isReducedMotion`)
- `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/animations/aboutAnimations.ts`, `src/components/about/ui/AboutSplit.tsx`, `AboutResume.tsx`, `AboutVideo.tsx`
- `src/components/projects/Project1.tsx`, `Project2.tsx`, `Project3.tsx`

### Established Patterns
- Single ESM `gsap/ScrollTrigger` registration via `@/lib/gsap`
- `gsap.context()` / `gsap.matchMedia()` cleanup inside `useEffect`
- Pin-safe `Navbar` targeting via `ScrollTrigger.getById("about-pin")` and `ScrollTrigger.getById("projects-horizontal")` (already anticipated in `src/components/navbar/Navbar.tsx`)

### Integration Points
- `src/app/page.tsx`: Remove `#storm-wipe`, mount `PixelTransition` overlay, keep `Hero` → `About` → `Project` (`#projects-section`) → `Contact` in document flow
- `src/components/providers/ScrollProvider.tsx`: Expose `lenis` / lock state or `virtual-scroll` gating helper for cooldown/transition locks

</code_context>

<specifics>
## Specific Ideas

- Pixel transition validated in Spikes 002 & 003: `12×8` grid (`96` tiles) in `#0f2854` / `#1d4ed8` with `#22d3ee` cyan accents, `~0.75s` snappy cover → behind-curtain `lenis.scrollTo` snap → uncover, applied exclusively between `About ↔ Projects` in both directions.
- Bidirectional Hero ↔ About snap: scrolling down `~50%` of Hero snaps and stops cleanly at About; scrolling up from About snaps cleanly back to Hero.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within Phase 2 scope (`Hero` offscreen animation pausing, `useLiquidGlass` optimization, `useMousePosition` MotionValues, and dead file cleanup remain in Phase 3 `PERF-01`..`PERF-04`).

</deferred>

---

*Phase: 02-scroll-choreography-horizontal-projects*
*Context gathered: 2026-11-30*
