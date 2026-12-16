---
last_mapped_commit: 141cdbe515c976d39f25ba04c8c914a28bba281d
last_mapped_at: 2026-11-29
---
# Codebase Structure

**Analysis Date:** 2026-11-29

## Directory Layout

```text
portfolio/
├── .planning/                  # GSD planning and codebase analysis documents
│   └── codebase/               # Generated codebase mapping files
├── doc/                        # Local design briefs and prototype demos (gitignored)
│   ├── liquid-glass-demo/      # Standalone HTML/JS refraction prototype
│   └── aboutSection.md         # Original About transition design brief
├── public/                     # Static files served at `/`
│   ├── Sachin_Prasad.pdf       # Downloadable resume linked from `AboutResume`
│   └── *.svg                   # Default Next.js starter SVG icons
├── src/                        # Application source code (`@/*` alias root)
│   ├── app/                    # Next.js App Router entry points and global CSS
│   ├── assets/                 # Imported raster images and SVG assets
│   ├── components/             # UI components organized by page section & role
│   │   ├── about/              # Pinned About section, sub-views, GSAP animations, types
│   │   ├── contact/            # Contact section & form
│   │   ├── hero/               # Hero layers, interactive SVG character, parallax clouds
│   │   ├── navbar/             # Fixed top navigation bar
│   │   ├── projects/           # Scroll-scrubbed project showcase and project cards
│   │   ├── providers/          # Smooth scroll / GSAP context provider
│   │   └── ui/                 # Cross-cutting UI overlays (`DevelopmentSplash`)
│   ├── hooks/                  # Reusable client React hooks (`useLiquidGlass`, `useMousePosition`)
│   ├── styles/                 # Auxiliary stylesheets (`noise.css`)
│   └── types/                  # Ambient TypeScript module declarations (`svg.d.ts`)
├── .gitignore                  # Git ignore rules (ignores `.env*`, `/doc`, `.agents/`, build dirs)
├── .prettierrc                 # Prettier config with `prettier-plugin-tailwindcss`
├── eslint.config.mjs           # ESLint 9 flat config (`eslint-config-next`)
├── next.config.ts              # Next.js Turbopack + Webpack SVGR configuration
├── package.json                # Scripts (`dev`, `build`, `start`, `lint`) and dependencies
├── postcss.config.mjs          # Tailwind CSS v4 PostCSS plugin configuration
└── tsconfig.json               # TypeScript strict config with `@/*` -> `./src/*` path alias
```

## Directory Purposes

**`src/app/`:**
- Purpose: Next.js App Router root layout, page entry, global styles, and favicon.
- Contains: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/app/favicon.ico`.
- Key files: `src/app/layout.tsx` (metadata, splash pre-paint script, `ScrollProvider`), `src/app/page.tsx` (section composition).

**`src/components/hero/`:**
- Purpose: First-screen atmospheric hero scene, particle canvas, cloud parallax layers, and articulated SVG character.
- Contains: Section shell (`Hero.tsx`), background/content/particle components, `character/` rig module, `clouds/` parallax module, plus unused/legacy artifacts (`Hero.tsx.bak`, `HeroClouds.tsx`, `ScrollIndicator.tsx`).
- Key files: `src/components/hero/Hero.tsx`, `src/components/hero/HeroContent.tsx`, `src/components/hero/HeroParticles.tsx`, `src/components/hero/HeroBackground.tsx`.

**`src/components/hero/character/`:**
- Purpose: Self-contained interactive SVG character system with blink, eye-tracking, idle motion, and expression state machine.
- Contains: Component wrapper (`Character.tsx`), inline SVG rig (`CharacterSvg.tsx`), expression presets (`CharacterExpressions.ts`), types (`types.ts`), `config/motion.ts`, `hooks/` (`useBlink.ts`, `useCharacterMotion.ts`, `useEyeTracking.ts`), and source artwork (`svg/character-master.svg`).
- Key files: `src/components/hero/character/Character.tsx`, `src/components/hero/character/CharacterSvg.tsx`, `src/components/hero/character/CharacterExpressions.ts`.

**`src/components/hero/clouds/`:**
- Purpose: Mouse-reactive foreground and background cloud layers imported via SVGR.
- Contains: `BackgroundClouds.tsx`, `HeroClouds.tsx`, and `svg/` (`back-clouds.svg`, `hero-clouds.svg`).
- Key files: `src/components/hero/clouds/HeroClouds.tsx` (reused in both `Hero.tsx` and `About.tsx`), `src/components/hero/clouds/BackgroundClouds.tsx`.

**`src/components/about/`:**
- Purpose: Pinned About chapter with floating glass switcher and three personality modes (`split`, `resume`, `video`).
- Contains: Orchestrator (`About.tsx`), floating menu (`AboutFloatingMenu.tsx`), scrolling cloud backdrop (`BackgroundAbout.tsx`), `animations/aboutAnimations.ts`, `types/about.types.ts`, and `ui/` views (`AboutSplit.tsx`, `AboutResume.tsx`, `AboutVideo.tsx`).
- Key files: `src/components/about/About.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/animations/aboutAnimations.ts`, `src/components/about/ui/AboutResume.tsx`.

**`src/components/projects/`:**
- Purpose: Scroll-scrubbed horizontal/layered project showcase synchronized to the About section's pin window.
- Contains: Timeline controller (`Projects.tsx`) and individual project slides (`Project1.tsx`, `Project2.tsx`, `Project3.tsx`).
- Key files: `src/components/projects/Projects.tsx`, `src/components/projects/Project1.tsx`, `src/components/projects/Project2.tsx`, `src/components/projects/Project3.tsx`.

**`src/components/contact/`:**
- Purpose: Final portfolio contact section with email/location details and interactive form UI.
- Contains: `src/components/contact/Contact.tsx`.
- Key files: `src/components/contact/Contact.tsx`.

**`src/components/navbar/`, `src/components/providers/`, `src/components/ui/`:**
- Purpose: Cross-section navigation, smooth scroll infrastructure, and global UI overlays.
- Contains: `src/components/navbar/navbar.tsx`, `src/components/providers/ScrollProvider.tsx`, `src/components/ui/DevelopmentSplash.tsx`.
- Key files: `src/components/navbar/navbar.tsx`, `src/components/providers/ScrollProvider.tsx`, `src/components/ui/DevelopmentSplash.tsx`.

**`src/hooks/`, `src/assets/`, `src/styles/`, `src/types/`:**
- Purpose: Shared client hooks, static visual assets imported by components, auxiliary CSS, and TypeScript ambient declarations.
- Contains: `src/hooks/useLiquidGlass.ts`, `src/hooks/useMousePosition.ts`, `src/assets/about-avatar.png`, `src/assets/about-back-clouds.svg`, `src/assets/about-mini-avtar.jpeg`, `src/styles/noise.css`, `src/types/svg.d.ts`.
- Key files: `src/hooks/useLiquidGlass.ts`, `src/hooks/useMousePosition.ts`, `src/types/svg.d.ts`.

**`public/`:**
- Purpose: Unbundled static files served directly from the root URL.
- Contains: `public/Sachin_Prasad.pdf` and default Next.js icons (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
- Key files: `public/Sachin_Prasad.pdf` (linked via `/Sachin_Prasad.pdf` in `src/components/about/ui/AboutResume.tsx`).

## Key File Locations

**Entry Points:**
- `src/app/layout.tsx`: Root HTML shell, metadata, pre-hydration splash script, `DevelopmentSplash`, `ScrollProvider`.
- `src/app/page.tsx`: Main `/` route composing `Navbar`, `Hero`, `About`, `Project`, `Contact`.

**Configuration:**
- `next.config.ts`: Turbopack and Webpack `@svgr/webpack` rules for `.svg` and `.svg?url` imports.
- `tsconfig.json`: TypeScript `strict: true` settings and `@/*` path alias mapping to `./src/*`.
- `eslint.config.mjs`: ESLint 9 flat configuration extending `eslint-config-next/core-web-vitals` and `typescript`.
- `postcss.config.mjs`: `@tailwindcss/postcss` setup for Tailwind CSS v4.
- `.prettierrc`: Formatting configuration enabling `prettier-plugin-tailwindcss`.

**Core Logic:**
- `src/components/providers/ScrollProvider.tsx`: Lenis smooth scroll + GSAP `ScrollTrigger` ticker integration.
- `src/components/about/About.tsx`: 6000px GSAP pin, `#storm-wipe` exit transition, and About view state machine.
- `src/components/about/animations/aboutAnimations.ts`: GSAP entry/exit timeline factories for About views.
- `src/components/projects/Projects.tsx`: Scrubbed GSAP project card transition timeline.
- `src/components/hero/character/CharacterSvg.tsx`: Inline SVG rig and imperative Framer Motion animation controller.
- `src/hooks/useLiquidGlass.ts`: SVG displacement refraction filter generator and browser fallback.

**Testing:**
- Not detected (no test runner, `*.test.*`, or `*.spec.*` files exist in the repository).

## Naming Conventions

**Files:**
- React components: `PascalCase.tsx` (`AboutSplit.tsx`, `HeroBackground.tsx`, `DevelopmentSplash.tsx`), with one lowercase exception at `src/components/navbar/navbar.tsx`.
- Hooks: `camelCase.ts` prefixed with `use` (`useLiquidGlass.ts`, `useMousePosition.ts`, `useEyeTracking.ts`, `useBlink.ts`, `useCharacterMotion.ts`).
- Animation/config/type modules: `camelCase.ts` (`aboutAnimations.ts`, `motion.ts`, `types.ts`, `svg.d.ts`) or dot-namespaced (`about.types.ts`); `CharacterExpressions.ts` uses `PascalCase`.
- Static assets and SVGs: `kebab-case` (`about-avatar.png`, `hero-clouds.svg`, `back-clouds.svg`, `character-master.svg`), except `public/Sachin_Prasad.pdf`.

**Directories:**
- All directories under `src/` use lowercase (`about`, `animations`, `assets`, `character`, `clouds`, `config`, `contact`, `hero`, `hooks`, `navbar`, `projects`, `providers`, `styles`, `svg`, `types`, `ui`).

## Where to Add New Code

**New Feature / Portfolio Section:**
- Section component & sub-modules: `src/components/<section-name>/<SectionName>.tsx`
- Register in page flow: `src/app/page.tsx`
- Add navigation anchor/scroll mapping if needed: `src/components/navbar/navbar.tsx`

**New About Mode / Sub-View:**
- UI component: `src/components/about/ui/About<Mode>.tsx`
- Types & animation factory: `src/components/about/types/about.types.ts` and `src/components/about/animations/aboutAnimations.ts`
- Menu registration & switch rendering: `src/components/about/AboutFloatingMenu.tsx` and `src/components/about/About.tsx`

**New Project Card or Project Data:**
- Project panel component: `src/components/projects/Project<N>.tsx` (or refactor shared card layout into `src/components/projects/`)
- Timeline integration: `src/components/projects/Projects.tsx` (adjust `snapTo` thresholds and `+=6000` scroll window in both `Projects.tsx` and `src/components/about/About.tsx`)

**New Shared UI Component:**
- Implementation: `src/components/ui/<ComponentName>.tsx`

**New Hook / Utility:**
- Shared React hooks: `src/hooks/use<HookName>.ts`
- Character-specific hooks: `src/components/hero/character/hooks/use<HookName>.ts`

**New Static Media / Assets:**
- Bundled images/SVGs imported in TSX: `src/assets/` (or section-local `svg/` folder)
- Direct URL assets (PDFs, downloads, favicons): `public/`

**Tests (when introduced):**
- Co-located component/hook specs: `src/**/*.test.ts` or `src/**/*.test.tsx` (none currently present).

## Special Directories

**`doc/`:**
- Purpose: Contains local design specifications (`doc/aboutSection.md`) and standalone HTML/JS prototypes (`doc/liquid-glass-demo/`).
- Generated: No.
- Committed: No (excluded in `.gitignore` via `/doc`).

**`.planning/`:**
- Purpose: Stores GSD planning artifacts and `.planning/codebase/` architecture documentation.
- Generated: Partially (codebase docs generated by mapper agents).
- Committed: Managed by workflow configuration.

**`.next/` (when built/dev running):**
- Purpose: Next.js build cache, compiled bundles, and generated `.next/types/**/*.ts` referenced by `tsconfig.json`.
- Generated: Yes.
- Committed: No (excluded in `.gitignore`).

---

*Structure analysis: 2026-11-29*
