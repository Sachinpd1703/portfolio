// src/hooks/useLiquidGlass.ts
"use client";

import { useEffect, useRef } from "react";

export interface LiquidGlassOptions {
  /** Refraction strength (negative = magnifies/pulls outward, positive = pinches inward). Default: -112 */
  scale?: number;
  /** RGB chromatic aberration spread between color channels (0 = no prism fringe). Default: 6 */
  chroma?: number;
  /** Edge refraction band thickness as a ratio of the shorter side (0.05–0.15). Default: 0.07 */
  border?: number;
  /** Softness of the displacement edge transition in px (higher = rounder lens curve). Default: 12 */
  mapBlur?: number;
  /** Backdrop frost blur in px applied behind the refraction. Default: 3 */
  blur?: number;
  /** Backdrop color saturation multiplier (1 = normal, 1.5+ = vivid). Default: 1.5 */
  saturate?: number;
  /** Override corner radius in px (null = auto-read from CSS border-radius). Default: null */
  radius?: number | null;
  /** Frosted blur in px for Safari/Firefox where SVG backdrop filters aren't supported. Default: 16 */
  fallbackBlur?: number;
  /** Neutrality of the center area (1 = razor-sharp flat center, 0.93 = subtle whole-card curve). Default: 0.98 */
  centerOpacity?: number;
  /** Optional micro-blur in px after displacement to smooth pixel stepping at high scale (0 = off). Default: 0 */
  displaceBlur?: number;
  /** Resolution multiplier for the displacement canvas (0.5 = 4x faster, 1 = full native px). Default: 0.5 */
  mapScale?: number;
  /** Apply multi-layered 3D glass rim & depth box-shadows automatically. Default: false */
  glassShadow?: boolean;
}

const GLASS_SHADOW = [
  "inset 0 1px 1px rgba(255, 255, 255, 0.45)",
  "inset 0 0 2px 1px rgba(255, 255, 255, 0.25)",
  "inset 0 0 10px 4px rgba(255, 255, 255, 0.12)",
  "0 4px 16px rgba(17, 17, 26, 0.08)",
  "0 8px 24px rgba(17, 17, 26, 0.08)",
  "0 16px 56px rgba(17, 17, 26, 0.08)",
  "inset 0 4px 16px rgba(17, 17, 26, 0.06)",
  "inset 0 8px 24px rgba(17, 17, 26, 0.06)",
].join(", ");

let svgDefs: SVGDefsElement | null = null;
let cachedSupport: boolean | null = null;
let uid = 0;

// Chromium supports SVG filters inside backdrop-filter; Safari and Firefox
// silently ignore them, so we detect support once and cache it.
function isSupportedBrowser(): boolean {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  const ua = navigator.userAgent;
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
  const isFirefox = /Firefox/.test(ua);
  if (isSafari || isFirefox) {
    cachedSupport = false;
    return false;
  }

  if (!CSS.supports("backdrop-filter", "url(#lg)")) {
    cachedSupport = false;
    return false;
  }

  try {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 4;
    const ctx = c.getContext("2d");
    if (!ctx) {
      cachedSupport = false;
      return false;
    }
    ctx.getImageData(0, 0, 1, 1);
    cachedSupport = true;
    return true;
  } catch {
    cachedSupport = false;
    return false;
  }
}

function ensureDefs(): SVGDefsElement {
  if (svgDefs && document.body.contains(svgDefs.ownerSVGElement || null)) {
    return svgDefs;
  }
  const SVG_NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.style.pointerEvents = "none";

  const defs = document.createElementNS(SVG_NS, "defs") as SVGDefsElement;
  svg.appendChild(defs);
  document.body.appendChild(svg);
  svgDefs = defs;
  return defs;
}

