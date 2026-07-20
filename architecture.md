# System Architecture

## Top-Level System Overview
Echo utilizes a modern, serverless architecture optimized for edge performance and real-time AI interactions. The frontend is built on Next.js 16 (App Router) deployed on Vercel. Firebase acts as the Backend-as-a-Service (BaaS) providing Firestore for NoSQL data, Firebase Auth for security, and Firestore Security Rules for data boundaries. The core AI functionality integrates with the Gemini 2.5 Pro API via server actions/API routes to protect API keys and ensure fast execution.

## Design Methodologies
- **Serverless & Edge:** Utilizing Vercel's edge network for API routes to minimize latency.
- **Component Patterns:** React Server Components (RSC) for initial fast loading and SEO, with Client Components reserved for interactive elements (voice recording, animations).
- **Optimistic UI:** State management relies on optimistic updates (e.g., instantly showing the user's transcript while waiting for the AI response) to maintain a snappy feel.

## System Architecture Diagram

```mermaid
graph TD
    Client[Web Browser / Next.js Client]
    Vercel[Vercel / Next.js Server]
    FirebaseAuth[Firebase Auth]
    FirebaseDB[(Firestore NoSQL)]
    Gemini[Gemini 2.5 Pro API]

    Client <-->|HTTPS/REST| Vercel
    Client <-->|JWT Auth| FirebaseAuth
    Vercel <-->|NoSQL/REST| FirebaseDB
    Vercel <-->|JSON/REST| Gemini
```

## Data Flow: Core Speaking Feature

```mermaid
sequenceDiagram
    participant User
    participant Client as Next.js Client (React)
    participant Server as Next.js API Route (Vercel)
    participant Gemini as Gemini 2.5 Pro API
    participant DB as Firestore DB

    User->>Client: Clicks Mic, Speaks, Stops
    Client->>Client: Speech-to-Text converts audio to string
    Client->>Server: POST /api/chat { transcript, mode }
    Server->>Gemini: Prompt with transcript & context
    Gemini-->>Server: JSON response (Reply, Feedback, Scores)
    Server->>DB: Save Conversation & Feedback
    DB-->>Server: Confirm save
    Server-->>Client: Return JSON response
    Client->>User: Display AI Reply & Feedback
    Client->>User: Update Dashboard Stats
```

## Key Implementations
- **State Management:** React Context / Zustand for global state (user profile, theme), local state for conversation flow. React Query or SWR for data fetching.
- **API Routing:** Next.js Route Handlers (`app/api/...`) for secure backend logic (e.g., calling Gemini).
- **Security Boundaries:** Sensitive API keys (Gemini) are strictly kept on the server. Database access is strictly regulated by Firestore Security Rules using Auth tokens generated upon login.
