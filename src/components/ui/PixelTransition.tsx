// src/components/ui/PixelTransition.tsx
"use client";

const TILE_COUNT = 96;

function getTileColorClass(index: number): string {
  const hash = (index * 37 + 13) % 100;
  if (hash < 8) return "bg-[#22d3ee]";
  if (hash < 45) return "bg-[#0f2854]";
  return "bg-[#1d4ed8]";
}

export default function PixelTransition() {
  return (
    <div
      id="pixel-transition"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[850] grid grid-cols-12 grid-rows-8"
    >
      {Array.from({ length: TILE_COUNT }, (_, index) => (
        <div
          key={index}
          className={`pixel-tile pointer-events-none opacity-0 [transform:scale(0.4)] will-change-[transform,opacity] ${getTileColorClass(index)}`}
        />
      ))}
    </div>
  );
}
