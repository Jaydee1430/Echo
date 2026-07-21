"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSpeech } from "@/lib/use-speech";
import { saveSession } from "@/lib/db";
import { useRouter } from "next/navigation";
import { SCENARIOS, RolePlayScenario } from "@/lib/scenarios";
import { 
  Mic, 
  Square, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Lightbulb,
  Crosshair,
  TrendingUp,
  Users
} from "lucide-react";

interface Message {
  role: "user" | "model";
  text: string;
  feedback?: {
    grammarCorrections: { mistake: string; correction: string; explanation: string }[];
    improvedVersion: string;
    vocabulary: { word: string; meaning: string }[];
    focusArea: string;
    scores: { grammar: number; fluency: number };
  };
}

export default function RoleplayPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { isListening, transcript, error: speechError, startListening, stopListening } = useSpeech();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStarted, setIsStarted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedScenario, setSelectedScenario] = useState<RolePlayScenario | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang === 'en-US' && v.name.includes('Female')) 
        || voices.find(v => v.lang === 'en-US' && v.name.includes('Google')) 
        || voices.find(v => v.lang === 'en-US');
      
      if (preferredVoice) utterance.voice = preferredVoice;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    if (isStarted && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, transcript, isStarted]);

  const handleStart = (scenario: RolePlayScenario) => {
    setSelectedScenario(scenario);
    setIsStarted(true);
    // Kick off the conversation
    const initialText = scenario.aiFirstMessage;
    setMessages([{ role: "model", text: initialText }]);
    speakText(initialText);
  };

  const handleStopAndSend = async () => {
    stopListening();
    if (!transcript.trim() || !selectedScenario) return;

    const userMessage: Message = { role: "user", text: transcript };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsProcessing(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: userMessage.text,
          mode: "Role Play",
          scenario: selectedScenario.systemInstruction,
          history: messages.map(m => ({ role: m.role, text: m.text })),
          userId: user?.uid
        }),
      });

      if (!res.ok) {
        let errorMessage = "Failed to get response from AI";
        try {
          const errData = await res.json();
          if (errData.error) errorMessage = errData.error;
        } catch (e) {}
        throw new Error(errorMessage);
      }

      const data = await res.json();
      const aiMessage: Message = {
        role: "model",
        text: data.aiResponse,
        feedback: data.feedback
      };

      setMessages([...newMessages, aiMessage]);
      speakText(data.aiResponse);

    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinishPractice = async () => {
    if (!user || messages.length === 0 || !selectedScenario) return;
    
    let totalGrammar = 0;
    let totalFluency = 0;
    let feedbackCount = 0;

    messages.forEach(m => {
      if (m.role === "model" && m.feedback) {
        totalGrammar += m.feedback.scores.grammar;
        totalFluency += m.feedback.scores.fluency;
        feedbackCount++;
      }
    });

    const avgGrammar = feedbackCount > 0 ? Number((totalGrammar / feedbackCount).toFixed(1)) : 0;
    const avgFluency = feedbackCount > 0 ? Number((totalFluency / feedbackCount).toFixed(1)) : 0;
    const durationMins = Math.max(1, feedbackCount * 2);

    try {
      await saveSession({
        userId: user.uid,
        mode: "Role Play",
        scenario: selectedScenario.title,
        durationMins,
        avgGrammar,
        avgFluency,
        messages
      });
      router.push("/dashboard");
    } catch (err) {
      setError("Failed to save your session progress.");
    }
  };

  const categories = ["All", ...Array.from(new Set(SCENARIOS.map(s => s.category)))];
  const filteredScenarios = activeCategory === "All" 
    ? SCENARIOS 
    : SCENARIOS.filter(s => s.category === activeCategory);

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col relative text-slate-100">
      
      {speechError && (
        <div className="w-full bg-red-900/50 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl text-sm text-center mb-6 shrink-0 shadow-lg flex items-center justify-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {speechError}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 shrink-0 animate-fade-in-up opacity-0 [animation-delay:150ms]">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-500" />
            {isStarted && selectedScenario ? selectedScenario.title : "Role Play"}
          </h1>
          <p className="text-sm text-slate-400">
            {isStarted ? selectedScenario?.category : "Choose a real-world scenario to practice."}
          </p>
        </div>
      </div>

      {/* Main Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 mb-6 shadow-inner scroll-smooth relative animate-fade-in-up opacity-0 [animation-delay:300ms]"
      >
        {!isStarted ? (
          <div className="h-full flex flex-col">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-slate-800/60">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === cat 
                      ? "bg-purple-600 text-white shadow-[0_0_10px_rgba(147,51,234,0.3)]" 
                      : "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-700/50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Scenario Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
              {filteredScenarios.map(scenario => (
                <div 
                  key={scenario.id}
                  onClick={() => handleStart(scenario)}
                  className="bg-[#121626] border border-slate-700/50 rounded-xl p-5 cursor-pointer hover:border-purple-500/50 hover:bg-slate-800/80 transition-all group shadow-sm hover:shadow-lg"
                >
                  <div className="text-xs font-semibold text-purple-400 mb-2 uppercase tracking-wider">{scenario.category}</div>
                  <h3 className="font-bold text-slate-200 mb-2 group-hover:text-white">{scenario.title}</h3>
                  <p className="text-sm text-slate-400 line-clamp-3">{scenario.description}</p>
                  
                  <div className="mt-4 pt-4 border-t border-slate-700/50 flex justify-end">
                    <span className="text-xs font-semibold text-purple-400 group-hover:text-purple-300">Select &rarr;</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div className={`max-w-[85%] sm:max-w-[70%] p-4 rounded-2xl ${
                  msg.role === "user" 
                    ? "bg-purple-600 text-white rounded-br-sm shadow-[0_4px_15px_rgba(147,51,234,0.3)]" 
                    : "bg-slate-800 text-slate-100 rounded-bl-sm border border-slate-700 shadow-md"
                }`}>
                  <p className="leading-relaxed">{msg.text}</p>
                </div>

                {msg.role === "model" && msg.feedback && (
                  <div className="mt-3 max-w-[95%] sm:max-w-[85%] bg-[#121626] border border-slate-700/50 rounded-xl p-5 shadow-lg w-full">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-700/50">
                      <Lightbulb className="w-5 h-5 text-amber-400" />
                      <h3 className="font-bold text-slate-200 text-sm">Feedback on your previous turn</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 flex-1 flex flex-col items-center">
                            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Grammar</p>
                            <p className="text-2xl font-bold text-green-400">{msg.feedback.scores.grammar}<span className="text-sm text-slate-500">/10</span></p>
                          </div>
                          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 flex-1 flex flex-col items-center">
                            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Fluency</p>
                            <p className="text-2xl font-bold text-blue-400">{msg.feedback.scores.fluency}<span className="text-sm text-slate-500">/10</span></p>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400 font-semibold mb-2">Native-Sounding Rewrite:</p>
                          <p className="text-sm text-slate-300 italic bg-slate-900/50 p-3 rounded-lg border border-slate-800 border-l-2 border-l-purple-500">
                            "{msg.feedback.improvedVersion}"
                          </p>
                        </div>

                        {msg.feedback.focusArea && (
                          <div>
                            <p className="text-xs text-slate-400 font-semibold mb-2 flex items-center gap-1">
                              <Crosshair className="w-3 h-3" /> Focus Area:
                            </p>
                            <p className="text-sm text-rose-300">{msg.feedback.focusArea}</p>
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        {msg.feedback.grammarCorrections.length > 0 ? (
                          <div>
                            <p className="text-xs text-slate-400 font-semibold mb-2 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3 text-orange-400" /> Corrections:
                            </p>
                            <ul className="space-y-2">
                              {msg.feedback.grammarCorrections.map((corr, i) => (
                                <li key={i} className="text-xs bg-slate-900/50 p-2 rounded-md border border-slate-800">
                                  <span className="line-through text-red-400 mr-2">{corr.mistake}</span>
                                  <span className="text-green-400 font-semibold mr-2">{corr.correction}</span>
                                  <p className="text-slate-500 mt-1">{corr.explanation}</p>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div>
                            <p className="text-xs text-slate-400 font-semibold mb-2 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-green-400" /> Corrections:
                            </p>
                            <p className="text-sm text-green-400">Perfect grammar! No corrections needed.</p>
                          </div>
                        )}

                        {msg.feedback.vocabulary.length > 0 && (
                          <div>
                            <p className="text-xs text-slate-400 font-semibold mb-2 flex items-center gap-1">
                              <TrendingUp className="w-3 h-3 text-blue-400" /> Expand Your Vocabulary:
                            </p>
                            <ul className="space-y-1">
                              {msg.feedback.vocabulary.map((v, i) => (
                                <li key={i} className="text-xs">
                                  <span className="font-semibold text-purple-300">{v.word}:</span> <span className="text-slate-400">{v.meaning}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isListening && (
              <div className="flex flex-col items-end animate-fade-in-up">
                <div className="max-w-[85%] sm:max-w-[70%] p-4 rounded-2xl bg-purple-600/50 border border-purple-500/30 text-white rounded-br-sm">
                  <p className="leading-relaxed flex items-center gap-2">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></span>
                    </span>
                    {transcript || "Listening..."}
                  </p>
                </div>
              </div>
            )}
            
            {isProcessing && (
              <div className="flex flex-col items-start animate-fade-in-up">
                <div className="max-w-[85%] sm:max-w-[70%] p-4 rounded-2xl bg-slate-800 text-slate-100 rounded-bl-sm border border-slate-700 shadow-md">
                  <p className="leading-relaxed flex items-center gap-2 text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    AI is thinking...
                  </p>
                </div>
              </div>
            )}
            
            {error && (
              <div className="text-center p-3 bg-red-500/20 text-red-300 rounded-xl border border-red-500/30 text-sm">
                {error}
              </div>
            )}
            {speechError && !error && (
              <div className="text-center p-3 bg-orange-500/20 text-orange-300 rounded-xl border border-orange-500/30 text-sm">
                {speechError}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Recording Controls */}
      {isStarted && (
        <>
          <div className="shrink-0 flex items-center justify-center pt-2 animate-fade-in-up opacity-0 [animation-delay:450ms]">
            {(!isListening) ? (
              <div className="flex items-center justify-between w-full max-w-sm">
                <div className="w-20"></div>
                <button
                  onClick={startListening}
                  disabled={!!speechError || isProcessing}
                  className="group relative flex items-center justify-center w-20 h-20 bg-purple-600 rounded-full hover:bg-purple-500 transition-colors shadow-[0_0_20px_rgba(147,51,234,0.4)] hover:shadow-[0_0_30px_rgba(147,51,234,0.6)] disabled:opacity-50 disabled:cursor-not-allowed mx-auto"
                >
                  <Mic className="w-8 h-8 text-white group-hover:scale-110 transition-transform" />
                </button>
                <div className="w-20 flex justify-end">
                  {messages.length > 0 && (
                    <button 
                      onClick={handleFinishPractice}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
                    >
                      End & Save
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <button
                onClick={handleStopAndSend}
                className="group relative flex items-center justify-center w-20 h-20 bg-rose-600 rounded-full hover:bg-rose-500 transition-colors shadow-[0_0_20px_rgba(225,29,72,0.4)] animate-pulse"
              >
                <div className="absolute inset-0 rounded-full border-4 border-rose-400/50 animate-ping"></div>
                <Square className="w-8 h-8 text-white group-hover:scale-90 transition-transform fill-white" />
              </button>
            )}
          </div>
          <p className="text-center text-xs text-slate-500 mt-4">
            {isListening ? "Tap square to stop and send" : "Tap microphone to speak"}
          </p>
        </>
      )}

    </div>
  );
}
