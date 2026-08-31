import "server-only";

import { createHash } from "node:crypto";
import type { DocumentData, DocumentSnapshot, Transaction } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/lib/firebase-admin";

export interface RateLimitRule {
  namespace: string;
  scope: "user" | "ip";
  limit: number;
  windowMs: number;
}

export interface RateLimitIdentity {
  uid: string;
  clientIp: string | null;
}

export class RateLimitExceededError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super("Rate limit exceeded.");
    this.name = "RateLimitExceededError";
  }
}

export class RateLimitServiceError extends Error {
  constructor() {
    super("Rate limit service unavailable.");
    this.name = "RateLimitServiceError";
  }
}

function hashIdentifier(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function enforceRateLimits(
  rules: readonly RateLimitRule[],
  identity: RateLimitIdentity,
): Promise<void> {
  const now = Date.now();
  const entries = rules.flatMap((rule) => {
    const identifier = rule.scope === "user" ? identity.uid : identity.clientIp;
    if (!identifier) return [];

    const windowStart = Math.floor(now / rule.windowMs) * rule.windowMs;
    const documentId = hashIdentifier(`${rule.namespace}:${rule.scope}:${identifier}`);

    return [{ rule, windowStart, documentId }];
  });

  if (entries.length === 0) return;

  const firestore = getAdminFirestore();
  const references = entries.map((entry) => firestore.collection("rateLimits").doc(entry.documentId));

  try {
    const retryAfterMs = await firestore.runTransaction(async (transaction: Transaction) => {
      const snapshots: DocumentSnapshot<DocumentData>[] = await Promise.all(
        references.map((reference) => transaction.get(reference)),
      );

      let longestRetryAfterMs = 0;
      snapshots.forEach((snapshot, index) => {
        const entry = entries[index];
        const count = snapshot.get("count");
        const storedWindowStart = snapshot.get("windowStart");

        if (
          snapshot.exists &&
          storedWindowStart === entry.windowStart &&
          typeof count === "number" &&
          count >= entry.rule.limit
        ) {
          longestRetryAfterMs = Math.max(
            longestRetryAfterMs,
            entry.windowStart + entry.rule.windowMs - now,
          );
        }
      });

      if (longestRetryAfterMs > 0) return longestRetryAfterMs;

      snapshots.forEach((snapshot, index) => {
        const entry = entries[index];
        const count = snapshot.get("count");
        const storedWindowStart = snapshot.get("windowStart");
        const isCurrentWindow =
          snapshot.exists && storedWindowStart === entry.windowStart && typeof count === "number";

        transaction.set(references[index], {
          count: isCurrentWindow ? count + 1 : 1,
          windowStart: entry.windowStart,
          windowMs: entry.rule.windowMs,
          limit: entry.rule.limit,
          updatedAt: now,
        });
      });

      return 0;
    });

    if (retryAfterMs > 0) {
      throw new RateLimitExceededError(Math.max(1, Math.ceil(retryAfterMs / 1_000)));
    }
  } catch (error) {
    if (error instanceof RateLimitExceededError) throw error;
    throw new RateLimitServiceError();
  }
}
