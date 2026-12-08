// src/components/contact/scene/ContactScene.tsx
"use client";

import Image from "next/image";
import { Capriola } from "next/font/google";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { AmbientFireflies, CampFireflies } from "./CampFireflies";
import { CampRiverCanvas } from "./CampRiverCanvas";
import { CampStarField, type CampStarFieldHandle } from "./CampStarField";
import { Campfire, type FireIntensity } from "./Campfire";
import { ContactFormCard } from "./ContactFormCard";
import { useCampParallax } from "./useCampParallax";

const capriola = Capriola({ weight: "400", subsets: ["latin"] });

const FIRE_RGB = "255 140 50";
const MESSAGE_PLACEHOLDER = "Tell me about your project...";

const FIRE_CYCLE: Record<FireIntensity, FireIntensity> = {
  cozy: "roaring",
  roaring: "embers",
  embers: "cozy",
  burst: "cozy",
};

const FIRE_GLOW_ALPHA: Record<FireIntensity, number> = {
  embers: 0.16,
  cozy: 0.34,
  roaring: 0.48,
  burst: 0.62,
};

interface SkyLanternFlight {
  sx: number;
  sy: number;
  ex: number;
  ey: number;
}

interface ForestPine {
  posClass: string;
  widthClass: string;
  opacityClass: string;
  bottomClass: string;
}

/**
 * Staggered pine silhouettes spanning full viewport width (-6%..106% bleed),
 * denser on the outer wings and behind the tent while keeping the campfire sky open.
 */
const FOREST_PINES: ForestPine[] = [
  // Left dense wing
  {
    posClass: "left-[0%]",
    bottomClass: "bottom-[8%]",
    widthClass: "w-[clamp(120px,13.5vw,280px)]",
    opacityClass: "opacity-80 brightness-75",
  },
  {
    posClass: "left-[6.5%]",
    bottomClass: "bottom-[10%]",
    widthClass: "w-[clamp(96px,10.5vw,215px)]",
    opacityClass: "opacity-65 brightness-75",
  },
  {
    posClass: "left-[13%]",
    bottomClass: "bottom-[11%]",
    widthClass: "w-[clamp(76px,8vw,165px)] hidden sm:block",
    opacityClass: "opacity-45 brightness-75",
  },
  {
    posClass: "left-[19%]",
    bottomClass: "bottom-[12%]",
    widthClass: "w-[clamp(62px,6.2vw,130px)] hidden md:block",
    opacityClass: "opacity-35 brightness-75",
  },
  // Mid-center pines behind the tent
  {
    posClass: "left-[45%]",
    bottomClass: "bottom-[12%]",
    widthClass: "w-[clamp(72px,7.2vw,150px)] hidden sm:block",
    opacityClass: "opacity-45 brightness-75",
  },
  {
    posClass: "left-[51%]",
    bottomClass: "bottom-[11%]",
    widthClass: "w-[clamp(90px,9.2vw,190px)]",
    opacityClass: "opacity-60 brightness-75",
  },
  {
    posClass: "left-[58.5%]",
    bottomClass: "bottom-[12%]",
    widthClass: "w-[clamp(78px,7.8vw,165px)] hidden sm:block",
    opacityClass: "opacity-48 brightness-75",
  },
  {
    posClass: "left-[65.5%]",
    bottomClass: "bottom-[13%]",
    widthClass: "w-[clamp(60px,6vw,128px)] hidden md:block",
    opacityClass: "opacity-35 brightness-75",
  },
  // Right dense wing (frames behind the glass form card up to 4K/ultrawide)
  {
    posClass: "left-[72%]",
    bottomClass: "bottom-[11%]",
    widthClass: "w-[clamp(82px,8.2vw,175px)] hidden md:block",
    opacityClass: "opacity-45 brightness-75",
  },
  {
    posClass: "right-[14%]",
    bottomClass: "bottom-[10%]",
    widthClass: "w-[clamp(96px,9.8vw,205px)] hidden sm:block",
    opacityClass: "opacity-58 brightness-75",
  },
  {
    posClass: "right-[6.5%]",
    bottomClass: "bottom-[9%]",
    widthClass: "w-[clamp(112px,11.5vw,245px)]",
    opacityClass: "opacity-70 brightness-75",
  },
  {
    posClass: "right-[-0.5%]",
    bottomClass: "bottom-[8%]",
    widthClass: "w-[clamp(132px,14.5vw,300px)]",
    opacityClass: "opacity-85 brightness-75",
  },
];

