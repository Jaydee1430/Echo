"use client";

import React, { useState } from "react";
import { Logo } from "./logo";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { ChevronDown, Sparkles, LayoutDashboard, LogOut } from "lucide-react";

interface NavbarProps {
  onOpenAuth: (mode: "login" | "signup") => void;
}

export function Navbar({ onOpenAuth }: NavbarProps) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-8 pt-4 pb-2 backdrop-blur-md bg-white/70 dark:bg-purple-950/40 border-b border-purple-100/50 dark:border-purple-900/30 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-14">
        <a href="#" className="flex items-center group">
          <Logo size="md" />
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-purple-950/80 dark:text-purple-100/80">
          <a
            href="#modes"
            className="hover:text-purple-600 dark:hover:text-purple-300 transition-colors flex items-center gap-1"
          >
            Practice Modes
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </a>
          <a
            href="#feedback"
            className="hover:text-purple-600 dark:hover:text-purple-300 transition-colors flex items-center gap-1"
          >
            AI Feedback
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-semibold text-purple-900 dark:text-purple-200 hover:text-purple-600 dark:hover:text-purple-300 px-3 py-2 rounded-xl transition-colors flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <button
                onClick={() => logout()}
                className="text-sm font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 px-3 py-2 rounded-xl transition-colors flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onOpenAuth("login")}
                className="text-sm font-semibold text-purple-900 dark:text-purple-200 hover:text-purple-600 dark:hover:text-purple-300 px-3 py-2 rounded-xl transition-colors"
              >
                Log in
              </button>
              
              <button
                onClick={() => onOpenAuth("signup")}
                className="purple-gradient-btn text-white text-sm font-semibold px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm hover:shadow-purple-500/25 active:scale-95 transition-all hover:scale-105"
              >
                <Sparkles className="w-4 h-4" />
                <span>Sign up for free</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
