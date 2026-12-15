// src/components/navbar/Navbar.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FolderKanban, Home, Mail, User } from "lucide-react";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import { ScrollTrigger } from "@/lib/gsap";
import {
  useScrollContext,
  type ScrollZone,
} from "@/components/providers/ScrollProvider";
import GooeyNav, {
  type GooeyNavItem,
  type GooeyNavProps,
} from "./GooeyNav";

// ─── GOOEY NAV CUSTOMIZATION ──────────────────────────────────────────────────
export type GooeyNavPreset = "classic" | "liquid" | "snappy" | "vibrant";

export interface NavbarGooeyOptions {
  preset?: GooeyNavPreset;
  theme?: GooeyNavProps["theme"];
  color?: string;
  activeTextColor?: string;
  colors?: string[];
  size?: GooeyNavProps["size"];
  particleCount?: number;
  spread?: number;
  animationTime?: number;
  timeVariance?: number;
  gooeyness?: number;
  wobble?: number;
  frame?: boolean;
  showIcons?: boolean;
  hoverEffect?: boolean;
}

const GOOEY_NAV_PRESETS: Record<GooeyNavPreset, Partial<NavbarGooeyOptions>> = {
  classic: {
    color: "#f4f4f5",
    colors: [],
    particleCount: 15,
    spread: 56,
    animationTime: 600,
    timeVariance: 300,
    gooeyness: 0.5,
    wobble: 0.5,
  },
  liquid: {
    color: "#f4f4f5",
    colors: [],
    particleCount: 20,
    spread: 68,
    animationTime: 750,
    timeVariance: 350,
    gooeyness: 0.8,
    wobble: 0.75,
  },
  snappy: {
    color: "#f4f4f5",
    colors: [],
    particleCount: 10,
    spread: 40,
    animationTime: 380,
    timeVariance: 150,
    gooeyness: 0.35,
    wobble: 0.25,
  },
  vibrant: {
    color: "#f4f4f5",
    colors: ["#ffffff", "#818cf8", "#4c1ae4", "#c084fc"],
    particleCount: 18,
    spread: 64,
    animationTime: 620,
    timeVariance: 300,
    gooeyness: 0.6,
    wobble: 0.55,
  },
};

export const DEFAULT_GOOEY_OPTIONS: Required<
  Omit<NavbarGooeyOptions, "activeTextColor">
> & { activeTextColor?: string } = {
  preset: "classic", // "classic" | "liquid" | "snappy" | "vibrant"
  theme: "dark", // "dark" | "light"
  color: "#f4f4f5", // Pill Color
  activeTextColor: undefined, // Auto-contrasts from pill color when undefined
  colors: [], // Droplet colors (empty = matches pill color)
  size: "md", // "sm" | "md" | "lg"
  particleCount: 15, // 1 - 32
  spread: 56, // px (0 - 120)
  animationTime: 600, // ms (150 - 1500)
  timeVariance: 300, // ms (0 - 800)
  gooeyness: 0.5, // 0 - 1
  wobble: 0.5, // 0 - 1
  frame: false, // Outer glass pill frame
  showIcons: false, // Show icons next to labels
  hoverEffect: true, // Subtle hover pill
};
// ──────────────────────────────────────────────────────────────────────────────

interface PortfolioNavItem extends GooeyNavItem {
  targetId: string;
  zone: ScrollZone;
}

const NAV_ITEMS: readonly PortfolioNavItem[] = [
  {
    label: "Home",
    href: "#",
    targetId: "home",
    zone: "hero",
    icon: <Home />,
  },
  {
    label: "About",
    href: "#about",
    targetId: "about",
    zone: "about",
    icon: <User />,
  },
  {
    label: "Projects",
    href: "#projects",
    targetId: "projects",
    zone: "projects",
    icon: <FolderKanban />,
  },
  {
    label: "Contact",
    href: "#contact",
    targetId: "contact",
    zone: "contact",
    icon: <Mail />,
  },
];

export interface NavbarProps {
  gooeyOptions?: NavbarGooeyOptions;
}

