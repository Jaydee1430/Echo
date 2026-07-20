"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { Navbar } from "./components/navbar";
import { HeroSection } from "./components/hero-section";
import { FeaturesGrid } from "./components/features-grid";
import { AuthModal } from "./components/auth-modal";
import { Logo } from "./components/logo";
import Ferrofluid from "./components/ferrofluid";

export default function Home() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  const handleOpenAuth = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden">
      
      {/* Interactive Ferrofluid Background */}
      <div className="fixed top-0 left-0 w-full h-screen z-0 pointer-events-auto">
        <Ferrofluid
          colors={["#ffffff", "#7C3AED", "#7C3AED"]}
          speed={0.2}
          scale={1}
          turbulence={0.3}
          fluidity={0.1}
          rimWidth={0.2}
          sharpness={3}
          shimmer={0.5}
          glow={3}
          flowDirection="down"
          opacity={0.15}
          mouseInteraction={true}
          mouseStrength={1}
          mouseRadius={0.3}
        />
      </div>

      <div className="relative z-10 flex flex-col justify-between min-h-screen">
        <Navbar onOpenAuth={handleOpenAuth} />

      <main className="relative z-10">
        <HeroSection onOpenAuth={handleOpenAuth} />
        <FeaturesGrid onOpenAuth={handleOpenAuth} />
      </main>

      <footer className="relative z-10 py-12 px-4 border-t border-purple-100 dark:border-purple-900/40 bg-white/40 dark:bg-purple-950/40 backdrop-blur-sm text-center text-xs text-purple-900/60 dark:text-purple-300/60">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size="sm" />
            <span className="text-xs text-purple-800/60 dark:text-purple-400">
              © {new Date().getFullYear()} Echo Inc. All rights reserved.
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#privacy" className="hover:text-purple-600 transition-colors">
              Privacy Policy
            </a>
            <a href="#terms" className="hover:text-purple-600 transition-colors">
              Terms of Service
            </a>
            <a href="#contact" className="hover:text-purple-600 transition-colors">
              Contact Support
            </a>
          </div>
        </div>
      </footer>

        <AuthModal
          isOpen={authOpen}
          initialMode={authMode}
          onClose={() => setAuthOpen(false)}
        />
      </div>
    </div>
  );
}
