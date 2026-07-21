"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import { getUserSessions, SessionData } from "@/lib/db";
import { BookOpen, Search } from "lucide-react";

interface VocabEntry {
  word: string;
  meaning: string;
  dateLearned: Date;
  sessionMode: string;
}

export default function VocabBankPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (user) {
      getUserSessions(user.uid).then(data => {
        setSessions(data);
        setLoading(false);
      });
    }
  }, [user]);

  // Extract vocabulary from all sessions
  const vocabList = useMemo(() => {
    const words: VocabEntry[] = [];
    
    sessions.forEach(session => {
      if (!session.messages) return;
      
      const sessionDate = session.createdAt?.toDate ? session.createdAt.toDate() : new Date(session.createdAt);
      
      session.messages.forEach(msg => {
        if (msg.role === "model" && msg.feedback?.vocabulary) {
          msg.feedback.vocabulary.forEach((v: { word: string; meaning: string }) => {
            // Check if we already have this word (case-insensitive)
            const exists = words.find(w => w.word.toLowerCase() === v.word.toLowerCase());
            if (!exists) {
              words.push({
                word: v.word,
                meaning: v.meaning,
                dateLearned: sessionDate,
                sessionMode: session.mode
              });
            }
          });
        }
      });
    });

  // Sort alphabetically
    return words.sort((a, b) => a.word.localeCompare(b.word));
  }, [sessions]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeCategory]);

  const categories = useMemo(() => ["All", ...Array.from(new Set(vocabList.map(v => v.sessionMode)))], [vocabList]);

  const filteredVocab = vocabList.filter(v => {
    const matchesSearch = v.word.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          v.meaning.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "All" || v.sessionMode === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredVocab.length / ITEMS_PER_PAGE);
  const paginatedVocab = filteredVocab.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  if (!user) return null;

  return (
    <div className="text-slate-100 min-h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="mb-8 animate-fade-in-up opacity-0 [animation-delay:150ms] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center border border-purple-500/30">
              <BookOpen className="w-5 h-5 text-purple-400" />
            </div>
            Vocab Bank
          </h1>
          <p className="text-slate-400">
            Review all the advanced vocabulary the AI has taught you.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Category Filter */}
          <select 
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            className="bg-[#0A0B14] border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500 transition-colors shadow-sm cursor-pointer"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search words..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0A0B14] border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500 transition-colors placeholder:text-slate-600 shadow-sm"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : vocabList.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-12">
          <BookOpen className="w-16 h-16 text-slate-700 mb-6" />
          <h2 className="text-xl font-bold mb-2 text-slate-300">Your Vocab Bank is empty</h2>
          <p className="text-slate-500 max-w-md">
            Complete practice sessions and the AI will automatically save new vocabulary words here for you to review later.
          </p>
        </div>
      ) : filteredVocab.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-12">
          <p className="text-slate-500">No words match your search or category filter.</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up opacity-0 [animation-delay:300ms] pb-8 flex-1 content-start">
            {paginatedVocab.map((v, i) => (
              <div 
                key={i} 
                className="bg-[#0A0B14] border border-slate-800/60 rounded-2xl p-5 hover:border-purple-500/50 hover:bg-slate-900 transition-all group relative overflow-hidden shadow-sm"
              >
                {/* Subtle gradient background on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-bold text-purple-300 group-hover:text-purple-200 transition-colors">{v.word}</h3>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 bg-slate-800 px-2 py-1 rounded-md">
                      {v.sessionMode}
                    </span>
                  </div>
                  
                  <p className="text-slate-300 text-sm mb-4 leading-relaxed">
                    {v.meaning}
                  </p>
                  
                  <div className="text-xs text-slate-500 border-t border-slate-800/60 pt-3">
                    Learned on {v.dateLearned.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 py-6 border-t border-slate-800/60 mt-auto animate-fade-in-up opacity-0 [animation-delay:400ms]">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-[#0A0B14] border border-slate-700 text-slate-300 text-sm rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-sm text-slate-400">
                Page {currentPage} of {totalPages}
              </span>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-[#0A0B14] border border-slate-700 text-slate-300 text-sm rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
