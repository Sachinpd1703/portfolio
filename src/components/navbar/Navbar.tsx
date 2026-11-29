// src/components/navbar/Navbar.tsx
"use client";

import Link from "next/link";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import { ScrollTrigger } from "@/lib/gsap";
import { useScrollContext } from "@/components/providers/ScrollProvider";

const navItems = [
  { label: "Home", href: "#", targetId: "home" },
  { label: "About", href: "#about", targetId: "about" },
  { label: "Projects", href: "#projects", targetId: "projects" },
  { label: "Contact", href: "#contact", targetId: "contact" },
];

export default function Navbar() {
  const { scrollToTarget } = useScrollContext();

  const buttonRef = useLiquidGlass({
    scale: -80, // moderate displacement scale for a small button
    chroma: 4, // subtle chromatic aberration
    border: 0.1, // 10% edge refraction boundary
    blur: 3, // background blur
    saturate: 1.5, // saturation boost
    fallbackBlur: 8, // fallback blur for unsupported browsers
  }) as React.RefObject<HTMLButtonElement>;

  const handleScroll = (
    e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    targetId: string,
  ) => {
    // Prevent default anchor hash navigation
    e.preventDefault();

    let target: number | HTMLElement | null = null;

    if (targetId === "home") {
      target = 0;
    } else if (targetId === "about") {
      target =
        ScrollTrigger.getById("about-pin")?.start ??
        document.getElementById("about-section");
    } else if (targetId === "projects") {
      const horizontalSt = ScrollTrigger.getById("projects-horizontal");
      if (horizontalSt) {
        target = horizontalSt.start;
      } else {
        const aboutPin = ScrollTrigger.getById("about-pin");
        if (aboutPin) {
          // 3/6 (0.5) lands where Panel 1 is slid in and Projects is visible
          target = aboutPin.start + (aboutPin.end - aboutPin.start) * (3 / 6);
        } else {
          target =
            document.getElementById("projects-section") ??
            document.getElementById("about-section");
        }
      }
    } else if (targetId === "contact") {
      target = document.getElementById("contact-section");
    }

    if (
      target === null ||
      (typeof target === "number" && !Number.isFinite(target))
    ) {
      return;
    }

    scrollToTarget(target);
  };

  return (
    <header className="fixed top-0 left-0 z-[999] w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        {/* Logo */}
        <Link
          href="/"
          onClick={(e) => handleScroll(e, "home")}
          className="inline-flex min-h-[44px] items-center rounded-md text-2xl font-black tracking-tight text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          SACHIN
        </Link>

        {/* Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-10 md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={(e) => handleScroll(e, item.targetId)}
              className="inline-flex min-h-[44px] items-center rounded-md text-sm font-medium text-white/80 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <button
          ref={buttonRef}
          type="button"
          onClick={(e) => handleScroll(e, "contact")}
          className="min-h-[44px] rounded-full border border-white/10 bg-gradient-to-b from-white/10 to-white/5 px-6 py-2 text-sm font-semibold text-white shadow-[0_4px_24px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-4px_10px_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.12)] transition duration-300 hover:scale-105 hover:from-white/15 hover:to-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-95"
        >
          Let&apos;s Talk
        </button>
      </div>
    </header>
  );
}
