'use client';

import Image from 'next/image';
import { Lilita_One, Nunito } from 'next/font/google';
import {
  useCallback, useEffect, useRef, useState,
  type CSSProperties, type FocusEvent, type FormEvent, type PointerEvent,
} from 'react';
import { StarField, type StarFieldHandle } from './StarField';
import { Campfire, type FireMode } from './Campfire';
import { Character, type Mood, type Point } from './Character';
import { Fireflies } from './Fireflies';

const display = Lilita_One({ weight: '400', subsets: ['latin'] });
const body = Nunito({ subsets: ['latin'] });

const NAME = 'Sachin';

const TONES = {
  hire: { label: 'Hire me', icon: '🪵', rgb: '255 140 50', text: `Hi ${NAME}, I’d like to talk about a role on our team. ` },
  freelance: { label: 'Freelance', icon: '🔥', rgb: '255 95 45', text: `Hi ${NAME}, I have a freelance project for you: ` },
  collab: { label: 'Collaborate', icon: '⛺', rgb: '45 212 191', text: `Hi ${NAME}, I’d love to collaborate on ` },
  hi: { label: 'Just say hi', icon: '👋', rgb: '255 205 80', text: `Hey ${NAME}, just stopping by to say hi! ` },
} as const;
type ToneKey = keyof typeof TONES;

const LEVEL: Record<FireMode, number> = { idle: 0.75, typing: 1, burst: 1.7 };

/** Parallax from the --mx / --my vars written by the loop below. */
const par = (d: number): CSSProperties => ({
  transform: `translate3d(calc(var(--mx, 0) * ${d}px), calc(var(--my, 0) * ${d * 0.5}px), 0)`,
  willChange: 'transform',
});

const inputCls =
  'w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-slate-300/70 outline-none transition focus:border-[rgb(var(--fire-rgb))] focus:ring-2 focus:ring-[rgb(var(--fire-rgb)/.45)]';

