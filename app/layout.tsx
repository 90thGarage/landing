import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "90th Garage — fast. and done properly.",
  description:
    "We build cool s#!t that actually works. Websites, products and agency partnerships out of Tucumán, Argentina. All assumptions challenged.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistMono.variable} ${finlandica.variable}`}>
      <body>{children}</body>
    </html>
  );
}
