"use client";

import React, { useEffect, useState } from "react";
import { History, MessageSquare, Briefcase, ChevronRight, Clock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getUserSessions, SessionData } from "@/lib/db";

export default function HistoryPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);

  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      getUserSessions(user.uid).then(data => {
        setSessions(data);
        setLoading(false);
      });
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="text-slate-100 max-w-5xl mx-auto">
      <div className="mb-8 animate-fade-in-up opacity-0 [animation-delay:150ms]">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <History className="w-8 h-8 text-purple-500" />
          Conversation History
        </h1>
        <p className="text-slate-400">Review your past practice sessions and track your progress over time.</p>
      </div>

      <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-2 sm:p-6 shadow-sm animate-fade-in-up opacity-0 [animation-delay:300ms]">
        <div className="space-y-4">
          {loading ? (
            <p className="p-4 text-slate-500 text-center">Loading sessions...</p>
          ) : sessions.length === 0 ? (
            <p className="p-4 text-slate-500 text-center">No practice sessions found. Time to start speaking!</p>
          ) : (
            sessions.map((session, i) => {
              const isExpanded = expandedSessionId === (session.id || String(i));
              return (
                <div key={session.id || i} className="flex flex-col rounded-2xl border border-slate-800/60 bg-[#121626]/50 overflow-hidden">
                  {/* Session Header Card */}
                  <div 
                    onClick={() => setExpandedSessionId(isExpanded ? null : (session.id || String(i)))}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-slate-900/60 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${session.mode === "Job Interview" ? "bg-purple-500/10" : "bg-green-500/10"}`}>
                        {session.mode === "Job Interview" ? <Briefcase className={`w-6 h-6 text-purple-500`} /> : <MessageSquare className={`w-6 h-6 text-green-500`} />}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-200 group-hover:text-purple-400 transition-colors">
                          {session.mode}
                        </h3>
                        {session.jobRole && <p className="text-xs text-purple-400 font-medium mb-1">Role: {session.jobRole}</p>}
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span>
                            {(() => {
                              if (!session.createdAt) return "Unknown Date";
                              const d = session.createdAt instanceof Date ? session.createdAt : new Date(session.createdAt);
                              return isNaN(d.getTime()) ? "Unknown Date" : `${d.toLocaleDateString()} at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
                            })()}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {session.durationMins || 0} min</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pl-16 sm:pl-0">
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Grammar</p>
                          <p className="text-sm font-bold text-slate-200">{(session.avgGrammar ?? 0).toFixed(1)} <span className="text-xs text-slate-600 font-normal">/ 10</span></p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Fluency</p>
                          <p className="text-sm font-bold text-slate-200">{(session.avgFluency ?? 0).toFixed(1)} <span className="text-xs text-slate-600 font-normal">/ 10</span></p>
                        </div>
                      </div>
                      
                      <ChevronRight className={`w-5 h-5 text-slate-600 group-hover:text-purple-500 transition-transform ${isExpanded ? "rotate-90 text-purple-500" : ""}`} />
                    </div>
                  </div>

                  {/* Expanded Transcript */}
                  {isExpanded && (
                    <div className="p-4 border-t border-slate-800/60 bg-[#0A0B14] max-h-96 overflow-y-auto space-y-4">
                      {session.messages?.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                          <div 
                            className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl ${
                              msg.role === "user" 
                                ? "bg-purple-600 text-white rounded-br-sm shadow-md" 
                                : "bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700"
                            }`}
                          >
                            <p className="text-sm leading-relaxed">{msg.text}</p>
                          </div>
                        </div>
                      ))}
                      {!session.messages?.length && (
                        <p className="text-sm text-slate-500 text-center py-4">No transcript available for this session.</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
        
        <div className="mt-6 pt-6 border-t border-slate-800/60 flex justify-center">
          <button className="px-6 py-2 border border-slate-700 text-slate-300 text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors">
            Load More Sessions
          </button>
        </div>
      </div>
    </div>
  );
}
