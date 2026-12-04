import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import Script from "next/script";
import type { ReactNode } from "react";
import Providers from "./Providers";
import type { Language } from "@/i18n/translations";
import "@/index.css";

export const metadata: Metadata = {
  title: "SpikeArena — Valorant Minigames & Daily Challenges",
  description:
    "SpikeArena is the Valorant esports minigames hub: play Fantasy League, Pick'em, ValoGrid, Guess Player, Guess Org and Guess by Career powered by real VCT data.",
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.png" },
  alternates: { canonical: "https://spikearena.gg/" },
  openGraph: {
    type: "website",
    siteName: "SpikeArena",
    url: "https://spikearena.gg/",
    title: "SpikeArena — Valorant Minigames & Daily Challenges",
    description:
      "SpikeArena is the Valorant esports minigames hub: play Fantasy League, Pick'em, ValoGrid, Guess Player, Guess Org and Guess by Career powered by real VCT data.",
    images: ["https://spikearena.gg/logo.png"],
  },
  twitter: {
    card: "summary",
    title: "SpikeArena — Valorant Minigames & Daily Challenges",
    description:
      "SpikeArena is the Valorant esports minigames hub: play Fantasy League, Pick'em, ValoGrid, Guess Player, Guess Org and Guess by Career powered by real VCT data.",
    images: ["https://spikearena.gg/logo.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f1115",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "SpikeArena",
      alternateName: ["Spike Arena", "spikearena.gg"],
      url: "https://spikearena.gg/",
    },
    {
      "@type": "Organization",
      name: "SpikeArena",
      alternateName: "Spike Arena",
      url: "https://spikearena.gg/",
      logo: "https://spikearena.gg/logo.png",
    },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const savedLang = cookieStore.get("spikearena_lang")?.value;
  const initialLanguage: Language = savedLang === "pt" ? "pt" : "en";

  return (
    <html lang={initialLanguage === "pt" ? "pt-BR" : "en"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700;800&family=Barlow:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body>
        <Providers initialLanguage={initialLanguage}>{children}</Providers>
        <Script src="https://player.twitch.tv/js/embed/v1.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
