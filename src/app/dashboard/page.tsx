"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { getUserSessions, SessionData, getUserProfile, UserProfile } from "@/lib/db";
import {
  Flame,
  Clock,
  MessageSquare,
  Star,
  Mic,
  BookOpen,
  Crosshair,
  Briefcase,
  Plane,
  TrendingUp
} from "lucide-react";
import { ProgressChart } from "@/app/components/progress-chart";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      Promise.all([
        getUserSessions(user.uid),
        getUserProfile(user.uid)
      ]).then(([sessionsData, profileData]) => {
        setSessions(sessionsData);
        setProfile(profileData);
        setLoading(false);
      }).catch(err => {
        console.error("Dashboard data load error:", err);
        setLoading(false);
      });
    }
  }, [user]);

  if (!user) return null;

  // Calculate metrics
  const today = new Date();
  const practiceToday = sessions
    .filter(s => {
      if (!s.createdAt) return false;
      const d = s.createdAt instanceof Date ? s.createdAt : new Date(s.createdAt);
      return !isNaN(d.getTime()) && d.toDateString() === today.toDateString();
    })
    .reduce((sum, s) => sum + (s.durationMins || 0), 0);

  let totalGrammar = 0;
  let totalFluency = 0;
  let sessionsWithScores = 0;

  sessions.forEach(s => {
    if ((s.avgGrammar || 0) > 0 && (s.avgFluency || 0) > 0) {
      totalGrammar += s.avgGrammar;
      totalFluency += s.avgFluency;
      sessionsWithScores++;
    }
  });

  const avgScore = sessionsWithScores > 0
    ? ((totalGrammar + totalFluency) / (sessionsWithScores * 2)).toFixed(1)
    : "0.0";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="text-slate-100">
      {/* Greeting */}
      <div className="mb-8 animate-fade-in-up opacity-0 [animation-delay:150ms]">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          {getGreeting()}, {user.displayName?.split(" ")[0] || user.email?.split("@")[0]}! <span className="text-2xl"></span>
        </h1>
        <p className="text-slate-400">
          Ready to improve your English today? <br />
          <span className="text-slate-500 text-sm">Practice for just 10 minutes to keep your streak alive.</span>
        </p>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 animate-fade-in-up opacity-0 [animation-delay:300ms]">
        {/* Current Streak */}
        <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-4 mb-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${profile?.streak ? 'bg-orange-500/20 border-orange-500/30' : 'bg-slate-800/50 border-slate-700'}`}>
              <Flame className={`w-6 h-6 ${profile?.streak ? 'text-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]' : 'text-slate-500'}`} />
            </div>
            <div>
              <p className="text-slate-400 font-medium">Current Streak</p>
              <h3 className="text-2xl font-bold text-slate-100">{loading ? "-" : (profile?.streak || 0)} <span className="text-sm font-normal text-slate-500">days</span></h3>
            </div>
          </div>
        </div>

        {/* Conversations */}
        <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center border border-blue-500/30">
              <MessageSquare className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-slate-400 font-medium">Conversations</p>
              <h3 className="text-2xl font-bold text-slate-100">{loading ? "-" : sessions.length} <span className="text-sm font-normal text-slate-500">total</span></h3>
            </div>
          </div>
        </div>

        {/* Average Score */}
        <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-2xl flex items-center justify-center border border-green-500/30">
              <Star className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-slate-400 font-medium">Average Score</p>
              <h3 className="text-2xl font-bold text-slate-100">{loading ? "-" : avgScore} <span className="text-sm font-normal text-slate-500">/ 10</span></h3>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up opacity-0 [animation-delay:450ms]">

        {/* Left Column (Spans 2) */}
        <div className="lg:col-span-2 space-y-6">

          {/* Continue Speaking */}
          <div className="relative bg-gradient-to-br from-[#1A103C] to-[#0A0B14] border border-purple-900/50 rounded-3xl p-8 overflow-hidden group">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-purple-600/20 transition-all duration-500"></div>

            <div className="relative z-10">
              <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 text-xs font-semibold rounded-full mb-4 border border-purple-500/30">
                Continue Your Journey
              </span>
              <h2 className="text-2xl font-bold mb-2">Continue Speaking</h2>
              <p className="text-slate-400 text-sm mb-8">Pick up where you left off</p>

              <button
                onClick={() => router.push('/dashboard/casual')}
                className="purple-gradient-btn text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_20px_rgba(124,58,237,0.3)]"
              >
                <MessageSquare className="w-4 h-4" />
                Continue Session
              </button>
            </div>

            {/* Abstract Star/Shooting Star graphic using CSS */}
            <div className="absolute right-8 bottom-8 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-700">
              <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M100 20 L80 40 M110 30 L90 50 M90 10 L70 30" stroke="#9333EA" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />
                <path d="M85 25 Q 50 60 10 90" stroke="url(#paint0_linear)" strokeWidth="3" fill="none" />
                <path d="M95 35 Q 60 70 20 100" stroke="url(#paint0_linear)" strokeWidth="1.5" fill="none" opacity="0.6" />
                <path d="M75 15 Q 40 50 0 80" stroke="url(#paint0_linear)" strokeWidth="1.5" fill="none" opacity="0.6" />
                <circle cx="95" cy="25" r="3" fill="#C084FC" className="animate-ping" />
                <circle cx="95" cy="25" r="4" fill="#E9D5FF" />
                <defs>
                  <linearGradient id="paint0_linear" x1="85" y1="25" x2="10" y2="90" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#9333EA" />
                    <stop offset="1" stopColor="#9333EA" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">

          {/* Progress Chart */}
          <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 relative overflow-hidden shadow-sm">
            <div className="flex justify-between items-start mb-2 relative z-10">
              <h3 className="font-bold text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-500" /> 
                Score History
              </h3>
            </div>
            
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <ProgressChart sessions={sessions} />
            )}
          </div>
          {/* Recent Sessions */}
          <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
            <h3 className="font-bold text-slate-100 mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-500" /> Your Recent Sessions
            </h3>

            <div className="space-y-4">
              {loading ? (
                <p className="text-slate-500 text-sm">Loading sessions...</p>
              ) : sessions.length === 0 ? (
                <p className="text-slate-500 text-sm">No practice sessions yet. Start one today!</p>
              ) : (
                sessions.slice(0, 3).map((session, i) => (
                  <div key={session.id || i} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-900/50 transition-colors border border-transparent hover:border-slate-800/60 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${session.mode === "Job Interview" ? "bg-purple-500/20 text-purple-400" : "bg-green-500/20 text-green-400"}`}>
                        {session.mode === "Job Interview" ? <Briefcase className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-200 text-sm">{session.mode}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          {session.createdAt?.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-200">
                        {((session.avgGrammar + session.avgFluency) / 2).toFixed(1)} <span className="text-[10px] text-slate-500 font-normal">avg</span>
                      </p>
                      <p className="text-xs text-slate-500">{session.durationMins}m</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => router.push('/dashboard/history')}
              className="w-full mt-4 pt-4 text-xs text-slate-400 hover:text-purple-400 font-medium transition-colors border-t border-slate-800/50 flex items-center justify-center gap-1"
            >
              View All Conversations <span className="text-lg leading-none">&rarr;</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