export default function ContactScene() {
  const root = useRef<HTMLElement>(null);
  const stars = useRef<StarFieldHandle>(null);
  const sendBtn = useRef<HTMLButtonElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);
  const lanternEl = useRef<HTMLDivElement>(null);

  const look = useRef<Point>({ x: 0, y: 0 });
  const pointer = useRef<Point>({ x: -9999, y: -9999 });
  const target = useRef({ x: 0, y: 0 });
  const lastMove = useRef(0);
  const locked = useRef(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTemplate = useRef('');

  const [reduced, setReduced] = useState(false);
  const [active, setActive] = useState(false);
  const [fire, setFireState] = useState<FireMode>('idle');
  const fireRef = useRef<FireMode>('idle');
  const [tone, setTone] = useState<ToneKey>('hire');
  const [mood, setMood] = useState<Mood>('idle');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [toast, setToast] = useState('');
  const [lantern, setLantern] = useState<{ sx: number; sy: number; ex: number; ey: number } | null>(null);

  const setFire = useCallback((m: FireMode) => {
    fireRef.current = m;
    setFireState(m);
  }, []);

  // prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // pause everything when the section is offscreen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // one loop: smoothed parallax (with idle drift for touch) + fire flicker
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced) {
      el.style.setProperty('--flick', '1');
      el.style.setProperty('--mx', '0');
      el.style.setProperty('--my', '0');
      return;
    }
    if (!active) return;
    let raf = 0;
    let mx = 0;
    let my = 0;
    let flick = 1;
    const loop = (now: number) => {
      const idle = now - lastMove.current > 3000;
      const tx = idle ? Math.sin(now / 2600) * 0.5 : target.current.x;
      const ty = idle ? Math.cos(now / 3100) * 0.3 : target.current.y;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      const f = LEVEL[fireRef.current] * (0.9 + 0.1 * Math.sin(now * 0.013) * Math.sin(now * 0.0071) + (Math.random() - 0.5) * 0.06);
      flick += (f - flick) * 0.2;
      el.style.setProperty('--mx', mx.toFixed(3));
      el.style.setProperty('--my', my.toFixed(3));
      el.style.setProperty('--flick', flick.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced]);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    target.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
    lastMove.current = performance.now();
    pointer.current = { x: e.clientX, y: e.clientY };
    if (!locked.current) look.current = pointer.current;
  };

  // character looks at whichever field is focused
  const focusProps = {
    onFocus: (e: FocusEvent<HTMLElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      look.current = { x: r.left + r.width * 0.3, y: r.top + r.height / 2 };
      locked.current = true;
    },
    onBlur: () => {
      locked.current = false;
      look.current = pointer.current;
    },
  };

  const onFormInput = () => {
    if (fireRef.current === 'burst') return;
    setFire('typing');
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setFire('idle'), 1600);
  };

  const pickTone = (key: ToneKey) => {
    setTone(key);
    if (message === '' || message === lastTemplate.current) {
      setMessage(TONES[key].text);
      lastTemplate.current = TONES[key].text;
    }
    msgRef.current?.focus();
  };

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  }, []);

  const launchLantern = () => {
    const el = root.current;
    const btn = sendBtn.current;
    if (!el || !btn) return;
    const rr = el.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const ex = rr.width * (0.15 + Math.random() * 0.7);
    const ey = rr.height * (0.08 + Math.random() * 0.14);
    if (reduced) {
      stars.current?.addStar(rr.left + ex, rr.top + ey);
      return;
    }
    setLantern({ sx: b.left - rr.left + b.width / 2, sy: b.top - rr.top + b.height / 2, ex, ey });
  };

  // sky-lantern flight, then it becomes a star
  useEffect(() => {
    const el = lanternEl.current;
    if (!lantern || !el) return;
    const { sx, sy, ex, ey } = lantern;
    const at = (x: number, y: number, s: number) => `translate(${x - 16}px, ${y - 20}px) scale(${s})`;
    const anim = el.animate(
      [
        { transform: at(sx, sy, 1), opacity: 0 },
        { transform: at(sx, sy - 30, 1), opacity: 1, offset: 0.12 },
        { transform: at(ex, ey, 0.3), opacity: 1, offset: 0.92 },
        { transform: at(ex, ey, 0.3), opacity: 0 },
      ],
      { duration: 4200, easing: 'ease-in', fill: 'forwards' },
    );
    anim.onfinish = () => {
      const rr = root.current?.getBoundingClientRect();
      if (rr) stars.current?.addStar(rr.left + ex, rr.top + ey);
      setLantern(null);
    };
    return () => anim.cancel();
  }, [lantern]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    setFire('burst');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          website: data.get('website'),
          topic: tone,
          message,
        }),
      });
      if (!res.ok) throw new Error('failed');
      form.reset();
      setMessage('');
      lastTemplate.current = '';
      setStatus('sent');
      setMood('wave');
      launchLantern();
      setTimeout(() => {
        setMood('idle');
        setFire('idle');
      }, 3500);
    } catch {
      setStatus('error');
      setFire('idle');
    }
  }

  const rootStyle = { '--fire-rgb': TONES[tone].rgb, '--flick': 1, '--mx': 0, '--my': 0 } as CSSProperties;

  return (
    <section
      id="contact"
      ref={root}
      onPointerMove={onPointerMove}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest('form,button,a,input,textarea,label')) stars.current?.shoot();
      }}
      className={`${body.className} relative isolate flex min-h-svh flex-col overflow-hidden bg-gradient-to-b from-[#050818] via-[#0b1038] to-[#1a1b3d] text-white lg:min-h-[900px]`}
      style={rootStyle}
    >
      {/* sky */}
      <div className="absolute -inset-6" style={par(4)} aria-hidden>
        <StarField ref={stars} active={active} reduced={reduced} />
      </div>

      <h2
        className={`${display.className} relative z-10 px-6 pt-14 text-center text-5xl tracking-wide drop-shadow-[0_0_24px_rgba(255,255,255,.25)] md:text-7xl`}
      >
        Get in touch
      </h2>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-8 px-6 pt-8 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-16 lg:px-10 lg:pt-12">
        <div className="max-w-md">
          <p className="text-xl font-extrabold">Let’s chat by the campfire!</p>
          <p className="mt-1 text-lg leading-snug text-slate-100/90">
            Got an idea, a project, or just want to say hi? Drop a message, and let’s make it happen!
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5" role="group" aria-label="What is this about?">
            {(Object.keys(TONES) as ToneKey[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={tone === k}
                onClick={() => pickTone(k)}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-base font-semibold backdrop-blur transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-pressed:border-[rgb(var(--fire-rgb))] aria-pressed:bg-[rgb(var(--fire-rgb)/.18)]"
              >
                <span aria-hidden>{TONES[k].icon}</span> {TONES[k].label}
              </button>
            ))}
          </div>
        </div>

        {/* form card: gradient border + fire-lit glow */}
        <div
          className="rounded-[2rem] p-[2px]"
          style={{
            background: 'linear-gradient(135deg, rgb(var(--fire-rgb)), #3b5bdb)',
            boxShadow: '0 0 calc(36px * var(--flick)) rgb(var(--fire-rgb) / .28)',
          }}
        >
          <form
            onSubmit={onSubmit}
            onInput={onFormInput}
            className="space-y-4 rounded-[calc(2rem-2px)] bg-[#0f1538]/85 p-6 backdrop-blur-md sm:p-8"
          >
            <label className="block">
              <span className="sr-only">Your name</span>
              <input name="name" required autoComplete="name" placeholder="Your name" className={inputCls} {...focusProps} />
            </label>
            <label className="block">
              <span className="sr-only">Your email</span>
              <input name="email" type="email" required autoComplete="email" placeholder="Your email" className={inputCls} {...focusProps} />
            </label>
            <label className="block">
              <span className="sr-only">Your message</span>
              <textarea
                ref={msgRef}
                name="message"
                required
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your project…"
                className={`${inputCls} resize-y`}
                {...focusProps}
              />
            </label>
            {/* honeypot */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <button
              ref={sendBtn}
              type="submit"
              disabled={status === 'sending'}
              className="w-full rounded-full border-2 border-[rgb(var(--fire-rgb))] bg-[#1b1f6b] py-3 text-lg font-extrabold text-amber-300 transition hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
            >
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <p role="status" aria-live="polite" className="min-h-6 text-center text-sm text-slate-100/90">
              {status === 'sent' && 'Sent. Your message is now a star in the sky.'}
              {status === 'error' && 'Couldn’t send that. Check your connection and try again, or copy my email from the fireflies.'}
            </p>
          </form>
        </div>
      </div>

      {/* campsite stage: percent positions; bottoms are % of stage height (16:10) */}
      <div className="relative mt-4 aspect-[16/10] w-full lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:w-[62%]" aria-hidden>
        <div className="absolute inset-0" style={par(7)}>
          <Image src="/camp/tree.svg" alt="" width={200} height={307} unoptimized className="absolute bottom-[16%] left-[13%] w-[11%] opacity-60" />
          <Image src="/camp/tree.svg" alt="" width={200} height={307} unoptimized className="absolute bottom-[19%] left-[62%] w-[8%] opacity-50" />
        </div>
        <div className="absolute inset-0" style={par(13)}>
          <Image src="/camp/tree.svg" alt="" width={200} height={307} unoptimized className="absolute bottom-[9%] -left-[1%] w-[16%]" />
          <Image src="/camp/tree.svg" alt="" width={200} height={307} unoptimized className="absolute bottom-[11%] left-[74%] w-[13%] opacity-80" />
          <Image src="/camp/tent.svg" alt="" width={207} height={124} unoptimized className="absolute bottom-[9%] left-[50%] w-[34%]" />
          {/* warm light cast on the whole camp */}
          <div
            className="pointer-events-none absolute bottom-[-10%] left-[46%] aspect-square w-[70%] -translate-x-1/2 rounded-full mix-blend-screen"
            style={{ background: 'radial-gradient(circle, rgb(var(--fire-rgb) / calc(var(--flick) * .34)), transparent 65%)' }}
          />
          <Image src="/camp/wooden-log.svg" alt="" width={201} height={64} unoptimized className="absolute bottom-[8%] left-[8%] w-[28%]" />
          <div className="absolute bottom-[18%] left-[14%] w-[13%]">
            <Character look={look} mood={mood} active={active} reduced={reduced} />
          </div>
          <div className="absolute bottom-[7%] left-[40%] w-[13%]">
            <Campfire mode={fire} active={active} reduced={reduced} />
          </div>
          <div
            className="pointer-events-none absolute bottom-[4%] left-[82%] aspect-square w-[16%] rounded-full mix-blend-screen"
            style={{ background: 'radial-gradient(circle, rgb(253 184 90 / .35), transparent 65%)' }}
          />
          <Image src="/camp/lantern.svg" alt="" width={201} height={357} unoptimized className="absolute bottom-[8%] left-[86%] w-[6%]" />
        </div>
      </div>

      {/* foreground hills: fastest parallax */}
      <div className="pointer-events-none absolute inset-x-[-30px] bottom-[-8px] h-[16%] min-h-[110px]" style={par(26)} aria-hidden>
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0 120C120 60 240 70 330 130C420 190 520 150 620 140C760 125 820 190 940 180C1060 170 1120 100 1240 110C1340 118 1400 90 1440 70L1440 220L0 220Z"
            fill="#141a2e"
            stroke="#2a3358"
            strokeWidth="3"
          />
        </svg>
      </div>

      <Fireflies pointer={pointer} active={active} reduced={reduced} onToast={showToast} />
      <p role="status" aria-live="polite" className="pointer-events-none absolute bottom-48 left-8 z-30 text-sm font-semibold text-amber-200">
        {toast}
      </p>

      {/* sky lantern: the sent message floats up and becomes a star */}
      {lantern && (
        <div ref={lanternEl} className="pointer-events-none absolute left-0 top-0 z-30 opacity-0" aria-hidden>
          <svg width="32" height="40" viewBox="0 0 32 40" style={{ filter: 'drop-shadow(0 0 10px rgba(255,190,90,.9))' }}>
            <path d="M6 8Q16 0 26 8L28 30Q16 38 4 30Z" fill="#ffb347" />
            <ellipse cx="16" cy="22" rx="6" ry="9" fill="#fff3c4" />
          </svg>
        </div>
      )}
    </section>
  );
}
