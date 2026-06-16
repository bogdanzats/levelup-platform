import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "LevelUp — Gamified Roadmap for Developers",
    template: "%s | LevelUp",
  },
  description: "LevelUp transforms your coding journey into an RPG adventure. Complete exercises, earn XP, and level up your developer skills.",
  keywords: ["coding", "learning", "gamified", "developer", "React", "Next.js", "TypeScript"],
  authors: [{ name: "Bodya" }],
  openGraph: {
    title: "LevelUp — Gamified Roadmap for Developers",
    description: "Complete exercises, earn XP, and level up your developer skills.",
    url: "https://levelup-platform.vercel.app",
    siteName: "LevelUp",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LevelUp — Gamified Roadmap for Developers",
    description: "Complete exercises, earn XP, and level up your developer skills.",
  },
  metadataBase: new URL("https://levelup-platform.vercel.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning 
    > 
      <body className="min-h-[100dvh] flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange={false}>
          <TooltipProvider>
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
            <Toaster position="top-right" richColors closeButton />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}