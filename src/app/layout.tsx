import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DEFAULT_APP_URL } from "@/lib/constants";
import { GoogleAnalytics } from "@/components/shared/GoogleAnalytics";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";

const appUrl = DEFAULT_APP_URL.replace(/\/$/, "");
const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "RoastMyRepo — Brutally Honest GitHub Repository Analyser & Roast",
    template: "%s | RoastMyRepo",
  },
  description:
    "Drop your public GitHub repository URL. RoastMyRepo inspects your README, structure, tests, CI, and maintenance to generate an evidence-based developer roast and 100-point health report.",
  keywords: [
    "GitHub repository analyser",
    "roast my repo",
    "GitHub repo health check",
    "open source repository audit",
    "developer tools",
    "README checker",
    "GitHub scorecard",
    "Hesham Raza Ansari",
  ],
  authors: [
    { name: "Hesham Raza Ansari", url: "https://github.com/ansariheshamraza" },
  ],
  creator: "Hesham Raza Ansari",
  alternates: {
    canonical: "/",
  },
  verification: googleVerification
    ? { google: googleVerification }
    : undefined,
  openGraph: {
    type: "website",
    url: appUrl,
    siteName: "RoastMyRepo",
    title: "RoastMyRepo — Your GitHub repo called. It wants an apology.",
    description:
      "Free, evidence-based GitHub repository health report, brutally honest developer roast, and shareable social report cards.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RoastMyRepo 🔥 — Your code deserves honesty, not compliments.",
    description:
      "Inspect your public GitHub repo, get a transparent 100-point health score, and share your roast card.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "RoastMyRepo",
  url: appUrl,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Open-source GitHub repository analyser that evaluates README quality, structure, maintenance, testing, and developer experience with evidence-based developer roasts.",
  author: {
    "@type": "Person",
    name: "Hesham Raza Ansari",
    url: "https://github.com/ansariheshamraza",
    sameAs: [
      "https://github.com/ansariheshamraza",
      "https://www.linkedin.com/in/ansariheshamraza",
      "https://www.instagram.com/ansariheshamraza",
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-surface text-zinc-100 font-sans antialiased selection:bg-ember-500/30 selection:text-ember-200">
        <GoogleAnalytics />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
