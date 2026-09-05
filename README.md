# Echo – AI English Speaking Coach

Echo is a modern AI-powered web application designed to help users improve their spoken English through natural, real-time voice conversations. Shifting away from traditional multiple-choice mechanics, Echo focuses strictly on immersive conversational practice. Users speak, and the AI acts as an expert English tutor, providing real-time feedback, grammar correction, and vocabulary suggestions.

## 🌟 Core Features

- **Conversational AI Practice**: Learn by speaking naturally instead of memorizing. The AI acts exactly like a responsive English tutor.
- **Multiple Practice Modes**: Practice in specific scenarios, including Casual Conversation and Job Interviews.
- **Real-Time Feedback Engine**: 
  - Immediate grammar corrections and highlighted mistakes.
  - Improved natural rewrites of user answers.
  - Detailed explanations and vocabulary suggestions.
  - Fluency and grammar scoring.
- **Progress Dashboard**: Track daily streaks, practice minutes, and total completed conversations.
- **Conversation History**: Review past transcripts, AI responses, and feedback scores.

## 🛠️ Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui, Framer Motion
- **Backend & Auth**: Firebase (Firestore, Auth, Storage)
- **AI Integration**: Gemini 3.1 Flash-Lite with Gemini 3.5 Flash-Lite fallback (audio transcription and structured tutor feedback)
- **Hosting**: Vercel

## 🎯 Target Audience

- Students and Professionals
- Job seekers preparing for interviews
- Anyone wanting to build confidence in their spoken English

## 🚀 Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Security configuration

Echo's AI and TTS Route Handlers always require a valid Firebase ID token. Configure these server-side values in the deployment platform before releasing:

- `FIREBASE_ADMIN_CREDENTIALS`: the Firebase service-account JSON, stored as a server-only secret.
- `GEMINI_API_KEY`: the server-only Gemini API key.

Chat uses `gemini-3.1-flash-lite` by default, with `gemini-3.5-flash-lite` as its fallback for both transcription and tutor replies. These replace the Gemini 2.5 models that Google rejects for new users. Optional server-only `GEMINI_MODEL` and `GEMINI_FALLBACK_MODEL` variables can override those IDs; leave them unset to use the defaults. Choose models available to your API project that support audio input and structured output, and redeploy after changing them. The existing `generateContent` integration remains supported; an Interactions API migration is not required for this model update.

Firebase App Check is an optional anti-abuse layer. To enable it, configure both values below and redeploy:

- `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY`: the public reCAPTCHA Enterprise site key registered for the Echo web app in Firebase App Check.
- `FIREBASE_APPCHECK_ENFORCEMENT=true`: requires a valid App Check token on the server. Keep this unset or set it to `false` when App Check is unavailable.

When a site key is configured without server enforcement, the client sends App Check tokens when available, but signed-in users can continue if token generation fails. Enable enforcement only after verifying App Check metrics and production-domain registration. For local integration testing with enforcement enabled, configure a Firebase App Check debug token in the browser and register that token in Firebase.

Distributed rate-limit counters are written by Firebase Admin to the private `rateLimits` collection. The checked-in Firestore rules intentionally grant clients no access to it. Add a Vercel WAF rate-limit rule for `/api/chat` and `/api/tts` as an outer denial-of-service layer; application-level limits remain enforced even without the WAF.


