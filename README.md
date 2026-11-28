# 90th — Landing

Single-page marketing site for **90th** ([90th.tech](https://90th.tech)), a design + dev studio based in San Miguel de Tucumán, Argentina.

The site is a Win98-flavoured, pixel-art, RGB-glitch retro experience built from a Claude Design handoff. Most of the visual language (scramble headlines, pixel cursor, marquees, glitch hovers, scroll-driven arrows) is implemented from primitives — no animation libraries.

Live: <https://90th.tech>

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind v4** via `@tailwindcss/postcss` (used minimally — most layout is inline-styled to mirror the design 1:1)
- Fonts via `next/font/google`: **Finlandica** (display) + **Geist Mono** (body)
- Package manager: **pnpm** (pinned via `packageManager` in `package.json`)

## Getting started

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

Other scripts:

```bash
pnpm exec eslint app/      # lint
pnpm exec tsc --noEmit     # type-check
pnpm build                 # production build (don't run unless asked — see AGENTS.md)
pnpm start                 # serve the production build
```

## Project layout

```
app/
  layout.tsx              root layout, font wiring, metadata, JSON-LD
  page.tsx                server entry, renders <App />
  globals.css             design tokens, body chrome, keyframes
  components/
    App.tsx               client root: shared state (sound, lang, route, beep)
    Chrome.tsx            pixel cursor follower, grid bg, right yellow rail
    Sidebar.tsx           fixed 72px OS-style nav, status bar, About overlay
    Hero.tsx              scramble headline + parallax pixel astronaut
    ManifestoStrip.tsx    yellow marquee
    Services.tsx          3 rows w/ pixel-art visuals + RGB-glitch on hover
    SelectedWork.tsx      3-col asymmetric work grid
    TrustedBy.tsx         dark marquee of client names
    ProcessVertical.tsx   THINK / BUILD / TEST / SHIP
    CTA.tsx               final call-to-action + contact lines
    Footer.tsx            CURRENTLY block, big wordmark, columns, sign-off bar
    PixelGlyph.tsx        pixel-art SVG icon primitive + 16x16 glyph maps
    sound.ts              useBeeper Web Audio square-wave hook
```

## Design tokens

Defined in `app/globals.css` `:root`. Always use the CSS variables — never hard-code hex values:

| Token                  | Value     |
| ---------------------- | --------- |
| `--synthetic-night`    | `#1F1F1B` |
| `--old-white`          | `#E9E6D4` |
| `--vintage-gold`       | `#FFFB26` |
| `--candy-apple`        | `#FF5837` |
| `--sora-blue`          | `#7DC3FF` |
| `--font-display`       | Finlandica |
| `--font-mono`          | Geist Mono |

## Conventions

- Interactive sections are client components. Server components are limited to layout/page/static blocks (`ManifestoStrip`, `TrustedBy`, `Footer`, etc.). Promote to `"use client"` only when needed.
- Don't introduce libraries to replicate effects already implemented from primitives (scramble, glitch, pixel cursor, marquee). The retro look is intentionally raw SVG / CSS / `requestAnimationFrame`.
- Pixel art glyphs use `currentColor` so a single icon flips for active/hover states. Add new glyphs to `PixelGlyph.tsx`.
- `useBeeper(enabled)` returns a stable callback. Pass it down as `beep` — don't re-instantiate per child.
- `body * { cursor: none }` only kicks in ≥ 761px. Mobile keeps the native cursor.
- The sidebar reserves 72px of left margin via `#app-shell { margin-left: 72px }`. Anything above the fold must respect that.

See `AGENTS.md` for the full agent/contributor rules.

## Environment

- `NEXT_PUBLIC_SITE_URL` — canonical site URL used for metadata, OpenGraph, and JSON-LD. Defaults to `https://90th.tech`.

### Visitor location in the header

`StatusClock` displays the visitor's city (or region), ISO alpha-3 country code and local time using [GeoJS](https://www.geojs.io/docs/v1/endpoints/geo/). The lookup runs in the browser, not on the hosting server, so it also works in local development and standalone deployments. No API key is required.

This is approximate IP geolocation, not GPS: VPNs, proxies and ISP routing can change the result. GeoJS receives the visitor's IP; the request omits cookies and referrer. Only the returned place, country code and timezone are retained in memory, with no location saved to cookies or localStorage. See the provider's [privacy policy](https://www.geojs.io/privacy/).

Lookups are shared between page navigations for ten minutes. A failed request has a one-minute retry cooldown, and requests time out after five seconds. Missing location data renders `—` with a localized explanation; the clock keeps working. The studio's Tucumán clock is independent of the lookup.

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` checks and builds the static export on pushes to
`main`, then deploys `out/` to GitHub Pages. Repository Settings → Pages must
use **GitHub Actions**, with custom domain **90th.tech**.

The workflow sets `GITHUB_PAGES=true`, which selects `output: "export"`.
Metadata routes are generated at build time. The contact form calls FormSubmit
directly from the browser; see `docs/contact-form.md` for inbox activation.
The custom domain serves assets from `/`, so no repository base path is needed.

Hostinger DNS: `@` has four A records, `185.199.108.153`,
`185.199.109.153`, `185.199.110.153`, `185.199.111.153`; `www` is a CNAME to
`90thgarage.github.io`. Keep mail records and other subdomains intact.
Enable Enforce HTTPS after GitHub has issued the certificate.

The current suites run in CI. Five older suites (`dock-position`, `i18n`,
`navigation`, `status-clock`, `visitor-location`) still reference removed
components and require separate cleanup before running the complete test glob.

## Deploy (Dokploy)

Containerised via the multi-stage `Dockerfile` at the repo root.

- Without `GITHUB_PAGES=true`, uses Next.js **standalone** output (`output: "standalone"` in `next.config.ts`) — runtime image carries only `server.js` + traced deps.
- Base image: `node:22-alpine`, runs as non-root `nextjs:nodejs` (uid 1001).
- Listens on `PORT=3000`, `HOSTNAME=0.0.0.0`.
- Build uses a BuildKit cache mount for the pnpm store, so warm builds are fast.

In Dokploy: point the application at this repo, build type **Dockerfile**, no extra context flags. `.dockerignore` keeps `node_modules`, `.next`, and env files out of the build context.

## Locales

- `es-AR` (default) → `/`
- `en-US` → `/v2`
