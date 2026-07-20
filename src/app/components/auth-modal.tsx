"use client";

import React, { useState } from "react";
import { Logo } from "./logo";
import { X, Mail, Lock, User, ArrowRight, AlertCircle } from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: "login" | "signup";
  onClose: () => void;
}

export function AuthModal({ isOpen, initialMode = "signup", onClose }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  if (!isOpen) return null;

  const handleAuthError = (err: any) => {
    console.error("Auth Error:", err);
    if (err.code === "auth/email-already-in-use") {
      setError("This email is already registered. Try logging in.");
    } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
      setError("Invalid email or password.");
    } else if (err.code === "auth/weak-password") {
      setError("Password should be at least 6 characters.");
    } else {
      setError(err.message || "An unexpected error occurred. Please try again.");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (mode === "signup") {
        // Sign up with Email/Password
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Save additional user data to Firestore
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          fullName: fullName,
          createdAt: new Date().toISOString(),
          practiceMinutes: 0,
          streak: 0,
        });
      } else {
        // Log in with Email/Password
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
      router.push("/dashboard");
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const user = userCredential.user;

      // Ensure a document exists (or overwrites with the same base structure)
      // This is a simplified way to ensure Google users have a firestore record
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        fullName: user.displayName || "Google User",
        updatedAt: new Date().toISOString(),
      }, { merge: true });

      onClose();
      router.push("/dashboard");
    } catch (err: any) {
      if (err.code !== "auth/popup-closed-by-user") {
        handleAuthError(err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/60 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-md bg-white dark:bg-purple-950 rounded-3xl p-8 shadow-2xl border border-purple-200 dark:border-purple-800 transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-purple-400 hover:text-purple-700 dark:hover:text-purple-200 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <Logo size="lg" />
          </div>
          <h3 className="text-xl font-bold text-purple-950 dark:text-purple-50">
            {mode === "signup" ? "Start speaking English today" : "Welcome back to Echo"}
          </h3>
          <p className="text-xs text-purple-900/60 dark:text-purple-300/60 mt-1">
            {mode === "signup"
              ? "Create your account to start AI voice sessions"
              : "Sign in to access your practice history"}
          </p>
        </div>

        <div className="flex p-1 bg-purple-100/70 dark:bg-purple-900/40 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => { setMode("signup"); setError(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              mode === "signup"
                ? "bg-white dark:bg-purple-900 text-purple-700 dark:text-purple-200 shadow-sm"
                : "text-purple-800/60 dark:text-purple-300/60 hover:text-purple-950"
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => { setMode("login"); setError(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              mode === "login"
                ? "bg-white dark:bg-purple-900 text-purple-700 dark:text-purple-200 shadow-sm"
                : "text-purple-800/60 dark:text-purple-300/60 hover:text-purple-950"
            }`}
          >
            Log In
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 flex items-center gap-2 text-red-600 dark:text-red-400 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-2xl bg-white dark:bg-purple-900/40 border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-900/60 text-xs sm:text-sm font-semibold text-purple-950 dark:text-purple-100 transition-all mb-4 shadow-sm disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-purple-100 dark:border-purple-900 w-full" />
          <span className="bg-white dark:bg-purple-950 px-3 text-[11px] font-semibold text-purple-400 uppercase tracking-wider">
            Or with email
          </span>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-purple-900 dark:text-purple-200 mb-1">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 w-4 h-4 text-purple-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-2.5 bg-purple-50/50 dark:bg-purple-900/30 border border-purple-200/80 dark:border-purple-800 rounded-xl text-xs sm:text-sm text-purple-950 dark:text-purple-100 placeholder:text-purple-400 outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-purple-900 dark:text-purple-200 mb-1">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 w-4 h-4 text-purple-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-purple-50/50 dark:bg-purple-900/30 border border-purple-200/80 dark:border-purple-800 rounded-xl text-xs sm:text-sm text-purple-950 dark:text-purple-100 placeholder:text-purple-400 outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-purple-900 dark:text-purple-200">
                Password
              </label>
              {mode === "login" && (
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("Password reset functionality would go here.");
                  }}
                  className="text-[11px] text-purple-600 dark:text-purple-400 hover:underline"
                >
                  Forgot password?
                </a>
              )}
            </div>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 w-4 h-4 text-purple-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-purple-50/50 dark:bg-purple-900/30 border border-purple-200/80 dark:border-purple-800 rounded-xl text-xs sm:text-sm text-purple-950 dark:text-purple-100 placeholder:text-purple-400 outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl purple-gradient-btn text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 active:scale-95 disabled:opacity-50 mt-2 hover:scale-105 transition-transform"
          >
            {isLoading ? (
              <span>Processing...</span>
            ) : (
              <>
                <span>{mode === "signup" ? "Create Free Account" : "Sign In"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
