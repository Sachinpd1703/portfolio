---
spike: 001
idea: scroll-choreography-rebuild
name: hero-about-downward-snap
type: standard
validates: "Given Lenis 1.3.23 + GSAP ScrollTrigger on desktop, when the user scrolls downward past ~50% of Hero, then Lenis auto-scrolls smoothly to About and stops without overshooting, while scrolling back up moves freely."
verdict: PENDING
related: []
tags: [lenis, gsap, scrolltrigger, snap, inertia]
---

# Spike 001: Hero to About 50% Downward Snap

## What This Validates
Given Lenis `1.3.23` + GSAP `ScrollTrigger` (`3.15.0`), when the user scrolls downward past ~50% (`0.48`) of `#hero-section`, then `lenis.scrollTo("#about-section", { lock: true })` glides to `#about-section` and stops cleanly without residual wheel inertia pushing past About, while scrolling upward stays completely free.

## Research
Checked `node_modules/lenis/dist/lenis.d.ts` (`ScrollToOptions` and `LenisOptions`):

| Approach | Tool/Library | Pros | Cons | Status |
|----------|-------------|------|------|--------|
| GSAP `ScrollTrigger` `snap: [0, 1]` | `gsap/ScrollTrigger` | Built-in | Fires in both directions by default; doesn't block residual trackpad wheel momentum after arriving | Rejected |
| `lenis.scrollTo("#about-section", { lock: true })` + inertia settle window | `lenis@1.3.23` + `gsap/ScrollTrigger` | Downward-only via `self.direction === 1`; `lock: true` prevents input fighting during glide; `lenis.stop()` + 320ms cooldown absorbs trackpad tail | Requires careful reset threshold (`< 0.35`) when scrolling back up so rapid reversals don't re-trigger | **Chosen** |

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/001-hero-about-downward-snap/index.html` in any browser (or serve repo root with a static server and open `/.planning/spikes/001-hero-about-downward-snap/index.html`).

## What to Expect
1. Scrolling down past the dashed `~50% Snap Trigger Line` in Hero triggers `[SNAP_START]` and smoothly glides to `About Section`.
2. Even with a fast wheel flick, the page settles at `About` (`window.scrollY === aboutSection.offsetTop`) and holds for a `320ms` inertia-absorption window (`[SNAP_END]` → `[READY]`).
3. Scrolling back up from `About` moves smoothly without snapping back down until the user crosses `< 35%` (`[RESET]`) and scrolls down again.

## Observability
Includes an in-page Forensic Scroll HUD displaying live `Scroll Y`, `Hero Prog`, `Direction`, `State`, an ISO-timestamped event log (`window.__SPIKE_001__.getEvents()`), and an `Export JSON` button.

## Investigation Trail
- **Initial check:** GSAP `snap: [0, 1]` alone is bidirectional and reacts *after* scroll stops, whereas the user wants an immediate auto-glide at ~50% Hero scroll that stops at About.
- **Inertia edge case:** On trackpads/high-refresh mice, calling `lenis.scrollTo` with `lock: true` prevents user wheel events during the animation, but queued wheel deltas immediately after `onComplete` can push straight past About. Adding a `320ms` `lenis.stop()` / `start()` settle cooldown cleanly prevents overshoot while remaining imperceptible to deliberate follow-up scrolling.
- **Re-arm hysteresis:** Resetting `hasSnappedDown` at `< 0.35` (instead of `< 0.48`) creates a hysteresis band (`35%–48%`) so jittery upward scrolls near the boundary never re-fire the downward snap.

## Results
- **Verdict:** PENDING — local `lenis@1.3.23` / `gsap@3.15.0` script paths and inline JS syntax verified; awaiting interactive browser feel-check from user.
- **Signal for real build:** Use `lenis.scrollTo` with `lock: true` + `320ms` inertia cooldown and a `< 0.35` re-arm hysteresis; bypass this trigger during programmatic `Navbar` jumps.
