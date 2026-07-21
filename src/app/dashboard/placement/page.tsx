"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { saveUserProfile } from "@/lib/db";
import { BookOpen, Zap, Target, ArrowRight } from "lucide-react";

export default function PlacementPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const levels = [
    {
      id: "Beginner (A1/A2)",
      title: "Beginner",
      subtitle: "A1/A2 Level",
      description: "I know basic words and phrases, but I struggle to have full conversations.",
      icon: <BookOpen className="w-6 h-6" />,
      color: "from-emerald-500/20 to-teal-500/20",
      borderColor: "border-emerald-500/50",
      textColor: "text-emerald-400"
    },
    {
      id: "Intermediate (B1/B2)",
      title: "Intermediate",
      subtitle: "B1/B2 Level",
      description: "I can hold conversations on familiar topics, but I make grammar mistakes and lack vocabulary.",
      icon: <Target className="w-6 h-6" />,
      color: "from-blue-500/20 to-indigo-500/20",
      borderColor: "border-blue-500/50",
      textColor: "text-blue-400"
    },
    {
      id: "Advanced (C1/C2)",
      title: "Advanced",
      subtitle: "C1/C2 Level",
      description: "I am fluent or nearly fluent. I want to learn complex idioms, phrasal verbs, and professional terminology.",
      icon: <Zap className="w-6 h-6" />,
      color: "from-purple-500/20 to-fuchsia-500/20",
      borderColor: "border-purple-500/50",
      textColor: "text-purple-400"
    }
  ];

  const handleContinue = async () => {
    if (!user || !selectedLevel) return;
    setSaving(true);
    try {
      await saveUserProfile(user.uid, {
        cefrLevel: selectedLevel
      });
      // Redirect to dashboard after saving
      router.push("/dashboard");
    } catch (error) {
      console.error("Failed to save CEFR level:", error);
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex flex-col items-center justify-center max-w-3xl mx-auto py-12">
      <div className="text-center mb-12 animate-fade-in-up">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-100 mb-4">
          What is your <span className="purple-gradient-text">English Level?</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mx-auto">
          We'll customize the AI's vocabulary, speaking speed, and feedback to perfectly match your current skills.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-12">
        {levels.map((level, i) => {
          const isSelected = selectedLevel === level.id;
          return (
            <button
              key={level.id}
              onClick={() => setSelectedLevel(level.id)}
              className={`text-left relative p-6 rounded-3xl border-2 transition-all duration-300 animate-fade-in-up flex flex-col h-full ${
                isSelected 
                  ? `${level.borderColor} bg-gradient-to-br ${level.color} shadow-[0_0_30px_rgba(0,0,0,0.2)] scale-105 z-10` 
                  : 'border-slate-800/60 bg-[#0A0B14] hover:border-slate-700 hover:bg-slate-900/50 opacity-70 hover:opacity-100'
              }`}
              style={{ animationDelay: `${(i + 1) * 150}ms` }}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 bg-slate-950/50 ${isSelected ? level.textColor : 'text-slate-500'}`}>
                {level.icon}
              </div>
              <h3 className={`text-xl font-bold mb-1 ${isSelected ? 'text-slate-100' : 'text-slate-300'}`}>
                {level.title}
              </h3>
              <p className={`text-sm font-semibold mb-4 ${isSelected ? level.textColor : 'text-slate-500'}`}>
                {level.subtitle}
              </p>
              <p className={`text-sm leading-relaxed flex-1 ${isSelected ? 'text-slate-200' : 'text-slate-400'}`}>
                {level.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="animate-fade-in-up [animation-delay:600ms]">
        <button
          onClick={handleContinue}
          disabled={!selectedLevel || saving}
          className="purple-gradient-btn text-white px-10 py-4 rounded-xl font-bold text-lg flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform shadow-[0_0_20px_rgba(124,58,237,0.3)]"
        >
          {saving ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              Continue to Dashboard
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
