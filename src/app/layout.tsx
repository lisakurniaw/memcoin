import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { AlertSystem } from "@/components/alerts/AlertSystem";

export const metadata: Metadata = {
  title: "PONYIN TERMINAL — AI Smart Money Meme Coin Screener",
  description: "Institutional-grade AI trading intelligence for Solana meme coins. Detect smart money entries, whale activity, cabal plays, and get real-time BUY/WAIT/AVOID signals.",
  keywords: "solana, meme coin, screener, whale tracker, AI trading, smart money, cabal detection, bundle detector",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full bg-[#0B0F19] bg-grid overflow-hidden">
        <div className="flex h-full">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-y-auto p-4 lg:p-6">
              {children}
            </main>
          </div>
        </div>
        <AlertSystem />
      </body>
    </html>
  );
}
