"use client";

import React, { useEffect, useState } from "react";
import { User, Mail, Target, Award, Camera } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getUserProfile, saveUserProfile, UserProfile } from "@/lib/db";

export default function ProfilePage() {
  const { user } = useAuth();
  
  const [profile, setProfile] = useState<UserProfile>({
    displayName: "",
    englishLevel: "Intermediate (B1-B2)",
    dailyGoalMins: "15 minutes"
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile(prev => ({ ...prev, displayName: user.displayName || "" }));
      getUserProfile(user.uid).then(data => {
        if (data) {
          setProfile({
            displayName: data.displayName || user.displayName || "",
            englishLevel: data.englishLevel || "Intermediate (B1-B2)",
            dailyGoalMins: data.dailyGoalMins || "15 minutes"
          });
        }
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await saveUserProfile(user.uid, profile);
      alert("Profile saved successfully!");
    } catch (err) {
      console.error("Failed to save profile:", err);
      alert("Failed to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="text-slate-100 max-w-4xl mx-auto">
      <div className="mb-8 animate-fade-in-up opacity-0 [animation-delay:150ms]">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <User className="w-8 h-8 text-purple-500" />
          My Profile
        </h1>
        <p className="text-slate-400">Manage your personal information and learning goals.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Avatar & Basic Info */}
        <div className="md:col-span-1 space-y-6 animate-fade-in-up opacity-0 [animation-delay:300ms]">
          <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-6 flex flex-col items-center text-center">
            <div className="relative mb-6">
              <div className="w-32 h-32 rounded-full bg-purple-900/30 border-4 border-[#0A0B14] shadow-[0_0_0_2px_rgba(147,51,234,0.3)] flex items-center justify-center text-4xl font-bold text-purple-300 overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()
                )}
              </div>
              <button className="absolute bottom-0 right-0 w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white border-4 border-[#0A0B14] hover:bg-purple-500 transition-colors">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <h2 className="text-xl font-bold">{user.displayName || "User"}</h2>
            <p className="text-sm text-slate-400 flex items-center justify-center gap-2 mt-1">
              <Mail className="w-3 h-3" /> {user.email}
            </p>
            <div className="mt-6 w-full py-2 bg-purple-500/10 text-purple-400 text-sm font-semibold rounded-xl border border-purple-500/20">
              Free Plan
            </div>
          </div>
        </div>

        {/* Right Column: Edit Form & Goals */}
        <div className="md:col-span-2 space-y-6 animate-fade-in-up opacity-0 [animation-delay:450ms]">
          <div className="bg-[#0A0B14] border border-slate-800/60 rounded-3xl p-8">
            <h3 className="text-lg font-bold mb-6 border-b border-slate-800/60 pb-4">Personal Information</h3>
            
            <form className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Display Name</label>
                  <input 
                    type="text" 
                    value={profile.displayName}
                    onChange={e => setProfile({...profile, displayName: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
                  <input 
                    type="email" 
                    disabled
                    value={user.email || ""}
                    className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <h3 className="text-lg font-bold mb-6 border-b border-slate-800/60 pb-4 pt-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-rose-400" /> Learning Goals
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Current English Level</label>
                  <select 
                    value={profile.englishLevel}
                    onChange={e => setProfile({...profile, englishLevel: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-purple-500 transition-colors appearance-none"
                  >
                    <option value="Beginner (A1-A2)">Beginner (A1-A2)</option>
                    <option value="Intermediate (B1-B2)">Intermediate (B1-B2)</option>
                    <option value="Advanced (C1-C2)">Advanced (C1-C2)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Daily Practice Goal</label>
                  <select 
                    value={profile.dailyGoalMins}
                    onChange={e => setProfile({...profile, dailyGoalMins: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-purple-500 transition-colors appearance-none"
                  >
                    <option value="5 minutes">5 minutes</option>
                    <option value="15 minutes">15 minutes</option>
                    <option value="30 minutes">30 minutes</option>
                    <option value="60 minutes">60 minutes</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 flex justify-end">
                <button 
                  type="button" 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(147,51,234,0.3)] disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
