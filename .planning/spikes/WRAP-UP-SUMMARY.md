# Spike Wrap-Up Summary

**Date:** 2026-11-30
**Spikes processed:** 3
**Feature areas:** Scroll Choreography
**Skill output:** `./.agents/skills/spike-findings-portfolio/`

## Processed Spikes
| # | Name | Type | Verdict | Feature Area |
|---|------|------|---------|--------------|
| 001 | hero-about-downward-snap | standard | VALIDATED | Scroll Choreography |
| 002 | about-menu-intent-gate | standard | VALIDATED | Scroll Choreography |
| 003 | horizontal-projects-to-contact | standard | VALIDATED | Scroll Choreography |

## Key Findings
- **Bidirectional Hero ↔ About Snap:** `activeZone` state + `lenis.scrollTo(..., { lock: true })` + `300–320ms` inertia cooldown reliably snaps down at `~48%` Hero scroll and back up to Hero from About without overshooting or trapping returns from Projects.
- **About Menu Gate & Bidirectional `pixel-transition` Snap:** Decoupling About's pin (`+=1400`) and coupling a `12×8` GPU-composited pixel curtain with `lenis.scrollTo(target, { lock: true, force: true })` eliminates dead scroll gaps in both `About → Projects` (`onLeave`) and `Projects → About` (`onLeaveBack`), while reliably hiding `AboutFloatingMenu` outside About.
- **Dynamic Horizontal Projects & Pinned Navbar Targets:** Driving `#projects-track` via `track.scrollWidth - window.innerWidth` inside `gsap.matchMedia()` and jumping via `ScrollTrigger.getById(...).start` with `isProgrammaticNav` bypasses scales cleanly to any project count and mobile/reduced-motion layouts.
