// src/components/hero/HeroContent.tsx
"use client";

import { motion } from "framer-motion";

export function HeroLeftContent() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 1,
        ease: "easeOut",
      }}
      className="absolute top-[22%] left-[6%] z-50 -translate-y-1/2 sm:left-[8%] md:top-1/4 lg:left-[10%]"
    >
      <p className="text-[clamp(1.25rem,2.2vw,2.25rem)] leading-tight font-light text-white">
        Hey,
      </p>
      <h2 className="text-[clamp(1.85rem,4vw,3.75rem)] leading-tight font-light text-white">
        I&apos;M Sachin
      </h2>
    </motion.div>
  );
}

export function HeroRightContent() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: 0.2,
        duration: 1,
        ease: "easeOut",
      }}
      className="absolute right-[6%] bottom-[16%] z-60 text-right sm:right-[8%] sm:bottom-[14%] lg:right-[10%] lg:bottom-[15%]"
    >
      <p className="text-[clamp(1.1rem,2.1vw,2.25rem)] leading-snug font-light text-white">
        Software Developer
        <br />
        and Full stack developer
      </p>
    </motion.div>
  );
}

export default function HeroContent() {
  return (
    <div className="relative mx-auto flex h-full w-full max-w-7xl items-center justify-center overflow-hidden px-6">
      <HeroLeftContent />
      <HeroRightContent />
    </div>
  );
}
