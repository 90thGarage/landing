import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "90th",
    short_name: "90th",
    description:
      "Webs y productos digitales que funcionan de verdad. Tucumán, Argentina.",
    start_url: "/",
    display: "standalone",
    background_color: "#E9E6D4",
    theme_color: "#1F1F1B",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/favicon.ico",
        sizes: "32x32",
        type: "image/x-icon",
      },
    ],
  };
}
