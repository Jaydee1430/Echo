"use client";

import React, { useEffect, useState, useMemo } from "react";
import { BarChart2, TrendingUp, BookOpen, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getUserSessions, SessionData } from "@/lib/db";

export default function FeedbackPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getUserSessions(user.uid).then(data => {
        // Reverse copy so chronological for the chart (oldest first)
        setSessions([...data].reverse());
        setLoading(false);
      }).catch(err => {
        console.error("Feedback page data load error:", err);
        setLoading(false);
      });
    }
  }, [user]);

  // Aggregate Data
  const recentSessions = useMemo(() => sessions.slice(-7), [sessions]);
  
  const growth = useMemo(() => {
    if (sessions.length < 2) return "+0.0";
    const first = sessions[0];
    const last = sessions[sessions.length - 1];
    const oldest = ((first.avgGrammar || 0) + (first.avgFluency || 0)) / 2;
    const newest = ((last.avgGrammar || 0) + (last.avgFluency || 0)) / 2;
    const diff = newest - oldest;
    return diff >= 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1);
  }, [sessions]);

  const topFocusArea = useMemo(() => {
    if (sessions.length === 0) return "Not enough data yet.";
    // Get the focus area from the last session that actually has messages
    const lastSessionWithMessages = [...sessions].reverse().find(s => s.messages && s.messages.length > 0);
    if (!lastSessionWithMessages) return "Keep practicing!";
    const lastAiMsg = [...lastSessionWithMessages.messages].reverse().find(m => m.role === "model" && m.feedback);
    if (lastAiMsg && lastAiMsg.feedback) {
      return lastAiMsg.feedback.focusArea;
    }
    return "Keep practicing!";
  }, [sessions]);

  const vocabList = useMemo(() => {
    const vocab = new Map<string, string>();
    sessions.forEach(session => {
      session.messages?.forEach(m => {
        if (m.role === "model" && m.feedback?.vocabulary) {
          m.feedback.vocabulary.forEach((v: any) => {
            if (!vocab.has(v.word)) {
              vocab.set(v.word, v.meaning);
            }
          });
        }
      });
    });
    return Array.from(vocab.entries()).map(([word, meaning]) => ({ word, meaning })).slice(0, 12);
  }, [sessions]);

  if (loading) {
    return <div className="animate-pulse flex items-center justify-center h-64"><BarChart2 className="w-8 h-8 text-purple-500 animate-bounce" /></div>;
  }

  return (
    <div className="animate-fade-in text-slate-100 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <BarChart2 className="w-8 h-8 text-blue-500" />
          Analytics & Feedback
        </h1>
        <p className="text-slate-400">Track your overall performance and focus on your improvement areas.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Main Chart Area */}
        <div className="lg:col-span-2 bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold">Performance Over Time</h3>
            <select className="bg-slate-900 border border-slate-800 text-sm text-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:border-purple-500">
              <option>Last 7 Sessions</option>
            </select>
          </div>
          
          <div className="h-64 flex items-end justify-between gap-2 px-2">
            {recentSessions.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-slate-500">No session data available yet.</div>
            ) : (
              recentSessions.map((session, i) => (
                <div key={session.id} className="flex flex-col items-center gap-2 flex-1 group">
                  <div className="w-full flex justify-center items-end h-48 bg-slate-900/30 rounded-lg relative overflow-hidden group-hover:bg-slate-900/60 transition-colors">
                    <div 
                      className="w-1/2 bg-gradient-to-t from-purple-900/50 to-purple-500 rounded-t-sm mx-1 transition-all duration-1000"
                      style={{ height: `${(session.avgGrammar / 10) * 100}%` }}
                    ></div>
                    <div 
                      className="w-1/2 bg-gradient-to-t from-blue-900/50 to-blue-500 rounded-t-sm mx-1 transition-all duration-1000"
                      style={{ height: `${(session.avgFluency / 10) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] text-slate-500 whitespace-nowrap">Session {i + 1}</span>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-slate-800/50">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span className="text-xs text-slate-400">Grammar Score</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-xs text-slate-400">Fluency Score</span>
            </div>
          </div>
        </div>

        {/* Stats Column */}
        <div className="space-y-6">
          <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2 text-green-400">
              <TrendingUp className="w-5 h-5" /> Overall Growth
            </h3>
            <p className="text-3xl font-bold mb-1">{growth} <span className="text-sm font-normal text-slate-500">points</span></p>
            <p className="text-sm text-slate-400">Compared to your very first practice session.</p>
          </div>

          <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2 text-rose-400">
              <AlertCircle className="w-5 h-5" /> Top Focus Area
            </h3>
            <div className="bg-slate-900/50 border border-rose-900/30 p-4 rounded-xl">
              <p className="text-sm font-semibold text-rose-200 mb-1 line-clamp-3">{topFocusArea}</p>
              <p className="text-xs text-slate-400 mt-2">Based on your most recent session.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Vocabulary Vault */}
      <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 shadow-sm">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-purple-500" />
          Vocabulary Vault
        </h3>
        <p className="text-sm text-slate-400 mb-6">Words the AI has suggested you use to sound more native.</p>
        
        {vocabList.length === 0 ? (
          <div className="text-center py-8 text-slate-500">Complete more sessions to build your vocabulary vault!</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vocabList.map((v, i) => (
              <div key={i} className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 hover:border-purple-500/30 transition-colors">
                <p className="font-bold text-purple-300 mb-1 capitalize">{v.word}</p>
                <p className="text-xs text-slate-400">{v.meaning}</p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
