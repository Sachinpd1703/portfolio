// src/components/navbar/navbar.tsx
"use client";

import Link from "next/link";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";

const navItems = [
  { label: "Home", href: "#" },
  { label: "Projects", href: "#projects" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const buttonRef = useLiquidGlass({
    scale: -80,       // moderate displacement scale for a small button
    chroma: 4,        // subtle chromatic aberration
    border: 0.1,      // 10% edge refraction boundary
    blur: 3,          // background blur
    saturate: 1.5,    // saturation boost
    fallbackBlur: 8,  // fallback blur for unsupported browsers
  }) as React.RefObject<HTMLButtonElement>;

  return (
    <header className="fixed top-0 left-0 z-999 w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-black tracking-tight text-white"
        >
          SACHIN
        </Link>

        {/* Nav */}
        <nav className="hidden items-center gap-10 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-white/80 transition hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <button
          ref={buttonRef}
          className="rounded-full border border-white/10 bg-gradient-to-b from-white/10 to-white/5 px-6 py-2 text-sm font-semibold text-white shadow-[0_4px_24px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-4px_10px_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.12)] transition duration-300 hover:scale-105 hover:from-white/15 hover:to-white/10 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          Let&apos;s Talk
        </button>
      </div>
    </header>
  );
}