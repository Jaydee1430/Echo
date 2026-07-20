export type PracticeMode = "casual" | "interview";

export interface UserProfile {
  uid: string;
  fullName: string;
  avatarUrl?: string;
  englishLevel: "Beginner" | "Intermediate" | "Advanced";
  dailyGoalMins: number;
}

export interface UserSettings {
  uid: string;
  theme: "light" | "dark" | "system";
  aiVoice: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
}

export interface UserStreak {
  id: string;
  userId: string;
  streakDate: string;
  minutesPracticed: number;
}

export interface Conversation {
  id: string;
  userId: string;
  mode: PracticeMode;
  startedAt: string;
  endedAt?: string;
}

export interface GrammarCorrection {
  originalText: string;
  correctedText: string;
  explanation: string;
}

export interface FeedbackPayload {
  grammarCorrections: GrammarCorrection[];
  improvedVersion: string;
  vocabularySuggestions: string[];
  grammarScore: number;
  fluencyScore: number;
}

export interface Message {
  id: string;
  conversationId: string;
  userId: string;
  role: "user" | "ai";
  content: string;
  feedback?: FeedbackPayload;
  createdAt: string;
}
