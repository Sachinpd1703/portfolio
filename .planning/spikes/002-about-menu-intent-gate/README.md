---
spike: 002
idea: scroll-choreography-rebuild
name: about-menu-intent-gate
type: standard
validates: "Given the user is stopped at About, when they scroll further past the intent threshold, then AboutFloatingMenu opens once before exiting via a pixel-transition that automatically snaps straight onto Projects; scrolling up from Projects triggers the reverse pixel-transition snap back to About."
verdict: PENDING
related: [001]
tags: [gsap, scrolltrigger, about-floating-menu, pixel-transition, snap, bidirectional, lifecycle]
---

# Spike 002: AboutFloatingMenu Gate & Bidirectional Pixel-Transition Snap

## What This Validates
Given a pinned `#about-section` (`+=1200px`), scrolling past `25%` expands/pulses `AboutFloatingMenu` once; leaving About downward triggers a `12×8` `pixel-transition` curtain that **automatically glides/snaps Lenis directly onto `#projects-section`** behind the pixels before uncovering it (eliminating any dead manual scroll gap), and scrolling upward out of `#projects-section` triggers the **reverse `pixel-transition` snap** back to `#about-section` (`about-pin.start`).

## Research
| Approach | Tool/Library | Pros | Cons | Status |
|----------|-------------|------|------|--------|
| Passive `onLeave` pixel flash without auto-snap | Iteration 2 | Simple | User still has to manually scroll past the unpinned exit to land on Projects | Rejected |
| Curtain-synchronized `pixelTransitionTo(target, nextZone)`: cover → `lenis.scrollTo(target, { lock: true, force: true })` → uncover + `280ms` cooldown | `gsap` + `lenis@1.3.23` | Zero dead scroll gap; lands directly at Projects (or About going up) behind the pixel curtain; re-entry guarded by `isTransitioning` | Must pause/unlock `lenis` cleanly on completion | **Chosen** |

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/002-about-menu-intent-gate/index.html` in a browser.

## What to Expect
1. Leaving About downward plays `[PIXEL_SNAP_START]` (`about->projects`) and lands you directly at the top of `#projects-section` as the pixels dissolve (`[PIXEL_SNAP_DONE]`).
2. Scrolling up from `#projects-section` plays the reverse `[PIXEL_SNAP_START]` (`projects->about`) and returns you cleanly to `#about-section` with `AboutFloatingMenu` restored.
3. Scrolling up from `#about-section` returns cleanly to `#hero-section`.

## Observability
Forensic HUD tracks `Zone`, `About Prog`, `Menu Vis`, `Pixel FX`, and timestamped events (`window.__SPIKE_002__.getEvents()`).

## Investigation Trail
- **Initial spike:** Validated `AboutFloatingMenu` intent gate and exit hiding.
- **Iteration 2:** Added `12×8` `pixel-transition` on `onLeave`.
- **Iteration 3 (user feedback):** Coupled `pixel-transition` directly with an automated `lenis.scrollTo` snap to Projects on exit *and* a reverse `pixel-transition` snap back to About when scrolling up from Projects (`projects-guard` `onLeaveBack`), guarding against recursive trigger loops with `isTransitioning`.

## Results
- **Verdict:** PENDING — local `lenis@1.3.23` / `gsap@3.15.0` script paths and inline JS syntax verified; awaiting interactive browser feel-check from user.
- **Signal for real build:** Always pair `pixel-transition` with `lenis.scrollTo(target, { lock: true, force: true })` behind the full-opacity pixel curtain in both directions (`About ↔ Projects`), guarded by `isTransitioning`.
