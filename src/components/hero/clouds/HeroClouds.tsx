// src/components/hero/clouds/HeroClouds.tsx
"use client";

import { motion } from "framer-motion";
import HeroCloudsSvg from "./svg/hero-clouds.svg";
import { useNormalizedParallax } from "./useNormalizedParallax";

type HeroCloudsProps = {
  placement?: "bottom" | "top";
  active?: boolean;
};

export default function HeroClouds({
  placement = "bottom",
  active = true,
}: HeroCloudsProps) {
  const { x, y } = useNormalizedParallax({
    maxX: 24,
    maxY: 12,
    active,
    stiffness: 45,
    damping: 18,
    mass: 1,
  });

  // Natural SVG viewBox is 2478x950 (~2.61:1).
  // Keep explicit width/height override so it scales cleanly under both Turbopack and Webpack.
  const isTop = placement === "top";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <div
        className={`absolute left-1/2 w-[122vw] max-w-[3200px] min-w-[1040px] -translate-x-1/2 ${
          isTop
            ? "top-0 -translate-y-[74%] sm:-translate-y-[70%] lg:-translate-y-[85%]"
            : "bottom-0 translate-y-[32%] sm:translate-y-[28%] lg:translate-y-[28%]"
        }`}
      >
        <motion.div style={{ x, y }} className="w-full will-change-transform">
          <HeroCloudsSvg
            width="100%"
            height="auto"
            className="block h-auto w-full text-[#19202F] opacity-100 mix-blend-normal"
          />
        </motion.div>
      </div>
    </div>
  );
}
