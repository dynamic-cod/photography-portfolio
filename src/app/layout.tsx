import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { siteConfig } from "@/data/siteConfig";
import "./globals.css";

const instrumentSerif = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

const inter = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/inter/files/inter-latin-300-normal.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: siteConfig.archiveTitle,
  description: `${siteConfig.name} — ${siteConfig.role}. ${siteConfig.series.All.description}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="paper" className="scroll-smooth" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans antialiased selection:bg-stone-800 selection:text-stone-100`}
      >
        <Script id="archive-theme-init" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem("archive-theme");if(t==="darkroom"||t==="paper"){document.documentElement.setAttribute("data-theme",t);document.body.classList.toggle("theme-darkroom",t==="darkroom")}}catch(e){}})()`}
        </Script>
        {children}
      </body>
    </html>
  );
}
