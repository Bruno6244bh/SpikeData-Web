import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import Script from "next/script";
import type { ReactNode } from "react";
import Providers from "./Providers";
import type { Language } from "@/i18n/translations";
import "@/index.css";

export const metadata: Metadata = {
  title: "SpikeData — Valorant Stats, Matches & Esports Analytics",
  description:
    "SpikeData (Spike Data) is the Valorant esports stats and analytics hub: track pro players, teams, matches, tournaments, agent pick rates, maps, comps, and daily Arena games.",
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.png" },
  alternates: { canonical: "https://spikedata.gg/" },
  openGraph: {
    type: "website",
    siteName: "SpikeData",
    url: "https://spikedata.gg/",
    title: "SpikeData — Valorant Stats, Matches & Esports Analytics",
    description:
      "SpikeData (Spike Data) is the Valorant esports stats and analytics hub: track pro players, teams, matches, tournaments, agent pick rates, maps, comps, and daily Arena games.",
    images: ["https://spikedata.gg/logo.png"],
  },
  twitter: {
    card: "summary",
    title: "SpikeData — Valorant Stats, Matches & Esports Analytics",
    description:
      "SpikeData (Spike Data) is the Valorant esports stats and analytics hub: track pro players, teams, matches, tournaments, agent pick rates, maps, comps, and daily Arena games.",
    images: ["https://spikedata.gg/logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f1115",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "SpikeData",
      alternateName: ["Spike Data", "spikedata.gg"],
      url: "https://spikedata.gg/",
    },
    {
      "@type": "Organization",
      name: "SpikeData",
      alternateName: "Spike Data",
      url: "https://spikedata.gg/",
      logo: "https://spikedata.gg/logo.png",
    },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const savedLang = cookieStore.get("spikedata_lang")?.value;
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
