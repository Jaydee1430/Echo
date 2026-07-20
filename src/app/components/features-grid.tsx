import React from "react";
import { MessageSquare, Briefcase, CheckCircle, Flame, Clock } from "lucide-react";

interface FeaturesGridProps {
  onOpenAuth: (mode: "login" | "signup") => void;
}

export function FeaturesGrid({ onOpenAuth }: FeaturesGridProps) {
  return (
    <section id="modes" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div 
        className="text-center max-w-3xl mx-auto mb-16 animate-fade-in-up opacity-0 [animation-delay:300ms]"
      >
        <h2 className="text-xs sm:text-sm font-bold tracking-widest text-purple-600 dark:text-purple-400 uppercase mb-3">
          Designed For Real Speech
        </h2>
        <p className="text-3xl sm:text-5xl font-extrabold text-purple-950 dark:text-purple-50 tracking-tight">
          Two targeted practice modes to supercharge your speaking.
        </p>
      </div>

      {/* 2 Modes Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20 max-w-4xl mx-auto">
        {/* Card 1: Casual Conversation */}
        <div 
          className="bg-white dark:bg-purple-950/60 rounded-3xl p-8 shadow-xl border border-purple-100 dark:border-purple-900/60 hover:shadow-2xl hover:-translate-y-2 hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300 group cursor-default animate-fade-in-up opacity-0 [animation-delay:450ms]"
        >
          <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-900/80 flex items-center justify-center text-purple-600 dark:text-purple-300 mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform">
            <MessageSquare className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-purple-950 dark:text-purple-100 mb-3">
            Casual Conversation
          </h3>
          <p className="text-sm text-purple-900/70 dark:text-purple-300/70 mb-6 leading-relaxed">
            Master everyday dialogue. Discuss hobbies, daily events, opinions, and personal stories with a friendly AI tutor.
          </p>
          <ul className="space-y-2.5 text-xs text-purple-900/80 dark:text-purple-200/80 font-medium">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-purple-500" />
              <span>Introduce yourself & daily life</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-purple-500" />
              <span>Express opinions naturally</span>
            </li>
          </ul>
        </div>

        {/* Card 2: Job Interview */}
        <div 
          className="bg-white dark:bg-purple-950/60 rounded-3xl p-8 shadow-xl border border-purple-100 dark:border-purple-900/60 hover:shadow-2xl hover:-translate-y-2 hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300 group cursor-default animate-fade-in-up opacity-0 [animation-delay:600ms]"
        >
          <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-900/80 flex items-center justify-center text-purple-600 dark:text-purple-300 mb-6 group-hover:scale-110 group-hover:-rotate-6 transition-transform">
            <Briefcase className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-purple-950 dark:text-purple-100 mb-3">
            Job Interview Simulation
          </h3>
          <p className="text-sm text-purple-900/70 dark:text-purple-300/70 mb-6 leading-relaxed">
            Prepare for tough career questions. Learn formal workplace phrasing and clear structured responses.
          </p>
          <ul className="space-y-2.5 text-xs text-purple-900/80 dark:text-purple-200/80 font-medium">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-purple-500" />
              <span>"Tell me about yourself"</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-purple-500" />
              <span>"Why should we hire you?"</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Dashboard Preview Banner */}
      <div 
        className="bg-gradient-to-r from-purple-900 via-purple-800 to-purple-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 animate-fade-in-up opacity-0 [animation-delay:750ms]"
      >
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-700/60 text-purple-200 text-xs font-semibold mb-4 border border-purple-500/40">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Daily Streak Tracking</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-extrabold mb-4">
            Track your daily progress and watch your fluency soar.
          </h3>
          <p className="text-purple-200/80 text-sm sm:text-base leading-relaxed mb-6">
            Get personalized stats, total practice minutes logged, and progress history saved after every voice session.
          </p>
          <button
            onClick={() => onOpenAuth("signup")}
            className="bg-white text-purple-900 hover:bg-purple-50 font-bold px-6 py-3 rounded-2xl text-sm transition-all shadow-lg hover:scale-105 active:scale-95"
          >
            Create Your Account Free →
          </button>
        </div>

        {/* Floating Mini Stats Display */}
        <div className="w-full md:w-auto flex flex-col gap-4">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-4 cursor-default hover:-translate-x-2 transition-transform duration-300">
            <div className="p-3 bg-amber-500/20 text-amber-300 rounded-xl">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-purple-200">Daily Streak</p>
              <p className="text-xl font-bold">7 Days Streak 🔥</p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-4 cursor-default hover:-translate-x-2 transition-transform duration-300">
            <div className="p-3 bg-purple-500/20 text-purple-300 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-purple-200">Practiced Today</p>
              <p className="text-xl font-bold">18 Minutes</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
