# Product Requirements Document (PRD)

## Project Overview & Goals
**Project Name:** Echo – AI English Speaking Coach (Web)
**Overview:** Echo is a modern AI-powered web application designed to help users improve their spoken English through natural, real-time voice conversations. Shifting away from traditional multiple-choice mechanics, Echo focuses strictly on immersive conversational practice. Users speak, and the AI acts as an expert English tutor, providing real-time feedback, grammar correction, and vocabulary suggestions.
**Primary Goal:** Help users become confident English speakers by practicing natural conversations with an AI.
**Target Users:** Students, Professionals, Job seekers, IELTS/TOEFL learners, Anyone wanting to improve spoken English.
**Core Value Proposition:** Learn by speaking, not memorizing. The AI acts exactly like a natural, responsive English tutor.

## Project Scope
**In Scope (MVP):**
- User Authentication (Email/Password, Google Sign-in).
- Dashboard with daily streaks and practice metrics.
- AI Speaking Practice across two predefined modes (Casual Conversation & Job Interview).
- Real-time voice interaction with Speech-to-Text (STT) and AI text generation (Gemini 2.5 Pro).
- AI Feedback engine: Grammar corrections, improved answer rewriting, vocabulary suggestions, and fluency/grammar scoring.
- Conversation history tracking.
- Basic User Profile and Settings.

**Out of Scope (Future Features):**
- Vocabulary Notebook, Daily Challenges, Picture Speaking, Story Builder.
- Listening Practice, Video Speaking, AI Learning Path.
- Badges, XP, Achievements, Mock Interview Analytics, Pronunciation Analysis, Advanced Analytics Dashboard.

## MVP Definitions & Feature Specifications

### Epic 1: Authentication & User Management
- **Features:** Email/password sign-up/login, Google OAuth, Forgot Password, Protected routing.
- **Requirements:** Leverage Firebase Auth for secure and fast onboarding.

### Epic 2: Dashboard
- **Features:** Display daily streak, minutes practiced today, continue last conversation button, total conversations completed.
- **Requirements:** Dashboard loads in under 2 seconds.

### Epic 3: AI Speaking Practice
- **Conversation Modes:** 
  - Casual Conversation (e.g., Introduce yourself).
  - Job Interview (e.g., Why should we hire you?).
- **Workflow:**
  1. User presses microphone and speaks.
  2. STT captures input and sends to Gemini 2.5 Pro.
  3. AI generates conversational response + feedback payload.
  4. Display AI response (Optional: TTS reads response).
- **Requirements:** AI response target < 5 seconds.

### Epic 4: AI Feedback Engine
- **Features:**
  - Grammar Corrections: Highlight user mistakes.
  - Improved Version: Rewrite answer naturally.
  - Explanation: Clarify why corrections were made.
  - Vocabulary: Teach 2–3 better expressions.
  - Scores: Grammar Score (1–10) and Fluency Score (1–10).

### Epic 5: History & Profiles
- **Features:** Store past user transcripts, AI responses, feedback, scores.
- **Profiles:** Manage Name, Avatar, English Level, Daily Goal.
- **Settings:** Theme (Light/Dark), AI Voice selection, Difficulty (Beginner, Intermediate, Advanced).

## Technical Requirements
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion.
- **Backend:** Firebase (Firestore, Auth, Storage).
- **AI Integration:** Gemini 2.5 Pro (Text + JSON payload generation).
- **Hosting:** Vercel.
- **Performance:** Sub-2s dashboard load, Sub-5s AI response time.
- **Responsiveness & Accessibility:** Fully responsive, mobile-friendly, WCAG AA compliant.

## Success Metrics
- **User Engagement:** Daily Active Users (DAU), average conversation length (minutes/day).
- **Retention:** Day 1, Day 7, Day 30 retention rates.
- **Technical Performance:** Average AI latency, error rates on STT/AI completion.
- **Learning Efficacy:** Improvement in average Fluency and Grammar scores over 30 days.
