---
spike: 002
idea: scroll-choreography-rebuild
name: about-menu-intent-gate
type: standard
validates: "Given the user is stopped at About, when they scroll further downward past the intent threshold, then AboutFloatingMenu opens and pulses once before continued scroll advances through a pixel-transition into Projects, and hides cleanly whenever outside About."
verdict: PENDING
related: [001]
tags: [gsap, scrolltrigger, about-floating-menu, pixel-transition, pin, lifecycle]
---

# Spike 002: AboutFloatingMenu Scroll-Intent Gate & Pixel Transition

## What This Validates
Given a pinned `#about-section` (`+=1400px`) decoupled from `Projects`, when a user rests at About and scrolls downward past `25%` pin progress, `AboutFloatingMenu` expands and pulses once (`hasOpenedOnScroll`); continuing past `100%` hides the menu and fires a randomized `12×8` `pixel-transition` grid overlay (`transform`/`opacity`) into `#projects-section`, while `onEnterBack` / `onLeaveBack` immediately clears the pixel overlay and hides the menu so nothing ever gets stuck.

## Research
| Approach | Tool/Library | Pros | Cons | Status |
|----------|-------------|------|------|--------|
| `#storm-wipe` `scale: 150` circle | Legacy `About.tsx` | Single element | Massive GPU rasterization spike; got stuck when scrolling back up fast | Rejected |
| `12×8` fixed CSS Grid (`96` `.pixel-tile` nodes) animated via `gsap.timeline` (`opacity` + `scale` with `stagger: { from: "random" }`) + `clearPixelTransition()` on `onEnterBack` | `gsap` | Crisp retro-modern pixel wipe; GPU-composited (`transform`/`opacity` only); instant kill/clear on upward reversal | Must stay `pointer-events: none` and respect `prefers-reduced-motion` | **Chosen** |

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/002-about-menu-intent-gate/index.html` in a browser (use **Test Pixel Wipe** in the HUD or scroll past About).

## What to Expect
1. Entering `#about-section` shows `AboutFloatingMenu` collapsed (`Menu Vis: true`).
2. Scrolling past `25%` opens & pulses the menu once (`[MENU_INTENT_OPEN]`), auto-collapsing after `2.5s`.
3. Leaving About downward fires `[PIXEL_FX]` — a `12×8` cobalt/cyan pixel grid sweeps in and fades out cleanly over `#projects-section`, while `Menu Vis` drops to `false`.
4. Scrolling back up into About clears any active pixel animation immediately and restores the menu.

## Observability
Forensic HUD tracks `About Prog`, `Menu Vis`, `Expanded`, `Pixel FX`, and timestamped events (`window.__SPIKE_002__.getEvents()`).

## Investigation Trail
- **Initial spike:** Validated `AboutFloatingMenu` intent gate and exit hiding.
- **Iteration 2 (user feedback):** Added GPU-composited `12×8` `pixel-transition` on `onLeave` (`opacity` + `scale` random stagger) and deterministic `clearPixelTransition()` on `onEnterBack`/`onLeaveBack`, plus bidirectional Hero ↔ About snap alignment with Spike 001.

## Results
- **Verdict:** PENDING — local `lenis@1.3.23` / `gsap@3.15.0` script paths and inline JS syntax verified; awaiting interactive browser feel-check from user.
- **Signal for real build:** Keep About's pin independent from Projects (`+=1200–1400`), hide and collapse `AboutFloatingMenu` on both `onLeave` and `onLeaveBack`, and drive `pixel-transition` using GPU-composited `transform`/`opacity` with `clearPixelTransition()` on `onEnterBack`.
