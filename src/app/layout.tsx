import type { Metadata, Viewport } from "next";
import { Unbounded, Onest } from "next/font/google";
import { LangProvider } from "@/lib/i18n";
import SmoothScroll from "@/components/SmoothScroll";
import Scene3D from "@/components/Scene3D";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
import RevealObserver from "@/components/RevealObserver";
import "./globals.css";

const display = Unbounded({
  variable: "--font-display",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const body = Onest({
  variable: "--font-body",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Abdulloh G’ofurjonov — Frontend dasturchi",
  description:
    "React, Next.js va TypeScript’da web ilovalar yaratuvchi frontend dasturchi. Ustamiz marketplace’ining muallifi.",
  openGraph: {
    title: "Abdulloh G’ofurjonov — Frontend Developer",
    description: "React · Next.js · TypeScript. Built and launched Ustamiz.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06060a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${display.variable} ${body.variable}`}>
      <body>
        <LangProvider>
          <Preloader />
          <Scene3D />
          <div className="vignette" aria-hidden="true" />
          <SmoothScroll />
          <Cursor />
          <RevealObserver />
          {children}
        </LangProvider>
      </body>
    </html>
  );
}
