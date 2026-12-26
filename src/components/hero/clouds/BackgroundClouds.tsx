// src/components/hero/clouds/BackgroundClouds.tsx
"use client";

import { motion } from "framer-motion";
import BackCloudsSvg from "./svg/back-clouds.svg";
import { useNormalizedParallax } from "./useNormalizedParallax";

type BackgroundCloudsProps = {
  active?: boolean;
};

export default function BackgroundClouds({
  active = true,
}: BackgroundCloudsProps) {
  const { x, y } = useNormalizedParallax({
    maxX: 14,
    maxY: 8,
    active,
    stiffness: 35,
    damping: 20,
    mass: 1,
  });

  // Natural SVG viewBox is 2679x1376 (~1.95:1).
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
    >
      <div className="absolute bottom-0 left-1/2 w-[122vw] max-w-[3200px] min-w-[1040px] -translate-x-1/2 translate-y-[24%] sm:translate-y-[20%] lg:translate-y-[18%]">
        <motion.div style={{ x, y }} className="w-full will-change-transform">
          <BackCloudsSvg
            width="100%"
            height="auto"
            className="block h-auto w-full mix-blend-normal"
          />
        </motion.div>
      </div>
    </div>
  );
}
