---
spike: 001
idea: scroll-choreography-rebuild
name: hero-about-downward-snap
type: standard
validates: "Given Lenis 1.3.23 + GSAP ScrollTrigger on desktop, when the user scrolls downward past ~50% of Hero then Lenis glides smoothly to About and stops, and vice versa: scrolling up from About glides smoothly back to Hero and stops."
verdict: PENDING
related: []
tags: [lenis, gsap, scrolltrigger, snap, bidirectional, inertia]
---

# Spike 001: Bidirectional Hero ↔ About Snap

## What This Validates
Given Lenis `1.3.23` + GSAP `ScrollTrigger` (`3.15.0`), scrolling downward past ~50% (`0.48`) of `#hero-section` smoothly snaps to `#about-section` and absorbs inertia for `320ms`, and scrolling upward from `#about-section` (`self.direction === -1 && self.progress <= 0.95 && activeZone === "about"`) smoothly snaps back to `#hero-section` (`0`) and settles cleanly.

## Research
Checked `node_modules/lenis/dist/lenis.d.ts` (`ScrollToOptions` and `virtual-scroll`):

| Approach | Tool/Library | Pros | Cons | Status |
|----------|-------------|------|------|--------|
| GSAP `ScrollTrigger` `snap: [0, 1]` | `gsap/ScrollTrigger` | Built-in | Fires only after idle; doesn't absorb fast trackpad wheel tail on arrival | Rejected |
| State-tracked `activeZone` (`hero`/`about`/`next`) + `lenis.scrollTo(..., { lock: true })` + `320ms` settle cooldown | `lenis@1.3.23` + `gsap/ScrollTrigger` | Clean bidirectional Hero ↔ About snap; `activeZone` prevents false jumps when returning from Next → About; `320ms` cooldown prevents overshoot | Must clear `isSnapping`/`isCooldown` on programmatic Navbar jumps | **Chosen** |

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/001-hero-about-downward-snap/index.html` in any browser.

## What to Expect
1. Scrolling down past `~50%` of Hero glides to About and settles (`AT ABOUT (SETTLED)`).
2. Scrolling up from About immediately glides back to the top of Hero and settles (`AT HERO (SETTLED)`).
3. Scrolling down from About reaches Next Section; scrolling back up from Next Section returns to About without pulling straight to Hero until you scroll up again from About.

## Observability
Forensic Scroll HUD shows `Scroll Y`, `Hero Prog`, `Direction`, `State`, timestamped events (`window.__SPIKE_001__.getEvents()`), and JSON export.

## Investigation Trail
- **Initial spike:** Tested downward-only 50% snap (`Hero → About`).
- **Iteration 2 (user feedback):** Added reverse `About → Hero` upward snap using an `activeZone` state machine (`"hero" | "about" | "next"`) + shared `snapWithCooldown` helper so both directions share the same `lock: true` + `320ms` inertia settle without misfiring when returning from Next Section into About.

## Results
- **Verdict:** PENDING — local `lenis@1.3.23` / `gsap@3.15.0` script paths and inline JS syntax verified; awaiting interactive browser feel-check from user.
- **Signal for real build:** Use a shared `activeZone` state + `lenis.scrollTo(..., { lock: true })` + `320ms` inertia settle for bidirectional Hero ↔ About snapping, bypassed during programmatic `Navbar` jumps.
