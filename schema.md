# Data Schema & Security

## Database Approach
Echo uses a **NoSQL (Document)** approach via Firebase Firestore. A NoSQL model is chosen because conversational data naturally scales well within document collections, and Firebase allows fast real-time synchronization if needed. Data is structured to allow efficient querying with Firestore's index limitations in mind.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o| PROFILES : has
    USERS ||--o| SETTINGS : has
    USERS ||--o{ STREAKS : maintains
    USERS ||--o{ CONVERSATIONS : owns
    CONVERSATIONS ||--o{ MESSAGES : contains

    USERS {
        string uid PK
        string email
        timestamp created_at
    }
    PROFILES {
        string uid PK
        string full_name
        string avatar_url
        string english_level
        int daily_goal_mins
    }
    SETTINGS {
        string uid PK
        string theme
        string ai_voice
        string difficulty
    }
    STREAKS {
        string id PK
        string user_id FK
        timestamp streak_date
        int minutes_practiced
    }
    CONVERSATIONS {
        string id PK
        string user_id FK
        string mode
        timestamp started_at
        timestamp ended_at
    }
    MESSAGES {
        string id PK
        string conversation_id FK
        string user_id FK
        string role "user or ai"
        text content
        jsonb feedback "embedded grammar corrections, vocabulary, scores"
        timestamp created_at
    }

    RATE_LIMITS {
        string id PK "SHA-256 scoped identifier"
        int count
        int window_start
        int window_ms
        int limit
        int updated_at
    }
```

## Firestore Security Rules
Firestore Security Rules must be strictly enforced on all collections.
- **profiles, settings, streaks, conversations:**
  - `read`, `write`: `request.auth != null && request.auth.uid == resource.data.user_id` (or `request.auth.uid == documentId` for profiles/settings).
- **messages:**
  - `user_id` is redundantly stored on the message document to allow for O(1) security rule checks without requiring extra document lookups.
  - `read`, `write`: `request.auth != null && request.auth.uid == resource.data.user_id`

### Internal Rate Limits

- **rateLimits** is a private system collection used for atomic fixed-window counters across serverless instances.
- Document IDs hash the limiter namespace, scope, and user/IP identifier so raw identifiers are not stored.
- Client access is denied by default. Only trusted Route Handlers using the Firebase Admin SDK may read or write this collection.

## Migrations Strategy
- Firestore is schema-less, but application-level schemas are enforced using TypeScript and Zod.
- Any necessary data migrations (e.g., adding a new field to all existing profiles) are executed via one-off scripts using the Firebase Admin SDK.
- Required composite indexes are defined in `firestore.indexes.json` and deployed using the Firebase CLI.
