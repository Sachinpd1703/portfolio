// src/components/contact/scene/ContactFormCard.tsx
"use client";

import type { FormEvent, RefObject } from "react";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";

export interface ContactFormCardProps {
  fireRgb: string;
  isTyping: boolean;
  message: string;
  messagePlaceholder: string;
  status: "idle" | "sending" | "sent" | "error";
  sendButtonRef: RefObject<HTMLButtonElement | null>;
  messageRef: RefObject<HTMLTextAreaElement | null>;
  onMessageChange: (value: string) => void;
  onTypingPulse: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

const inputBaseClass =
  "w-full rounded-2xl border border-white/15 bg-[#080d24]/55 px-4 py-3 text-sm text-white placeholder:text-slate-300/65 outline-none transition duration-200 focus:border-[rgb(var(--camp-fire-rgb))] focus:bg-[#080d24]/75 focus:ring-2 focus:ring-[rgb(var(--camp-fire-rgb)/0.35)] sm:text-base";

export function ContactFormCard({
  fireRgb,
  isTyping,
  message,
  messagePlaceholder,
  status,
  sendButtonRef,
  messageRef,
  onMessageChange,
  onTypingPulse,
  onSubmit,
}: ContactFormCardProps) {
  const glassCardRef = useLiquidGlass({
    scale: -85,
    chroma: 4,
    border: 0.055,
    mapBlur: 12,
    blur: 6,
    saturate: 1.35,
    fallbackBlur: 16,
    glassShadow: true,
  }) as RefObject<HTMLDivElement>;

  return (
    <div
      className="pointer-events-auto relative w-full rounded-[2rem] p-[1.5px] transition-shadow duration-500"
      style={
        {
          "--camp-fire-rgb": fireRgb,
          background: `linear-gradient(135deg, rgb(${fireRgb} / 0.92) 0%, rgba(120, 155, 255, 0.55) 55%, rgba(59, 91, 219, 0.85) 100%)`,
          boxShadow: isTyping
            ? `0 0 42px rgb(${fireRgb} / 0.36), 0 18px 48px rgba(4, 7, 22, 0.55)`
            : `0 0 26px rgb(${fireRgb} / 0.22), 0 18px 48px rgba(4, 7, 22, 0.5)`,
        } as React.CSSProperties
      }
    >
      <div
        ref={glassCardRef}
        className="relative overflow-hidden rounded-[calc(2rem-1.5px)] bg-[#0b1130]/75 p-5 sm:p-7"
      >
        {/* Subtle campfire warm-left bounce light inside the glass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -left-16 h-56 w-56 rounded-full opacity-25 blur-2xl transition-colors duration-500"
          style={{ background: `rgb(${fireRgb})` }}
        />

        <form
          onSubmit={onSubmit}
          onInput={onTypingPulse}
          className="relative z-10 space-y-3.5 sm:space-y-4"
        >
          <label className="block">
            <span className="sr-only">Your Name</span>
            <input
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your Name"
              className={inputBaseClass}
            />
          </label>

          <label className="block">
            <span className="sr-only">Your Email</span>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Your Email"
              className={inputBaseClass}
            />
          </label>

          <label className="block">
            <span className="sr-only">Your Message</span>
            <textarea
              ref={messageRef}
              name="message"
              required
              rows={5}
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder={messagePlaceholder}
              className={`${inputBaseClass} resize-y min-h-[120px]`}
            />
          </label>

          {/* Spam honeypot */}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
          />

          <button
            ref={sendButtonRef}
            type="submit"
            disabled={status === "sending"}
            className="w-full cursor-pointer rounded-full border-2 py-3 text-base font-bold tracking-wide text-amber-200 transition duration-200 hover:brightness-125 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-65 sm:text-lg"
            style={{
              borderColor: `rgb(${fireRgb})`,
              backgroundColor: "rgba(25, 31, 98, 0.88)",
              boxShadow: `0 0 22px rgb(${fireRgb} / 0.25)`,
            }}
          >
            {status === "sending" ? "Sending..." : "Send Message"}
          </button>

          <p
            role="status"
            aria-live="polite"
            className="min-h-5 text-center text-xs text-indigo-100/85 sm:text-sm"
          >
            {status === "sent" &&
              "Sent! Watch your lantern float up into the stars."}
            {status === "error" &&
              "Something went wrong. Please try again in a moment."}
          </p>
        </form>
      </div>
    </div>
  );
}
