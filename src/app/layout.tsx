import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Echo – AI English Speaking Coach",
  description: "Improve your English speaking skills through natural voice conversations with an AI tutor. Get instant grammar feedback, vocabulary suggestions, and fluency scores.",
  keywords: ["English tutor", "AI speaking coach", "Job interview prep", "Voice AI"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Echo",
  },
  icons: {
    icon: "/echo-logo.png",
    apple: "/echo-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0B14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="antialiased selection:bg-purple-500 selection:text-white bg-slate-950 text-slate-50">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
