<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# 90th Garage — Landing

Single-page marketing site for 90th garage. Built from a Claude Design handoff (Win98-flavoured, pixel-art, RGB-glitch retro aesthetic).

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Tailwind v4 (via `@tailwindcss/postcss`) — currently only `@import "tailwindcss"` is used; layout is mostly inline-styled to mirror the design 1:1
- Fonts via `next/font/google`: `Finlandica` (display) and `Geist_Mono` (body) — exposed as CSS vars `--font-finlandica` / `--font-geist-mono` and consumed through `--font-display` / `--font-mono` tokens in `globals.css`

## Design tokens

Defined in `app/globals.css` `:root`:

- Palette: `--synthetic-night` (#1F1F1B), `--old-white` (#E9E6D4), `--vintage-gold` (#FFFB26), `--candy-apple` (#FF5837), `--sora-blue` (#7DC3FF)
- Type families: `--font-display` (Finlandica), `--font-mono` (Geist Mono)

Use the CSS variables, never hard-code hex values in new components.

## File layout

```
app/
  layout.tsx            — root layout, font wiring, metadata
  page.tsx              — server entry, renders <App />
  globals.css           — tokens, body chrome (cursor, grid bg, right rail), keyframes
  components/
    App.tsx             — client root: shared state (soundOn, lang, active route, beep), mounts everything
    Chrome.tsx          — pixel cursor follower, grid bg, right yellow rail
    Sidebar.tsx         — fixed 72px OS-style nav, status bar, lang/sound toggles, About overlay
    Hero.tsx            — scramble headline + parallax pixel astronaut
    ManifestoStrip.tsx  — yellow marquee
    Services.tsx        — 3 rows w/ pixel-art visuals + RGB-glitch on hover
    SelectedWork.tsx    — 3-col asymmetric work grid
    TrustedBy.tsx       — dark marquee of client names
    ProcessVertical.tsx — THINK/BUILD/TEST/SHIP, scroll-driven yellow arrows
    CTA.tsx             — final "GOT SOMETHING TO BUILD?" + contact lines
    Footer.tsx          — CURRENTLY block, big wordmark, columns, orange sign-off bar
    PixelGlyph.tsx      — pixel-art SVG icon primitive + 16x16 glyph cell maps
    sound.ts            — `useBeeper` Web Audio square-wave hook (hover/click/ok/err/tick)
```

## Conventions

- Interactive sections are client components. Server components are limited to layout/page/static blocks (`ManifestoStrip`, `TrustedBy`, `Footer` etc.). Promote to `"use client"` only when needed.
- Do not introduce libraries to replicate effects already implemented from primitives (scramble, glitch, pixel cursor, marquee). The design intentionally uses raw SVG / CSS / requestAnimationFrame.
- Pixel art glyphs use `currentColor` so a single icon definition flips for active/hover states. Add new glyphs to `PixelGlyph.tsx`.
- Sound: `useBeeper(enabled)` returns a stable callback. Pass it down as `beep` prop — do not re-instantiate per child.
- Cursor: the global `body * { cursor: none }` rule kicks in only ≥ 761px (see `globals.css`). Mobile keeps the native cursor.
- Sidebar reserves 72px of left margin via `#app-shell { margin-left: 72px }`. Anything above the fold must respect that.

## Skipped from the design handoff

- `tweaks-panel.jsx` (live design knobs panel) — internal tooling, intentionally not implemented.
- The handoff also ships local `.ttf` files in `project/fonts/`. We use the Google Fonts versions through `next/font/google` instead — same families, self-hosted by Next, zero font-loading layout shift.

## Dev

Package manager: **pnpm** (pinned via `packageManager` in `package.json`). Do not commit `package-lock.json` or `yarn.lock`.

- `pnpm dev` — Next dev server (Turbopack)
- `pnpm exec eslint app/` — lint
- `pnpm exec tsc --noEmit` — type-check
- Per user rules: never run `pnpm build` after edits unless asked.

## Deploy (Dokploy)

Containerised via the multi-stage `Dockerfile` at the repo root.

- Uses Next.js **standalone** output (`output: "standalone"` in `next.config.ts`) — runtime image carries only the minimal `server.js` + tracedeps.
- Base: `node:22-alpine`, runs as non-root `nextjs:nodejs` (uid 1001).
- Listens on `PORT=3000`, `HOSTNAME=0.0.0.0`.
- Build leverages a BuildKit cache mount for the pnpm store, so warm builds are fast.

In Dokploy: point the application at this repo, build type **Dockerfile**, no extra Docker context flags needed. `.dockerignore` keeps `node_modules` / `.next` / env files out of the build context.
