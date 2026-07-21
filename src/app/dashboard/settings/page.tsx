"use client";

import React, { useState, useEffect } from "react";
import { Settings, Moon, Mic, ShieldAlert, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getUserSettings, saveUserSettings, UserSettings } from "@/lib/db";

export default function SettingsPage() {
  const { user } = useAuth();
  
  const [settings, setSettings] = useState<UserSettings>({
    theme: "dark",
    aiVoice: "google-female",
    difficulty: "intermediate"
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      getUserSettings(user.uid).then(data => {
        if (data) setSettings(data);
      });
    }
  }, [user]);

  const handleChange = async (key: keyof UserSettings, value: string) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    if (user) {
      setIsSaving(true);
      try {
        await saveUserSettings(user.uid, newSettings);
      } catch (err) {
        console.error("Failed to save settings:", err);
      } finally {
        setIsSaving(false);
      }
    }
  };

  if (!user) return null;

  return (
    <div className="text-slate-100 max-w-4xl mx-auto">
      <div className="mb-8 animate-fade-in-up opacity-0 [animation-delay:150ms]">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Settings className="w-8 h-8 text-purple-500" />
          Settings
        </h1>
        <p className="text-slate-400">Configure your application preferences and account security.</p>
      </div>

      <div className="space-y-8">
        
        {/* Appearance */}
        <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-8 animate-fade-in-up opacity-0 [animation-delay:300ms]">
          <div className="flex justify-between items-center mb-6 border-b border-slate-800/60 pb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Moon className="w-5 h-5 text-blue-400" /> Appearance
            </h3>
            {isSaving && <span className="text-xs text-purple-400 animate-pulse">Saving...</span>}
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-200">Theme Preference</p>
              <p className="text-sm text-slate-500">Echo is optimized for Dark Mode to reduce eye strain during late night practice.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-1 flex">
              <button className="px-4 py-2 text-sm font-medium text-slate-500 cursor-not-allowed">Light</button>
              <button className="px-4 py-2 text-sm font-medium bg-slate-800 text-purple-400 rounded-md shadow-sm">Dark (Default)</button>
            </div>
          </div>
        </div>

        {/* AI & Voice */}
        <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-8 animate-fade-in-up opacity-0 [animation-delay:450ms]">
          <h3 className="text-lg font-bold mb-6 border-b border-slate-800/60 pb-4 flex items-center gap-2">
            <Mic className="w-5 h-5 text-green-400" /> AI Coach Preferences
          </h3>
          
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-200">AI Voice Model</p>
                <p className="text-sm text-slate-500">Choose the voice the AI uses to speak back to you.</p>
              </div>
              <select 
                value={settings.aiVoice}
                onChange={(e) => handleChange("aiVoice", e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-500 w-full sm:w-48 appearance-none"
              >
                <option value="google-female">Standard Female (US)</option>
                <option value="google-male">Standard Male (US)</option>
                <option value="google-uk">British English</option>
              </select>
            </div>

            <div className="w-full h-px bg-slate-800/50"></div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-200">Grading Strictness</p>
                <p className="text-sm text-slate-500">How strictly should the AI correct your grammar and fluency?</p>
              </div>
              <select 
                value={settings.difficulty}
                onChange={(e) => handleChange("difficulty", e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-500 w-full sm:w-48 appearance-none"
              >
                <option value="lenient">Lenient (Beginner)</option>
                <option value="intermediate">Balanced (Intermediate)</option>
                <option value="strict">Strict (Advanced)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-[#0A0B14] border border-rose-900/30 rounded-3xl p-8 animate-fade-in-up opacity-0 [animation-delay:600ms]">
          <h3 className="text-lg font-bold mb-6 border-b border-rose-900/30 pb-4 flex items-center gap-2 text-rose-500">
            <ShieldAlert className="w-5 h-5" /> Danger Zone
          </h3>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="font-semibold text-slate-200">Delete Account</p>
              <p className="text-sm text-slate-500 mt-1 max-w-md">
                Permanently delete your account, all conversation history, and learning progress. This action cannot be undone.
              </p>
            </div>
            <button className="shrink-0 flex items-center justify-center gap-2 px-6 py-3 border border-rose-900 text-rose-500 font-bold rounded-xl hover:bg-rose-950 transition-colors">
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
