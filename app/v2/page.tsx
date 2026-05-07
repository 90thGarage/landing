import type { Metadata } from "next";
import { Legacy } from "./Legacy";

export const metadata: Metadata = {
  title: "90th Garage — fast. and done properly.",
  description:
    "We build cool s#!t that actually works. Websites, products and agency partnerships out of Tucumán, Argentina. All assumptions challenged.",
  alternates: {
    canonical: "/v2",
    languages: {
      "es-AR": "/",
      "en-US": "/v2",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/v2",
    title: "90th Garage — fast. and done properly.",
    description:
      "Websites, products and agency partnerships out of Tucumán, Argentina.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "90th Garage — fast. and done properly.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "90th Garage — fast. and done properly.",
    description:
      "Websites, products and agency partnerships out of Tucumán, Argentina.",
    images: ["/og.png"],
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function V2Page() {
  return <Legacy />;
}
