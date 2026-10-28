import type { Metadata, Viewport } from "next";
import { SiteEntry } from "./components/SiteEntry";
import { LangProvider } from "./components/i18n";
import { LocalizedMetadata } from "./components/LocalizedMetadata";
import { GoogleAnalytics } from "./components/GoogleAnalytics";
import { Geist_Mono, Finlandica } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const finlandica = Finlandica({
  variable: "--font-finlandica",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://90th.tech";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "90th — Webs y productos digitales que funcionan de verdad",
    template: "%s · 90th",
  },
  description:
    "Estudio de diseño y desarrollo en Tucumán, Argentina. Webs de primer nivel en 14 días, productos digitales y alianzas con agencias. Sin vueltas.",
  applicationName: "90th",
  authors: [{ name: "90th", url: SITE_URL }],
  creator: "90th",
  publisher: "90th",
  generator: "Next.js",
  keywords: [
    "diseño web",
    "desarrollo web",
    "Next.js",
    "React",
    "agencia digital",
    "Tucumán",
    "Argentina",
    "estudio creativo",
    "landing page",
    "producto digital",
    "branding",
    "partnership con agencias",
  ],
  category: "technology",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logos/logo.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/logos/logo.svg",
  },
  openGraph: {
    type: "website",
    siteName: "90th",
    locale: "es_AR",
    alternateLocale: ["en_US"],
    url: SITE_URL,
    title: "90th — Webs y productos digitales que funcionan de verdad",
    description:
      "Una web de primera. En 14 días. Sin vueltas. Diseño + código que convierte. Tucumán, Argentina.",
  },
  twitter: {
    card: "summary_large_image",
    title: "90th — Webs y productos digitales que funcionan de verdad",
    description:
      "Una web de primera. En 14 días. Sin vueltas. Diseño + código que convierte.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "l1W-e7CK_DpTKVCOYQ9HQvugjTeL2W66R0qr_nhn7v0",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  other: {
    "format-detection": "telephone=no",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E9E6D4" },
    { media: "(prefers-color-scheme: dark)", color: "#1F1F1B" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}#organization`,
      name: "90th",
      url: SITE_URL,
      logo: `${SITE_URL}/logos/logo.svg`,
      email: "hello@90th.tech",
      address: {
        "@type": "PostalAddress",
        addressLocality: "San Miguel de Tucumán",
        addressRegion: "Tucumán",
        addressCountry: "AR",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      url: SITE_URL,
      name: "90th",
      publisher: { "@id": `${SITE_URL}#organization` },
      inLanguage: "es-AR",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      data-scroll-behavior="smooth"
      className={`${geistMono.variable} ${finlandica.variable}`}
      // the boot-js marker (page.tsx) lands on <html> at parse time, before
      // hydration — same pattern as next-themes; suppress only this element
      suppressHydrationWarning
    >
      <body>
        {/* Static cover — SSR markup, so it paints before any JS and the
            first-visit loader can never be beaten to the screen by the page
            underneath. The inline marker below drops it at parse time for
            anyone who has already been here, so returning visitors never
            see it at all. A pure-CSS fail-safe (globals.css) clears it even
            if JS never runs, so the page cannot get stuck behind it. */}
        <div id="boot-cover" aria-hidden />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('boot-js');try{var th=localStorage.getItem('b90:theme');document.documentElement.dataset.theme=th==='light'||th==='dark'?th:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){document.documentElement.dataset.theme='dark'}if(location.pathname==='/'){document.documentElement.classList.add('b90-returning');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('entry-loading')}try{if(localStorage.getItem('b90:visited'))document.documentElement.classList.add('b90-returning')}catch(e){document.documentElement.classList.add('b90-returning')}",
          }}
        />
        <LangProvider defaultLang="ES" storageKey="lang-main">
          <LocalizedMetadata />
          <GoogleAnalytics />
          <SiteEntry />
          {children}
        </LangProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
