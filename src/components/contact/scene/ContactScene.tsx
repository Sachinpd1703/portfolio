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
import { CampStarField, type CampStarFieldHandle } from "./CampStarField";
import { Campfire, type FireIntensity } from "./Campfire";
import { ContactFormCard } from "./ContactFormCard";
import type { CampPoint } from "./useCampParallax";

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

export default function ContactScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const starFieldRef = useRef<CampStarFieldHandle>(null);
  const sendButtonRef = useRef<HTMLButtonElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const lanternElRef = useRef<HTMLDivElement>(null);

  const typingTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [isActive, setIsActive] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [baseFireIntensity, setBaseFireIntensity] =
    useState<FireIntensity>("cozy");
  const [isTyping, setIsTyping] = useState(false);
  const [isBursting, setIsBursting] = useState(false);
  const [lanternLit, setLanternLit] = useState(true);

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

  const smoothedNormRef = useRef<CampPoint>({ x: 0, y: 0 });
  const clientPointerRef = useRef<CampPoint>({ x: -9999, y: -9999 });

  useEffect(() => {
    if (!isActive || prefersReducedMotion) {
      clientPointerRef.current = { x: -9999, y: -9999 };
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      clientPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerLeave = () => {
      clientPointerRef.current = { x: -9999, y: -9999 };
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [isActive, prefersReducedMotion]);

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
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect && e.clientY > rect.bottom - rect.height * 0.2) return;
    starFieldRef.current?.shoot();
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
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <CampStarField
          ref={starFieldRef}
          active={isActive}
          reduced={prefersReducedMotion}
          clientPointerRef={clientPointerRef}
        />
      </div>

      {/* Layer 1: Unified 1920x1080 Stage (exact 100% width anchored bottom-0, no parallax) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute bottom-0 left-1/2 aspect-[16/9] w-full -translate-x-1/2">
          {/* Static composite artwork (forest, mountains, tent, wooden log, campfire wood) */}
          <Image
            src="/camp/Master-Frame.svg"
            alt=""
            fill
            unoptimized
            priority={false}
            className="pointer-events-none object-fill select-none"
          />

          {/* Cropped bottom foreground strip (riverbank, rocks, reeds, rabbit) locked 1:1 */}
          <Image
            src="/camp/forground.webp"
            alt=""
            width={1908}
            height={518}
            unoptimized
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[48%] w-full object-fill select-none"
          />

          {/* Tent entrance warm light */}
          <div
            aria-hidden="true"
            className="absolute bottom-[23%] left-[37%] z-10 aspect-square w-[18%] rounded-full mix-blend-screen transition-opacity duration-500"
            style={{
              opacity: lanternLit ? 0.85 : 0.35,
              background:
                "radial-gradient(circle, rgba(254, 215, 110, 0.28) 0%, transparent 65%)",
            }}
          />

          {/* Ambient firelight halo across log, clearing & tent front */}
          <div
            aria-hidden="true"
            className="absolute bottom-[8%] left-[32%] z-10 aspect-square w-[36%] -translate-x-1/2 rounded-full mix-blend-screen transition-all duration-500"
            style={{
              background: `radial-gradient(circle, rgb(${FIRE_RGB} / ${FIRE_GLOW_ALPHA[effectiveFireIntensity]}) 0%, transparent 66%)`,
            }}
          />

          {/* Reserved Sitting Character Slot over the wooden log */}
          <div
            data-character-slot="sitting-character"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[27.5%] left-[16%] z-20 aspect-[720/1070] w-[8.5%]"
          />

          {/* Interactive Campfire Flame (wood logs are baked into Master-Frame.svg) */}
          <div className="pointer-events-auto absolute bottom-[17.6%] left-[26.7%] z-20 w-[10.7%]">
            <Campfire
              intensity={effectiveFireIntensity}
              fireRgb={FIRE_RGB}
              active={isActive}
              reduced={prefersReducedMotion}
              smoothedNormRef={smoothedNormRef}
              onToggle={cycleFire}
              showWood={false}
            />
          </div>

          {/* Interactive Lantern in front of the tent entrance */}
          <div
            aria-hidden="true"
            className="absolute bottom-[19.8%] left-[44.5%] z-20 h-[1.8%] w-[3.5%] rounded-full bg-[#050714]/80 blur-[4px]"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-[16.5%] left-[41.2%] z-10 aspect-square w-[10%] rounded-full mix-blend-screen transition-opacity duration-500"
            style={{
              opacity: lanternLit ? 1 : 0.14,
              background:
                "radial-gradient(circle, rgba(254, 216, 108, 0.48) 0%, transparent 64%)",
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
            className="pointer-events-auto absolute bottom-[20.5%] left-[44.5%] z-20 w-[3.3%] cursor-pointer rounded-xl transition duration-300 hover:scale-[1.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200"
            style={{
              filter: lanternLit
                ? "drop-shadow(0 0 12px rgba(254, 215, 110, 0.45))"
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

          {/* Ambient fireflies drifting over the left-side rocks and bushes */}
          <div
            aria-hidden="true"
            className="absolute bottom-[6%] left-[1%] z-20 h-[28%] w-[24%]"
          >
            <AmbientFireflies
              side="left"
              active={isActive}
              reduced={prefersReducedMotion}
            />
          </div>

          {/* Ambient fireflies drifting over the right-side rocks and bushes */}
          <div
            aria-hidden="true"
            className="absolute right-[1%] bottom-[6%] z-20 h-[30%] w-[26%]"
          >
            <AmbientFireflies
              side="right"
              active={isActive}
              reduced={prefersReducedMotion}
            />
          </div>
        </div>
      </div>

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
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 mx-auto flex max-w-[1620px] flex-col items-start gap-1.5 px-4 sm:bottom-6 sm:px-8">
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
