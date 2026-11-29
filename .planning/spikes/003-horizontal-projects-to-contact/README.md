---
spike: 003
idea: scroll-choreography-rebuild
name: horizontal-projects-to-contact
type: standard
validates: "Given the full Hero <-> About -> pixel-transition -> Horizontal Projects -> Contact choreography, when scrolling or jumping via Navbar, then bidirectional Hero/About snap, AboutFloatingMenu intent gate, pixel-transition exit, horizontal Projects track, and vertical Contact all compose without conflicts."
verdict: PENDING
related: [001, 002]
tags: [gsap, scrolltrigger, horizontal-scroll, pixel-transition, bidirectional, navbar, matchmedia, lenis]
---

# Spike 003: Full End-to-End Choreography (Bidirectional Snap + Pixel Transition + Horizontal Projects)

## What This Validates
Given the complete 4-section flow (`Hero ↔ About → pixel-transition → Horizontal Projects → Vertical Contact`):
1. Scrolling downward past `~50%` of Hero glides and stops cleanly at About; scrolling upward from About glides back to Hero (`0`) and stops cleanly.
2. Inside About, scrolling past `25%` opens/pulses `AboutFloatingMenu` once; leaving About downward hides the menu and fires a GPU-composited `12×8` `pixel-transition` directly into `#projects-section`.
3. `#projects-section` pins and scrubs horizontally across dynamically measured cards (`track.scrollWidth - window.innerWidth`), then unpins cleanly into vertical `#contact-section`.
4. Navbar `lenis.scrollTo` jumps accurately from any scroll position without triggering snaps or pixel wipes, and `<768px` / `prefers-reduced-motion` cleanly fall back to vertical stacking.

## Research
Combines findings from Spike 001 (bidirectional `activeZone` snap + `320ms` inertia settle) and Spike 002 (independent About pin + `12×8` `pixel-transition` with `onEnterBack` clear) into a single `gsap.matchMedia()` controller.

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/003-horizontal-projects-to-contact/index.html` in a browser.

## What to Expect
1. Scroll down past ~50% of Hero → settles at About; scroll up in About → returns cleanly to Hero.
2. Scroll down in About → opens/pulses `AboutFloatingMenu`, then fires `pixel-transition` as you leave About into Horizontal Projects.
3. Scroll through all 4 horizontal Project cards (`0% → 100%`) → unpins into vertical Contact.
4. Click `Home / About / Projects / Contact` from any pinned state → glides straight to the target cleanly.

## Observability
Forensic HUD shows active `Section`, `Proj Track` %, `Menu Vis`, responsive `Mode`, timestamped event log (`window.__SPIKE_003__.getEvents()`), and JSON export.

## Investigation Trail
- **Initial spike:** Validated horizontal Projects + Navbar jumps + `matchMedia`.
- **Iteration 2 (user feedback):** Integrated bidirectional Hero ↔ About snap (from Spike 001) and `12×8` `pixel-transition` on About exit (from Spike 002), ensuring programmatic Navbar jumps bypass both snaps and the pixel wipe.

## Results
- **Verdict:** PENDING — local `lenis@1.3.23` / `gsap@3.15.0` script paths and inline JS syntax verified; awaiting interactive browser feel-check from user.
- **Signal for real build:** Synchronize `activeZone` during programmatic Navbar jumps (`onComplete: () => { activeZone = key; }`) and skip `playPixelTransition()` when `isProgrammaticNav` is true.