// Displacement map (gradient-difference method):
// Red (left->right) encodes X shift; Blue (top->bottom) encodes Y shift.
// A blurred, inset 50%-gray rounded rect neutralizes the center so refraction
// only bends around the edges.
function makeMap(
  w: number,
  h: number,
  radius: number,
  border: number,
  mapBlur: number,
  centerOpacity: number,
  mapScale: number
): string {
  const sw = Math.max(16, Math.round(w * mapScale));
  const sh = Math.max(16, Math.round(h * mapScale));
  const sr = radius * mapScale;
  const sBlur = mapBlur * mapScale;

  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const gx = ctx.createLinearGradient(0, 0, sw, 0);
  gx.addColorStop(0, "rgb(0,0,0)");
  gx.addColorStop(1, "rgb(255,0,0)");
  ctx.fillStyle = gx;
  ctx.fillRect(0, 0, sw, sh);

  const gy = ctx.createLinearGradient(0, 0, 0, sh);
  gy.addColorStop(0, "rgb(0,0,0)");
  gy.addColorStop(1, "rgb(0,0,255)");
  ctx.globalCompositeOperation = "difference";
  ctx.fillStyle = gy;
  ctx.fillRect(0, 0, sw, sh);

  ctx.globalCompositeOperation = "source-over";
  const inset = border * Math.min(sw, sh);
  ctx.filter = `blur(${sBlur}px)`;
  ctx.fillStyle = `rgba(128,128,128,${centerOpacity})`;

  ctx.beginPath();
  const innerRadius = Math.max(sr - inset, 2);
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(inset, inset, sw - inset * 2, sh - inset * 2, innerRadius);
  } else {
    const x = inset;
    const y = inset;
    const width = sw - inset * 2;
    const height = sh - inset * 2;
    ctx.moveTo(x + innerRadius, y);
    ctx.lineTo(x + width - innerRadius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + innerRadius);
    ctx.lineTo(x + width, y + height - innerRadius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - innerRadius, y + height);
    ctx.lineTo(x + innerRadius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - innerRadius);
    ctx.lineTo(x, y + innerRadius);
    ctx.quadraticCurveTo(x, y, x + innerRadius, y);
  }
  ctx.fill();
  ctx.filter = "none";
  return canvas.toDataURL();
}

// Three staggered displacement passes (R, G, B) isolated via feColorMatrix
// and recombined with screen blends to produce the subtle prism rim.
function buildFilter(id: string, scales: number[], displaceBlur: number) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const filter = document.createElementNS(SVG_NS, "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("x", "0");
  filter.setAttribute("y", "0");
  filter.setAttribute("width", "100%");
  filter.setAttribute("height", "100%");
  filter.setAttribute("color-interpolation-filters", "sRGB");

  const feImage = document.createElementNS(SVG_NS, "feImage");
  feImage.setAttribute("x", "0");
  feImage.setAttribute("y", "0");
  feImage.setAttribute("result", "map");
  feImage.setAttribute("preserveAspectRatio", "none");
  filter.appendChild(feImage);

  const keep = [
    "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
    "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
    "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
  ];
  const channels: string[] = [];
  for (let i = 0; i < 3; i++) {
    const disp = document.createElementNS(SVG_NS, "feDisplacementMap");
    disp.setAttribute("in", "SourceGraphic");
    disp.setAttribute("in2", "map");
    disp.setAttribute("scale", String(scales[i]));
    disp.setAttribute("xChannelSelector", "R");
    disp.setAttribute("yChannelSelector", "B");
    disp.setAttribute("result", `d${i}`);
    filter.appendChild(disp);

    const cm = document.createElementNS(SVG_NS, "feColorMatrix");
    cm.setAttribute("in", `d${i}`);
    cm.setAttribute("type", "matrix");
    cm.setAttribute("values", keep[i]);
    cm.setAttribute("result", `c${i}`);
    filter.appendChild(cm);
    channels.push(`c${i}`);
  }

  const blend1 = document.createElementNS(SVG_NS, "feBlend");
  blend1.setAttribute("in", channels[0]);
  blend1.setAttribute("in2", channels[1]);
  blend1.setAttribute("mode", "screen");
  blend1.setAttribute("result", "c01");
  filter.appendChild(blend1);

  const blend2 = document.createElementNS(SVG_NS, "feBlend");
  blend2.setAttribute("in", "c01");
  blend2.setAttribute("in2", channels[2]);
  blend2.setAttribute("mode", "screen");
  if (displaceBlur > 0) {
    blend2.setAttribute("result", "refractOut");
  }
  filter.appendChild(blend2);

  if (displaceBlur > 0) {
    const soft = document.createElementNS(SVG_NS, "feGaussianBlur");
    soft.setAttribute("in", "refractOut");
    soft.setAttribute("stdDeviation", String(displaceBlur));
    filter.appendChild(soft);
  }

  ensureDefs().appendChild(filter);
  return { filter, feImage };
}

