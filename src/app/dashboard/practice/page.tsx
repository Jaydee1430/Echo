"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSpeech } from "@/lib/use-speech";
import { saveSession } from "@/lib/db";
import { useRouter } from "next/navigation";
import { 
  Mic, 
  Square, 
  Loader2, 
  Volume2, 
  CheckCircle2, 
  AlertCircle,
  Lightbulb,
  Crosshair,
  TrendingUp,
  RefreshCcw,
  Briefcase,
  MessageSquare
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

export default function PracticePage() {
  const { user } = useAuth();
  const router = useRouter();
  const { isListening, transcript, error: speechError, startListening, stopListening } = useSpeech();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<"Casual Conversation" | "Job Interview">("Casual Conversation");
  const [jobRole, setJobRole] = useState("");
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  const [isCasualStarted, setIsCasualStarted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Stop any playing speech when component unmounts
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Stop any current speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang === 'en-US' && v.name.includes('Female')) 
        || voices.find(v => v.lang === 'en-US' && v.name.includes('Google')) 
        || voices.find(v => v.lang === 'en-US');
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, transcript]);

  const handleStartCasual = () => {
    const topics = [
      "travel. What is the most memorable trip you've ever taken?",
      "food. What is your favorite dish to cook or eat, and why?",
      "hobbies. What do you like to do in your free time?",
      "movies. What is a movie you recently watched that you'd recommend?",
      "technology. How do you think AI will change our lives in the next 10 years?"
    ];
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    const initialText = `Hi there! I'm your AI speaking coach. Let's have a casual chat today. How about we talk about ${randomTopic}`;
    
    setIsCasualStarted(true);
    setMessages([{ role: "model", text: initialText }]);
    speakText(initialText);
  };

  const handleStartInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobRole.trim()) return;
    setIsInterviewStarted(true);
    
    const initialText = `Welcome to your mock interview for the ${jobRole} position. I'll be your interviewer today. To start off, could you please introduce yourself and tell me a bit about your background?`;
    setMessages([{ role: "model", text: initialText }]);
    speakText(initialText);
  };

  // Handle Stop Recording & Send to AI
  const handleStopAndSend = async () => {
    stopListening();
    if (!transcript.trim()) return;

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
          mode,
          jobRole: mode === "Job Interview" ? jobRole : undefined,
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
      console.error(err);
      setError(err.message || "An error occurred while talking to the AI.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinishPractice = async () => {
    if (!user || messages.length === 0) return;
    
    // Calculate averages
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
    
    // For MVP, duration is estimated by messages count (e.g. 2 mins per exchange)
    const durationMins = Math.max(1, feedbackCount * 2);

    try {
      await saveSession({
        userId: user.uid,
        mode,
        jobRole: mode === "Job Interview" ? jobRole : null,
        durationMins,
        avgGrammar,
        avgFluency,
        messages
      });
      router.push("/dashboard");
    } catch (err) {
      console.error("Failed to save session:", err);
      setError("Failed to save your session progress.");
    }
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col relative text-slate-100">
      
      {speechError && (
        <div className="w-full bg-red-900/50 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl text-sm text-center mb-6 shrink-0 shadow-lg flex items-center justify-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {speechError}
        </div>
      )}

      {/* Mode Selector Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            AI Speaking Practice
          </h1>
          <p className="text-sm text-slate-400">Speak naturally. The AI will respond and evaluate your English.</p>
        </div>
        
        <div className="flex bg-[#0A0B14] p-1 rounded-xl border border-slate-800/60">
          <button
            onClick={() => { 
              setMode("Casual Conversation"); 
              setMessages([]); 
              setIsInterviewStarted(false);
              setIsCasualStarted(false);
            }}
            disabled={messages.length > 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              mode === "Casual Conversation" ? "bg-purple-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <MessageSquare className="w-4 h-4" />
            Casual
          </button>
          <button
            onClick={() => { 
              setMode("Job Interview"); 
              setMessages([]);
              setIsInterviewStarted(false);
              setIsCasualStarted(false);
              setJobRole("");
            }}
            disabled={messages.length > 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              mode === "Job Interview" ? "bg-purple-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Briefcase className="w-4 h-4" />
            Interview
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 mb-6 space-y-6 shadow-inner scroll-smooth relative"
      >
        {mode === "Casual Conversation" && !isCasualStarted ? (
          <div className="h-full flex flex-col items-center justify-center text-center w-full max-w-md mx-auto">
            <MessageSquare className="w-12 h-12 text-purple-500 mb-6" />
            <h2 className="text-2xl font-bold mb-3">Casual Conversation</h2>
            <p className="text-slate-400 mb-8">
              Practice your everyday English. The AI will randomly select a topic like travel, food, or hobbies and ask you a question to get started.
            </p>
            <button 
              onClick={handleStartCasual}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(147,51,234,0.3)]"
            >
              Start Conversation
            </button>
          </div>
        ) : mode === "Job Interview" && !isInterviewStarted ? (
          <div className="h-full flex flex-col items-center justify-center text-center w-full max-w-md mx-auto">
            <Briefcase className="w-12 h-12 text-purple-500 mb-6" />
            <h2 className="text-2xl font-bold mb-3">Set Up Your Interview</h2>
            <p className="text-slate-400 mb-8">
              What field or specific job role are you interviewing for? The AI will generate tailored questions for this position.
            </p>
            <form onSubmit={handleStartInterview} className="w-full">
              <input 
                type="text" 
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                placeholder="e.g. Senior Frontend Developer" 
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-500 transition-colors mb-4"
                autoFocus
              />
              <button 
                type="submit"
                disabled={!jobRole.trim()}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(147,51,234,0.3)]"
              >
                Start Interview
              </button>
            </form>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
            
            {/* Bubble */}
            <div 
              className={`max-w-[85%] sm:max-w-[70%] p-4 rounded-2xl ${
                msg.role === "user" 
                  ? "bg-purple-600 text-white rounded-br-sm shadow-[0_4px_15px_rgba(147,51,234,0.3)]" 
                  : "bg-slate-800 text-slate-100 rounded-bl-sm border border-slate-700 shadow-md"
              }`}
            >
              <p className="leading-relaxed">{msg.text}</p>
            </div>

            {/* AI Feedback Panel */}
            {msg.role === "model" && msg.feedback && (
              <div className="mt-3 max-w-[95%] sm:max-w-[85%] bg-[#121626] border border-slate-700/50 rounded-xl p-5 shadow-lg w-full">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-700/50">
                  <Lightbulb className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-slate-200 text-sm">Feedback on your previous turn</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Scores & Improvements */}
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

                  {/* Corrections & Vocab */}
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

        {/* Live Transcript Bubble */}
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
        
        {/* Processing State */}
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
          </>
        )}
      </div>

      {/* Recording Controls */}
      <div className="shrink-0 flex items-center justify-center pt-2">
        {(!isListening) ? (
          <div className="flex items-center justify-between w-full max-w-sm">
            <div className="w-20"></div> {/* Spacer for centering */}
            <button
              onClick={startListening}
              disabled={!!speechError || isProcessing || (mode === "Job Interview" && !isInterviewStarted) || (mode === "Casual Conversation" && !isCasualStarted)}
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

    </div>
  );
}
