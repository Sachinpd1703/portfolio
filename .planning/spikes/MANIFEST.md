# Spike Manifest

## Ideas

### scroll-choreography-rebuild
Rebuild the portfolio scroll choreography using unified `lenis` (`1.3.23`) + single ESM `gsap/ScrollTrigger`: scrolling downward ~50% through Hero auto-scrolls and stops cleanly at About (while scrolling up stays free), scrolling further at About triggers `AboutFloatingMenu` open/pulse once before advancing, transitioning smoothly into a horizontal Projects track, and returning to normal vertical scroll for Contact with accurate Navbar navigation.

**Requirements:**
- Downward-only Hero → About auto-scroll snap (~50% Hero scroll) that stops cleanly at About without overshooting into Projects
- Free smooth scrolling back up (no downward snap traps when scrolling up)
- Inside About, scrolling past initial rest state opens/pulses `AboutFloatingMenu` once per entry before continued scroll advances to Projects; `AboutFloatingMenu` hides whenever outside About
- Direct smooth transition from About into horizontal Projects (no `#storm-wipe`), then normal vertical scroll to Contact
- Navbar `lenis.scrollTo` jumps accurately to Home, About, Projects (horizontal start), and Contact even while pinned

## Spikes

| # | Idea | Name | Type | Validates | Verdict | Tags |
|---|------|------|------|-----------|---------|------|
| 001 | scroll-choreography-rebuild | hero-about-downward-snap | standard | Downward-only ~50% Hero snap to About with inertia cooldown & free upward scroll | PENDING | lenis, gsap, scrolltrigger, snap, inertia |
| 002 | scroll-choreography-rebuild | about-menu-intent-gate | standard | Pinned About intent threshold opens/pulses AboutFloatingMenu once & hides on exit | PENDING | gsap, scrolltrigger, about-floating-menu, pin, lifecycle |
| 003 | scroll-choreography-rebuild | horizontal-projects-to-contact | standard | Direct horizontal Projects track, vertical Contact handoff, Navbar pinned jumps & matchMedia | PENDING | gsap, scrolltrigger, horizontal-scroll, navbar, matchmedia, lenis |