function resolveRadius(el: HTMLElement, w: number, h: number, override?: number | null): number {
  if (override != null) return override;
  if (typeof window === "undefined") return 0;
  const raw = window.getComputedStyle(el).borderTopLeftRadius || "0px";
  const v = parseFloat(raw) || 0;
  return raw.trim().endsWith("%") ? (v / 100) * Math.min(w, h) : v;
}

export function useLiquidGlass<T extends HTMLElement = HTMLElement>(
  options: LiquidGlassOptions = {},
  externalRef?: React.RefObject<T | null> | React.MutableRefObject<T | null>
) {
  const {
    scale = -112,
    chroma = 6,
    border = 0.07,
    mapBlur = 12,
    blur = 3,
    saturate = 1.5,
    radius = null,
    fallbackBlur = 16,
    centerOpacity = 0.98,
    displaceBlur = 0,
    mapScale = 0.5,
    glassShadow = false,
  } = options;

  const localRef = useRef<T | null>(null);
  const elementRef = externalRef || localRef;

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    const supported = isSupportedBrowser();

    if (!supported) {
      const frosted = `blur(${fallbackBlur}px) saturate(${saturate})`;
      el.style.backdropFilter = frosted;
      el.style.setProperty("-webkit-backdrop-filter", frosted);
      if (glassShadow) el.style.boxShadow = GLASS_SHADOW;
      el.classList.add("lg-fallback");
      return () => {
        el.style.backdropFilter = "";
        el.style.setProperty("-webkit-backdrop-filter", "");
        if (glassShadow) el.style.boxShadow = "";
        el.classList.remove("lg-fallback");
      };
    }

    const id = `lg-filter-${++uid}`;
    const scales = [scale, scale + chroma, scale + 2 * chroma];
    const parts = buildFilter(id, scales, displaceBlur);

    let lastW = -1;
    let lastH = -1;
    let lastR = -1;

    const refresh = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const r = resolveRadius(el, w, h, radius);
      // Skip regenerating the displacement map if size & radius haven't changed
      if (w === lastW && h === lastH && r === lastR) return;
      lastW = w;
      lastH = h;
      lastR = r;

      parts.feImage.setAttribute(
        "href",
        makeMap(w, h, r, border, mapBlur, centerOpacity, mapScale)
      );
      parts.feImage.setAttribute("width", String(w));
      parts.feImage.setAttribute("height", String(h));
    };

    refresh();
    el.style.backdropFilter = `url(#${id}) blur(${blur}px) saturate(${saturate})`;
    if (glassShadow) el.style.boxShadow = GLASS_SHADOW;

    let animationFrameId: number | null = null;
    const ro = new ResizeObserver(() => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      animationFrameId = requestAnimationFrame(() => {
        refresh();
        animationFrameId = null;
      });
    });

    ro.observe(el);

    return () => {
      ro.disconnect();
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      parts.filter.remove();
      el.style.backdropFilter = "";
      if (glassShadow) el.style.boxShadow = "";
    };
  }, [
    elementRef,
    scale,
    chroma,
    border,
    mapBlur,
    blur,
    saturate,
    radius,
    fallbackBlur,
    centerOpacity,
    displaceBlur,
    mapScale,
    glassShadow,
  ]);

  return elementRef;
}
