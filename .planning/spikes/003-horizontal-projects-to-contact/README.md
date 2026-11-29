---
spike: 003
idea: scroll-choreography-rebuild
name: horizontal-projects-to-contact
type: standard
validates: "Given the full Hero <-> About <-> Horizontal Projects -> Contact choreography, when scrolling or jumping via Navbar, then bidirectional Hero/About snap, AboutFloatingMenu intent gate, bidirectional pixel-transition snap (About <-> Projects), horizontal Projects track, and vertical Contact all compose without conflicts."
verdict: VALIDATED
related: [001, 002]
tags: [gsap, scrolltrigger, horizontal-scroll, pixel-transition, bidirectional, navbar, matchmedia, lenis]
---

# Spike 003: Full End-to-End Choreography (Bidirectional Snaps + Pixel-Snap + Horizontal Projects)

## What This Validates
Given the complete 4-section flow (`Hero ↔ About ↔ Horizontal Projects → Vertical Contact`):
1. Scrolling downward past `~50%` of Hero glides and stops cleanly at About; scrolling upward from About glides back to Hero (`0`) and stops cleanly.
2. Inside About, scrolling past `25%` opens/pulses `AboutFloatingMenu` once; leaving About downward hides the menu and triggers a `12×8` `pixel-transition` curtain that **automatically snaps directly onto Horizontal Projects (`0%`)** behind the pixels before revealing it.
3. Scrolling upward past the start (`0%`) of Horizontal Projects triggers the **reverse `pixel-transition` snap** back to `#about-section` (`about-pin.start`), restoring About cleanly.
4. `#projects-section` scrubs horizontally across dynamically measured cards (`track.scrollWidth - window.innerWidth`), then unpins cleanly into vertical `#contact-section`.
5. Navbar `lenis.scrollTo` jumps accurately from any scroll position without triggering snaps or pixel wipes, and `<768px` / `prefers-reduced-motion` cleanly fall back to vertical stacking.

## Research
Combines Spike 001 (bidirectional `activeZone` Hero ↔ About snap + `300ms` inertia settle) and Spike 002 (curtain-synchronized bidirectional `pixelTransitionTo` between About ↔ Projects) into a single `gsap.matchMedia()` controller.

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/003-horizontal-projects-to-contact/index.html` in a browser.

## What to Expect
1. Scroll down past ~50% of Hero → settles at About; scroll up in About → returns cleanly to Hero.
2. Scroll down in About → opens/pulses `AboutFloatingMenu`, then fires `pixel-transition` and lands you directly on Horizontal Projects (`0%`).
3. Scroll through all 4 horizontal Project cards (`0% → 100%`) → unpins into vertical Contact; scroll back up through Projects past `0%` → reverse `pixel-transition` lands you cleanly back at About.
4. Click `Home / About / Projects / Contact` from any pinned state → glides straight to the target cleanly.

## Observability
Forensic HUD shows active `Section`, `Proj Track` %, `Menu Vis`, responsive `Mode`, timestamped event log (`window.__SPIKE_003__.getEvents()`), and JSON export.

## Investigation Trail
- **Initial spike:** Validated horizontal Projects + Navbar jumps + `matchMedia`.
- **Iteration 2:** Integrated bidirectional Hero ↔ About snap and passive `pixel-transition`.
- **Iteration 3 (user feedback):** Coupled `pixel-transition` with automated `lenis.scrollTo` snaps in **both directions** (`About → Projects` on `about-pin.onLeave`, and `Projects → About` on `projects-horizontal.onLeaveBack`), guarded by `isTransitioning` so `onEnterBack` / `hero-snap` never misfire mid-curtain.

## Results
- **Verdict:** VALIDATED — confirmed by user in interactive browser testing (end-to-end bidirectional snaps, `pixel-transition`, horizontal Projects, vertical Contact, Navbar jumps).
- **Signal for real build:** Use a shared `pixelTransitionTo(target, nextZone)` helper triggered on `about-pin.onLeave` (forward to `projects-horizontal.start`) and `projects-horizontal.onLeaveBack` (backward to `about-pin.start`), with `isTransitioning` + `isProgrammaticNav` guards.
