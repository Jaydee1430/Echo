import React from "react";
import { Sparkles, MessageSquare, Briefcase, ArrowRight, ShieldCheck } from "lucide-react";

interface HeroSectionProps {
  onOpenAuth: (mode: "login" | "signup") => void;
}

export function HeroSection({ onOpenAuth }: HeroSectionProps) {
  return (
    <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-5xl mx-auto text-center relative z-10">
        {/* Hero Headline */}
        <h1 
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-purple-950 dark:text-purple-50 mb-6 leading-[1.1] animate-fade-in-up opacity-0 [animation-delay:150ms]"
        >
          Your English fluency, <br />
          <span className="purple-gradient-text">built by AI in conversations.</span>
        </h1>

        {/* Subtitle */}
        <p 
          className="max-w-2xl mx-auto text-base sm:text-lg text-purple-900/70 dark:text-purple-200/70 mb-10 leading-relaxed font-normal animate-fade-in-up opacity-0 [animation-delay:300ms]"
        >
          Speak out loud using your voice. Get instant grammar corrections, improved sentence rewrites, vocabulary boosts, and fluency scores in real time.
        </p>

        {/* Primary CTA Buttons */}
        <div 
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-in-up opacity-0 [animation-delay:450ms]"
        >
          <button
            onClick={() => onOpenAuth("signup")}
            className="purple-gradient-btn hover:scale-105 active:scale-95 text-white text-base font-bold px-8 py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-purple-500/25 transition-all w-full sm:w-auto"
          >
            <Sparkles className="w-5 h-5" />
            <span>Start Speaking for Free</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => onOpenAuth("login")}
            className="bg-white/80 dark:bg-purple-950/80 hover:bg-purple-100/50 dark:hover:bg-purple-900/50 text-purple-950 dark:text-purple-100 border border-purple-200/80 dark:border-purple-800 text-base font-semibold px-7 py-4 rounded-2xl transition-all hover:scale-105 active:scale-95 w-full sm:w-auto"
          >
            Log In to Account
          </button>
        </div>

        {/* Trust Badges */}
        <div 
          className="inline-flex flex-wrap items-center justify-center gap-6 pt-4 border-t border-purple-200/40 dark:border-purple-900/40 text-xs font-semibold text-purple-900/70 dark:text-purple-300/70 animate-fade-in opacity-0 [animation-delay:700ms]"
        >
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-purple-600" />
            <span>Casual Conversations</span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-purple-600" />
            <span>Job Interview Simulation</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600" />
            <span>Private & Zero Judgment</span>
          </div>
        </div>
      </div>
    </section>
  );
}