export default function ContactScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const starFieldRef = useRef<CampStarFieldHandle>(null);
  const sendButtonRef = useRef<HTMLButtonElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const lanternElRef = useRef<HTMLDivElement>(null);
  const fireAnchorRef = useRef<HTMLDivElement>(null);
  const reedSwayRef = useRef<HTMLDivElement>(null);
  const leftReedSwayRef = useRef<HTMLDivElement>(null);

  const typingTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const rabbitTimerRef = useRef<number | null>(null);

  const [isActive, setIsActive] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [baseFireIntensity, setBaseFireIntensity] =
    useState<FireIntensity>("cozy");
  const [isTyping, setIsTyping] = useState(false);
  const [isBursting, setIsBursting] = useState(false);
  const [lanternLit, setLanternLit] = useState(true);
  const [rabbitHopping, setRabbitHopping] = useState(false);

  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [toast, setToast] = useState("");
  const [lanternFlight, setLanternFlight] = useState<SkyLanternFlight | null>(
    null,
  );

  const effectiveFireIntensity: FireIntensity = isBursting
    ? "burst"
    : isTyping
      ? "roaring"
      : baseFireIntensity;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (rabbitTimerRef.current !== null) {
        window.clearTimeout(rabbitTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast("");
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const { layerRefs, smoothedNormRef, clientPointerRef } = useCampParallax({
    active: isActive,
    reduced: prefersReducedMotion,
  });

  const [skyLayerRef, forestLayerRef, campLayerRef, foregroundLayerRef] =
    layerRefs;

  // Gentle cursor-coupled wind sway for foreground reeds and foliage
  useEffect(() => {
    if (prefersReducedMotion) {
      if (reedSwayRef.current) reedSwayRef.current.style.transform = "rotate(0deg)";
      if (leftReedSwayRef.current)
        leftReedSwayRef.current.style.transform = "rotate(0deg)";
      return;
    }

    if (!isActive) return;

    let rafId = 0;
    const loop = (now: number) => {
      const windX = smoothedNormRef.current?.x ?? 0;
      const swayRight = Math.sin(now * 0.0014) * 1.4 + windX * 2.8;
      const swayLeft = Math.sin(now * 0.0012 + 1.2) * 1.2 + windX * 2.2;

      if (reedSwayRef.current) {
        reedSwayRef.current.style.transform = `rotate(${swayRight.toFixed(2)}deg)`;
      }
      if (leftReedSwayRef.current) {
        leftReedSwayRef.current.style.transform = `rotate(${swayLeft.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, prefersReducedMotion, smoothedNormRef]);

  // Animate the sent-message sky lantern up into the night sky, then pin a star
  useEffect(() => {
    const el = lanternElRef.current;
    if (!lanternFlight || !el) return;

    const { sx, sy, ex, ey } = lanternFlight;
    const at = (x: number, y: number, scale: number) =>
      `translate3d(${x - 16}px, ${y - 20}px, 0) scale(${scale})`;

    const anim = el.animate(
      [
        { transform: at(sx, sy, 1), opacity: 0 },
        { transform: at(sx, sy - 34, 1), opacity: 1, offset: 0.12 },
        { transform: at(ex, ey, 0.32), opacity: 1, offset: 0.9 },
        { transform: at(ex, ey, 0.28), opacity: 0 },
      ],
      { duration: 4000, easing: "ease-in-out", fill: "forwards" },
    );

    anim.onfinish = () => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (rect) {
        starFieldRef.current?.addStar(rect.left + ex, rect.top + ey);
      }
      setLanternFlight(null);
    };

    return () => anim.cancel();
  }, [lanternFlight]);

  const handleSkyClick = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a, form, input, textarea, label")) return;
    // Ignore lower river & bank zone so water clicks trigger ripples cleanly
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect && e.clientY > rect.bottom - rect.height * 0.2) return;
    starFieldRef.current?.shoot();
  };

  const triggerRabbitHop = () => {
    if (prefersReducedMotion) return;
    setRabbitHopping(true);
    if (rabbitTimerRef.current !== null) {
      window.clearTimeout(rabbitTimerRef.current);
    }
    rabbitTimerRef.current = window.setTimeout(() => {
      setRabbitHopping(false);
      rabbitTimerRef.current = null;
    }, 520);
  };

  const cycleFire = () => {
    setBaseFireIntensity((prev) => FIRE_CYCLE[prev]);
  };

  const handleTypingPulse = () => {
    if (isBursting) return;
    setIsTyping(true);
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      typingTimerRef.current = null;
    }, 1400);
  };

  const launchSkyLantern = () => {
    const section = sectionRef.current;
    const btn = sendButtonRef.current;
    if (!section || !btn) return;

    const sectionRect = section.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const ex = sectionRect.width * (0.16 + Math.random() * 0.66);
    const ey = sectionRect.height * (0.09 + Math.random() * 0.14);

    if (prefersReducedMotion) {
      starFieldRef.current?.addStar(sectionRect.left + ex, sectionRect.top + ey);
      return;
    }

    setLanternFlight({
      sx: btnRect.left - sectionRect.left + btnRect.width / 2,
      sy: btnRect.top - sectionRect.top + btnRect.height / 2,
      ex,
      ey,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const data = new FormData(form);
    if (String(data.get("website") ?? "").trim() !== "") return;

    setStatus("sending");
    setIsBursting(true);

    try {
      const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.get("name"),
            email: data.get("email"),
            message,
          }),
        });
        if (!res.ok) throw new Error("Contact submission failed");
      } else {
        // Simulated delivery delay until a backend/Formspree endpoint is configured
        await new Promise((resolve) => window.setTimeout(resolve, 450));
      }

      form.reset();
      setMessage("");
      setStatus("sent");
      launchSkyLantern();

      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      burstTimerRef.current = window.setTimeout(() => {
        setIsBursting(false);
        burstTimerRef.current = null;
      }, 3200);
    } catch {
      setStatus("error");
      setIsBursting(false);
    }
  };

  return (
    <section
      id="contact-section"
      ref={sectionRef}
      onClick={handleSkyClick}
      aria-label="Contact section"
      className="relative z-30 isolate flex min-h-svh w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#040716] via-[#0b1338] to-[#161c3f] text-white select-none"
    >
      {/* Layer 0: Deep midnight sky, twinkling stars, constellations & shooting stars */}
      <div
        ref={skyLayerRef}
        className="pointer-events-none absolute -inset-x-[6%] -top-[3%] -bottom-[3%] will-change-transform"
        aria-hidden="true"
      >
        <CampStarField
          ref={starFieldRef}
          active={isActive}
          reduced={prefersReducedMotion}
          clientPointerRef={clientPointerRef}
        />
      </div>

      {/* Layer 1: Dense multi-layered midnight forest + misty canopy hills */}
      <div
        ref={forestLayerRef}
        className="pointer-events-none absolute -inset-x-[6%] -top-[2%] -bottom-[3%] will-change-transform"
        aria-hidden="true"
      >
        {/* Distant misty forest canopy silhouettes */}
        <svg
          viewBox="0 0 1920 320"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[28%] min-h-[155px] w-full max-h-[320px]"
        >
          <path
            d="M0 135 C120 72 240 88 350 138 C465 182 590 120 730 148 C870 176 995 104 1140 124 C1285 144 1410 88 1560 112 C1700 134 1815 74 1920 96 L1920 320 L0 320 Z"
            fill="#0d1534"
            opacity="0.72"
          />
          <path
            d="M0 165 C150 118 290 140 430 172 C580 202 740 164 900 180 C1060 194 1220 138 1390 162 C1560 184 1740 132 1920 150 L1920 320 L0 320 Z"
            fill="#0a1029"
            opacity="0.92"
          />
        </svg>

        {/* Dense staggered pine treeline */}
        {FOREST_PINES.map((pine, idx) => (
          <Image
            key={idx}
            src="/camp/tree.svg"
            alt=""
            width={200}
            height={307}
            unoptimized
            className={`absolute ${pine.bottomClass} ${pine.posClass} ${pine.widthClass} ${pine.opacityClass}`}
          />
        ))}
      </div>

      {/* Layer 2: Unified ground plane + locked 16:10 campsite clearing */}
      <div
        ref={campLayerRef}
        className="pointer-events-none absolute -inset-x-[6%] -top-[2%] -bottom-[3%] will-change-transform"
      >
        {/* Full-width clearing ground band */}
        <svg
          viewBox="0 0 1920 240"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[16%] min-h-[96px] w-full max-h-[195px]"
          aria-hidden="true"
        >
          <path
            d="M0 78 C220 48 480 86 780 96 C1090 106 1440 82 1920 74 L1920 240 L0 240 Z"
            fill="#121936"
          />
          <path
            d="M0 78 C220 48 480 86 780 96 C1090 106 1440 82 1920 74"
            fill="none"
            stroke="#24305a"
            strokeWidth="2.5"
            opacity="0.6"
          />
        </svg>

        <div className="relative mx-auto h-full w-full max-w-[1620px]">
          <div className="absolute bottom-[74px] left-1/2 aspect-[16/10] w-[min(94vw,540px)] -translate-x-1/2 sm:bottom-[clamp(66px,8.6vh,114px)] lg:left-[1%] lg:w-[min(55vw,calc(62vh*1.6),960px)] lg:translate-x-0">
            {/* Shared clearing ground mat under log, campfire, lantern & tent entrance */}
            <div
              aria-hidden="true"
              className="absolute bottom-[2%] left-[5%] h-[19%] w-[74%] rounded-[50%] transition-opacity duration-500"
              style={{
                background:
                  "radial-gradient(ellipse at 42% 55%, rgba(72, 62, 76, 0.58) 0%, rgba(30, 38, 68, 0.55) 56%, rgba(18, 25, 54, 0) 78%)",
              }}
            />

            {/* Midground trees framing the clearing closely */}
            <Image
              src="/camp/tree.svg"
              alt=""
              width={200}
              height={307}
              unoptimized
              className="absolute bottom-[13%] left-[-4%] w-[24%] opacity-90"
            />
            <Image
              src="/camp/tree.svg"
              alt=""
              width={200}
              height={307}
              unoptimized
              className="absolute bottom-[16%] left-[55%] w-[18%] opacity-75"
            />

            {/* Tent + warm entrance light */}
            <div
              aria-hidden="true"
              className="absolute bottom-[8%] left-[44%] aspect-square w-[32%] rounded-full mix-blend-screen transition-opacity duration-500"
              style={{
                opacity: lanternLit ? 0.85 : 0.4,
                background:
                  "radial-gradient(circle, rgba(254, 215, 110, 0.28) 0%, transparent 65%)",
              }}
            />
            <Image
              src="/camp/tent.svg"
              alt="Camp tent"
              width={207}
              height={124}
              unoptimized
              className="absolute bottom-[11%] left-[41%] w-[43%] drop-shadow-[0_12px_20px_rgba(4,7,22,0.68)]"
            />

            {/* Ambient firelight halo across log, clearing & tent front */}
            <div
              aria-hidden="true"
              className="absolute bottom-[-12%] left-[37%] aspect-square w-[68%] -translate-x-1/2 rounded-full mix-blend-screen transition-all duration-500"
              style={{
                background: `radial-gradient(circle, rgb(${FIRE_RGB} / ${FIRE_GLOW_ALPHA[effectiveFireIntensity]}) 0%, transparent 66%)`,
              }}
            />

            {/* Wooden log + contact shadow */}
            <div
              aria-hidden="true"
              className="absolute bottom-[9%] left-[7%] h-[4.5%] w-[24%] rounded-full bg-[#050714]/75 blur-[5px]"
            />
            <Image
              src="/camp/wooden-log.svg"
              alt="Wooden log seat"
              width={201}
              height={64}
              unoptimized
              className="absolute bottom-[10%] left-[6%] w-[26%]"
            />

            {/* Reserved Character Slot (Step 4) */}
            <div
              data-character-slot="sitting-character"
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[16%] left-[10%] z-20 aspect-[720/1070] w-[16%]"
            />

            {/* Interactive Campfire using camp-fire-wood.svg */}
            <div
              ref={fireAnchorRef}
              className="pointer-events-auto absolute bottom-[9%] left-[29%] z-20 w-[16.5%]"
            >
              <Campfire
                intensity={effectiveFireIntensity}
                fireRgb={FIRE_RGB}
                active={isActive}
                reduced={prefersReducedMotion}
                smoothedNormRef={smoothedNormRef}
                onToggle={cycleFire}
              />
            </div>

            {/* Interactive Lantern positioned right in front of the tent entrance */}
            <div
              aria-hidden="true"
              className="absolute bottom-[6.8%] left-[56%] h-[3%] w-[6.6%] rounded-full bg-[#050714]/80 blur-[4px]"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-[1.5%] left-[50.5%] aspect-square w-[17%] rounded-full mix-blend-screen transition-opacity duration-500"
              style={{
                opacity: lanternLit ? 1 : 0.14,
                background:
                  "radial-gradient(circle, rgba(254, 216, 108, 0.46) 0%, transparent 64%)",
              }}
            />
            <button
              type="button"
              onClick={() => setLanternLit((lit) => !lit)}
              aria-pressed={lanternLit}
              aria-label={
                lanternLit
                  ? "Lantern is lit. Click to dim lantern."
                  : "Lantern is dimmed. Click to light lantern."
              }
              className="pointer-events-auto absolute bottom-[7.5%] left-[56%] z-20 w-[6.2%] cursor-pointer rounded-xl transition duration-300 hover:scale-[1.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200"
              style={{
                filter: lanternLit
                  ? "drop-shadow(0 0 12px rgba(254, 215, 110, 0.4))"
                  : "brightness(0.55) saturate(0.65)",
              }}
            >
              <Image
                src="/camp/lantern.svg"
                alt=""
                width={201}
                height={357}
                unoptimized
                className="block h-auto w-full"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Layer 3A: Interactive Center River Pond + Campfire Reflection + Waterfall Lip */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[17%] min-h-[90px] max-h-[172px]"
        aria-hidden="true"
      >
        <CampRiverCanvas
          active={isActive}
          reduced={prefersReducedMotion}
          fireRgb={FIRE_RGB}
          fireIntensity={effectiveFireIntensity}
          fireAnchorRef={fireAnchorRef}
        />
      </div>

      {/* Layer 3B: Foreground Riverbank Rocks, Spiky Reeds & Ambient Right-Bank Fireflies */}
      <div
        ref={foregroundLayerRef}
        className="pointer-events-none absolute -inset-x-[4%] -bottom-[18px] z-10 h-[34%] min-h-[190px] max-h-[340px] pb-[18px] will-change-transform"
        aria-hidden="true"
      >
        <div className="relative mx-auto h-full w-full max-w-[1680px]">
          {/* Left bank reeds peeking beside the mossy boulder */}
          <div
            ref={leftReedSwayRef}
            style={{ transformOrigin: "30% 100%" }}
            className="absolute bottom-0 left-[-4%] w-[clamp(140px,19vw,295px)] opacity-90 sm:left-[-2%]"
          >
            <Image
              src="/camp/black-spike-grass.svg"
              alt=""
              width={1140}
              height={1158}
              unoptimized
              className="block h-auto w-full -scale-x-100 brightness-90"
            />
          </div>

          {/* Left mossy boulder framing social fireflies */}
          <Image
            src="/camp/left-rock.svg"
            alt=""
            width={730}
            height={457}
            unoptimized
            className="absolute bottom-0 left-[-2%] w-[clamp(175px,34vw,430px)] drop-shadow-[0_-6px_18px_rgba(4,7,22,0.55)] sm:left-[-1%] sm:w-[clamp(235px,26vw,445px)]"
          />

          {/* Left shoreline pebbles */}
          <Image
            src="/camp/small-rock.svg"
            alt=""
            width={44}
            height={22}
            unoptimized
            className="absolute bottom-[16px] left-[22%] w-[clamp(24px,2.5vw,42px)] opacity-90 sm:left-[23.5%]"
          />
          <Image
            src="/camp/small-rock.svg"
            alt=""
            width={44}
            height={22}
            unoptimized
            className="absolute bottom-[32px] left-[28%] hidden w-[clamp(18px,1.8vw,30px)] opacity-75 sm:block"
          />

          {/* Right shoreline stones & right bank mossy boulder */}
          <Image
            src="/camp/small-rock.svg"
            alt=""
            width={44}
            height={22}
            unoptimized
            className="absolute right-[28%] bottom-[30px] hidden w-[clamp(20px,1.9vw,34px)] opacity-80 sm:block"
          />
          <Image
            src="/camp/medium-rock.svg"
            alt=""
            width={274}
            height={131}
            unoptimized
            className="absolute right-[20%] bottom-[6px] w-[clamp(58px,6.8vw,116px)] opacity-95 drop-shadow-[0_4px_10px_rgba(4,7,22,0.65)] sm:right-[21.5%]"
          />

          {/* Right spiky ferns / branch silhouette framing below & behind form card */}
          <div
            ref={reedSwayRef}
            style={{ transformOrigin: "78% 100%" }}
            className="absolute right-[-3%] bottom-0 w-[clamp(165px,23vw,365px)] opacity-95 sm:right-[-1%]"
          >
            <Image
              src="/camp/black-spike-grass.svg"
              alt=""
              width={1140}
              height={1158}
              unoptimized
              className="block h-auto w-full"
            />
          </div>

          <Image
            src="/camp/right-rock.svg"
            alt=""
            width={730}
            height={389}
            unoptimized
            className="absolute right-[-2%] bottom-0 w-[clamp(170px,33vw,405px)] drop-shadow-[0_-6px_18px_rgba(4,7,22,0.58)] sm:right-[-1%] sm:w-[clamp(230px,25.5vw,430px)]"
          />

          {/* Decorative ambient fireflies drifting gently over the right bushes */}
          <div className="absolute right-[4%] bottom-[12%] h-[48%] w-[24%] min-w-[130px] max-w-[340px]">
            <AmbientFireflies
              active={isActive}
              reduced={prefersReducedMotion}
            />
          </div>
        </div>
      </div>

      {/* Interactive Rabbit perched atop the right mossy bank (clear of form inputs) */}
      <button
        type="button"
        onMouseEnter={triggerRabbitHop}
        onClick={triggerRabbitHop}
        aria-label="Curious campfire rabbit"
        className="pointer-events-auto absolute right-[clamp(18px,5.2vw,96px)] bottom-[clamp(44px,6.4vh,72px)] z-20 w-[clamp(54px,6vw,98px)] cursor-pointer rounded-full outline-none transition-transform duration-300 focus-visible:ring-2 focus-visible:ring-amber-200 sm:bottom-[clamp(56px,7.8vh,104px)]"
        style={{
          transform: rabbitHopping
            ? "translate3d(0, -10px, 0) rotate(-4deg) scale(1.04)"
            : "translate3d(0, 0, 0) rotate(0deg) scale(1)",
        }}
      >
        <Image
          src="/camp/rabit.svg"
          alt=""
          width={1045}
          height={1045}
          unoptimized
          className="block h-auto w-full drop-shadow-[0_6px_14px_rgba(4,7,22,0.72)]"
        />
      </button>

      {/* Foreground Content Frame (clean sky on left; liquid-glass form on right above bank) */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1620px] flex-1 flex-col px-6 pt-24 pb-[calc(min(64vw,370px)+48px)] sm:px-10 sm:pb-[min(64vw,370px)] md:pt-28 lg:pb-24">
        <div className="text-center">
          <h2
            className={`${capriola.className} text-4xl tracking-normal drop-shadow-[0_0_24px_rgba(255,255,255,0.22)] sm:text-5xl md:text-6xl`}
          >
            Get in touch
          </h2>
        </div>

        {/* Open night sky on the left + Liquid-Glass Form Card on the right */}
        <div className="mt-8 flex flex-1 items-start justify-center lg:mt-6 lg:-translate-y-4 lg:items-center lg:justify-end">
          <div className="w-full max-w-md">
            <ContactFormCard
              fireRgb={FIRE_RGB}
              isTyping={isTyping || isBursting}
              message={message}
              messagePlaceholder={MESSAGE_PLACEHOLDER}
              status={status}
              sendButtonRef={sendButtonRef}
              messageRef={messageRef}
              onMessageChange={setMessage}
              onTypingPulse={handleTypingPulse}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>

      {/* Firefly Social Links & Copy Toast (hovering over bottom-left mossy rock) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 mx-auto flex max-w-[1620px] flex-col items-start gap-1.5 px-4 sm:bottom-4 sm:px-8">
        {toast && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-full border border-amber-200/25 bg-[#0b1230]/90 px-3.5 py-1 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-md sm:text-sm"
          >
            {toast}
          </p>
        )}
        <CampFireflies
          clientPointerRef={clientPointerRef}
          active={isActive}
          reduced={prefersReducedMotion}
          onToast={showToast}
        />
      </div>

      {/* Sky Lantern Flight (sent message drifts up and turns into a glowing star) */}
      {lanternFlight && (
        <div
          ref={lanternElRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-30 opacity-0"
        >
          <svg
            width="32"
            height="40"
            viewBox="0 0 32 40"
            style={{ filter: "drop-shadow(0 0 12px rgba(255, 190, 90, 0.9))" }}
          >
            <path d="M6 8Q16 0 26 8L28 30Q16 38 4 30Z" fill="#ffb347" />
            <ellipse cx="16" cy="22" rx="6" ry="9" fill="#fff3c4" />
          </svg>
        </div>
      )}
    </section>
  );
}
