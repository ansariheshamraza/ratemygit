import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";

export const metadata: Metadata = {
  title: "RoastMyRepo — Your code deserves honesty, not compliments.",
  description:
    "Drop your public GitHub repository URL. We'll inspect your project, expose its weaknesses and give you a brutally honest developer report.",
  openGraph: {
    title: "RoastMyRepo — Brutally Honest GitHub Repository Analysis",
    description:
      "Your GitHub repo called. It wants an apology. Free, evidence-based repository health report and developer roast.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RoastMyRepo 🔥",
    description: "Your code deserves honesty, not compliments.",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-surface text-zinc-100 font-sans selection:bg-ember-500/30 selection:text-ember-200">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