export default function Navbar({ gooeyOptions }: NavbarProps) {
  const { activeZone, scrollToTarget } = useScrollContext();
  const [optimisticZone, setOptimisticZone] = useState<ScrollZone | null>(null);
  const optimisticTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (optimisticTimerRef.current !== null) {
        window.clearTimeout(optimisticTimerRef.current);
      }
    };
  }, []);

  const presetKey = gooeyOptions?.preset ?? DEFAULT_GOOEY_OPTIONS.preset;
  const resolved = {
    ...DEFAULT_GOOEY_OPTIONS,
    ...GOOEY_NAV_PRESETS[presetKey],
    ...gooeyOptions,
  };

  const navItems: GooeyNavItem[] = NAV_ITEMS.map((item) => ({
    label: item.label,
    href: item.href,
    icon: resolved.showIcons ? item.icon : undefined,
  }));

  const displayedZone = optimisticZone ?? activeZone;
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.zone === displayedZone),
  );

  const buttonRef = useLiquidGlass({
    scale: -80, // moderate displacement scale for a small button
    chroma: 4, // subtle chromatic aberration
    border: 0.1, // 10% edge refraction boundary
    blur: 3, // background blur
    saturate: 1.5, // saturation boost
    fallbackBlur: 8, // fallback blur for unsupported browsers
  }) as React.RefObject<HTMLButtonElement>;

  const clearOptimisticTimer = () => {
    if (optimisticTimerRef.current !== null) {
      window.clearTimeout(optimisticTimerRef.current);
      optimisticTimerRef.current = null;
    }
  };

  const scrollToSection = (targetId: string) => {
    let target: number | HTMLElement | null = null;
    let nextZone: ScrollZone | undefined;

    if (targetId === "home") {
      target = 0;
      nextZone = "hero";
    } else if (targetId === "about") {
      const aboutPin = ScrollTrigger.getById("about-pin");
      target = aboutPin
        ? Math.ceil(aboutPin.start)
        : document.getElementById("about-section");
      nextZone = "about";
    } else if (targetId === "projects") {
      const horizontalSt = ScrollTrigger.getById("projects-horizontal");
      target = horizontalSt
        ? Math.ceil(horizontalSt.start)
        : document.getElementById("projects-section");
      nextZone = "projects";
    } else if (targetId === "contact") {
      target = document.getElementById("contact-section");
      nextZone = "contact";
    }

    if (
      target === null ||
      (typeof target === "number" && !Number.isFinite(target))
    ) {
      return;
    }

    if (nextZone) {
      setOptimisticZone(nextZone);
      clearOptimisticTimer();
      optimisticTimerRef.current = window.setTimeout(() => {
        optimisticTimerRef.current = null;
        setOptimisticZone(null);
      }, 1300);
    }

    scrollToTarget(
      target,
      {
        onComplete: () => {
          clearOptimisticTimer();
          setOptimisticZone(null);
        },
      },
      nextZone,
    );
  };

  return (
    <header className="fixed top-0 left-0 z-[999] w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        {/* Logo */}
        <Link
          href="/"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("home");
          }}
          className="inline-flex min-h-[44px] items-center rounded-md text-2xl font-black tracking-tight text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          SACHIN
        </Link>

        {/* Gooey Nav */}
        <GooeyNav
          items={navItems}
          activeIndex={activeIndex}
          onChange={(index) => {
            const item = NAV_ITEMS[index];
            if (item) scrollToSection(item.targetId);
          }}
          theme={resolved.theme}
          color={resolved.color}
          activeTextColor={resolved.activeTextColor}
          colors={resolved.colors}
          size={resolved.size}
          particleCount={resolved.particleCount}
          spread={resolved.spread}
          animationTime={resolved.animationTime}
          timeVariance={resolved.timeVariance}
          gooeyness={resolved.gooeyness}
          wobble={resolved.wobble}
          frame={resolved.frame}
          hoverEffect={resolved.hoverEffect}
          className="hidden md:inline-flex"
        />

        {/* CTA */}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => scrollToSection("contact")}
          className="min-h-[44px] rounded-full border border-white/10 bg-gradient-to-b from-white/10 to-white/5 px-6 py-2 text-sm font-semibold text-white shadow-[0_4px_24px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-4px_10px_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.12)] transition duration-300 hover:scale-105 hover:from-white/15 hover:to-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-95"
        >
          Let&apos;s Talk
        </button>
      </div>
    </header>
  );
}
