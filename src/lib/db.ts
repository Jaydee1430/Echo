import { db } from "./firebase";
import { collection, doc, setDoc, getDoc, getDocs, query, where, serverTimestamp, addDoc } from "firebase/firestore";

export interface SessionData {
  id?: string;
  userId: string;
  mode: string;
  jobRole?: string | null;
  scenario?: string | null;
  durationMins: number;
  avgGrammar: number;
  avgFluency: number;
  messages: any[];
  createdAt: any;
}

export interface UserSettings {
  theme: string;
  aiVoice: string;
  difficulty: string;
}

// Session Management
export async function saveSession(session: Omit<SessionData, "id" | "createdAt">) {
  const sessionsRef = collection(db, "sessions");
  await addDoc(sessionsRef, {
    ...session,
    createdAt: serverTimestamp()
  });

  // Automatically update the user's streak
  await updateUserStreak(session.userId);
}

export async function getUserSessions(userId: string): Promise<SessionData[]> {
  const sessionsRef = collection(db, "sessions");
  const q = query(sessionsRef, where("userId", "==", userId));
  const snapshot = await getDocs(q);
  
  // Sort manually on the client to avoid needing a Firestore composite index immediately
  const sessions = snapshot.docs.map(doc => {
    const data = doc.data();
    return { 
      id: doc.id, 
      ...data,
      // Handle the case where timestamp might still be pending
      createdAt: data.createdAt?.toDate() || new Date()
    } as SessionData;
  });

  return sessions.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());
}

export interface UserProfile {
  displayName: string;
  englishLevel?: string; // Legacy
  cefrLevel?: string;
  dailyGoalMins?: string;
  streak?: number;
  lastPracticeDate?: string; // YYYY-MM-DD
}

// Profile Management
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const ref = doc(db, "profiles", userId);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function saveUserProfile(userId: string, data: Partial<UserProfile>) {
  const ref = doc(db, "profiles", userId);
  await setDoc(ref, data, { merge: true });
}

export async function updateUserStreak(userId: string) {
  const profile = await getUserProfile(userId);
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
  
  const currentStreak = profile?.streak || 0;
  const lastPractice = profile?.lastPracticeDate;

  if (lastPractice === todayStr) {
    // Already practiced today, streak is unchanged
    return currentStreak;
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let newStreak = 1;
  if (lastPractice === yesterdayStr) {
    // Continued streak
    newStreak = currentStreak + 1;
  }

  await saveUserProfile(userId, {
    streak: newStreak,
    lastPracticeDate: todayStr
  });

  return newStreak;
}

// Settings Management
export async function getUserSettings(userId: string): Promise<UserSettings | null> {
  const ref = doc(db, "settings", userId);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as UserSettings) : null;
}

export async function saveUserSettings(userId: string, data: UserSettings) {
  const ref = doc(db, "settings", userId);
  await setDoc(ref, data, { merge: true });
}
